
import argon2 from "argon2";
import jwt from "jsonwebtoken";

import {
    randomBytes,
    randomUUID
} from "node:crypto";

import pool from "../database.js";

import {
    ARGON2_OPTIONS,
    JWT_CONFIG,
    obterJwtSecret
} from "../config/security.js";

const HASH_FICTICIO = await argon2.hash(
    randomBytes(32).toString("hex"),
    ARGON2_OPTIONS
);

// ========================================
// AUTENTICAR USUARIO
// ========================================

export async function autenticarUsuario(email, senha) {
    const resultado = await pool.query(
        `
        SELECT
            id,
            nome,
            email,
            senha_hash,
            perfil,
            ativo
        FROM usuarios
        WHERE email = $1
        LIMIT 1
        `,
        [email]
    );

    const usuario = resultado.rows[0];

    const senhaValida = await argon2.verify(
        usuario?.senha_hash || HASH_FICTICIO,
        senha
    );

    if (
        !usuario ||
        !senhaValida ||
        !usuario.ativo ||
        !["ADMINISTRADOR", "EDITOR"].includes(usuario.perfil)
    ) {
        return null;
    }

    // Identificador unico da sessao
    const sessaoId = randomUUID();

    // Gerar JWT com identificador da sessao
    const token = jwt.sign(
        {
            sub: String(usuario.id)
        },
        obterJwtSecret(),
        {
            algorithm: JWT_CONFIG.algorithm,
            expiresIn: JWT_CONFIG.expiresIn,
            issuer: JWT_CONFIG.issuer,
            audience: JWT_CONFIG.audience,
            jwtid: sessaoId
        }
    );

    const payload = jwt.decode(token);

    const expiraEm = new Date(
        payload.exp * 1000
    );

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Confirmar que o usuario continua ativo
        const confirmacao = await client.query(
            `
            UPDATE usuarios
            SET ultimo_login = CURRENT_TIMESTAMP
            WHERE id = $1
                AND ativo = TRUE
                AND senha_hash = $2
                AND perfil IN ('ADMINISTRADOR', 'EDITOR')
            RETURNING id, nome, email, perfil
            `,
            [usuario.id, usuario.senha_hash]
        );

        if (confirmacao.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        // Registrar sessao
        await client.query(
            `
            INSERT INTO sessoes (
                id,
                usuario_id,
                expira_em
            )
            VALUES ($1, $2, $3)
            `,
            [
                sessaoId,
                usuario.id,
                expiraEm
            ]
        );

        await client.query("COMMIT");

        return {
            token,
            usuario: confirmacao.rows[0]
        };

    } catch (erro) {
        await client.query("ROLLBACK").catch(() => {});
        throw erro;

    } finally {
        client.release();
    }
}

// ========================================
// REVOGAR SESSAO
// ========================================

export async function revogarSessao(
    sessaoId,
    usuarioId
) {
    await pool.query(
        `
        UPDATE sessoes
        SET revogada_em = CURRENT_TIMESTAMP
        WHERE id = $1
            AND usuario_id = $2
            AND revogada_em IS NULL
        `,
        [
            sessaoId,
            usuarioId
        ]
    );
}

