
import jwt from "jsonwebtoken";

import pool from "../database.js";

import {
    JWT_CONFIG,
    SESSION_COOKIE_NAME,
    obterJwtSecret
} from "../config/security.js";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ========================================
// AUTENTICAR REQUISICAO
// ========================================

export async function autenticar(req, res, next) {
    res.set("Cache-Control", "no-store");

    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (!token) {
        return res.status(401).json({
            mensagem: "Autenticacao necessaria."
        });
    }

    let payload;

    try {
        payload = jwt.verify(
            token,
            obterJwtSecret(),
            {
                algorithms: [JWT_CONFIG.algorithm],
                issuer: JWT_CONFIG.issuer,
                audience: JWT_CONFIG.audience
            }
        );

    } catch {
        return res.status(401).json({
            mensagem: "Sessao invalida ou expirada."
        });
    }

    const usuarioId = Number(payload?.sub);

    const sessaoId = payload?.jti;

    if (
        !Number.isInteger(usuarioId) ||
        usuarioId <= 0 ||
        usuarioId > 2147483647 ||
        typeof sessaoId !== "string" ||
        !UUID_REGEX.test(sessaoId) ||
        !Number.isInteger(payload?.exp)
    ) {
        return res.status(401).json({
            mensagem: "Sessao invalida."
        });
    }

    try {
        const resultado = await pool.query(
            `
            SELECT
                u.id,
                u.nome,
                u.email,
                u.perfil,
                u.ativo
            FROM usuarios u
            INNER JOIN sessoes s
                ON s.usuario_id = u.id
            WHERE u.id = $1
                AND s.id = $2
                AND u.ativo = TRUE
                AND s.revogada_em IS NULL
                AND s.expira_em > CURRENT_TIMESTAMP
            `,
            [
                usuarioId,
                sessaoId
            ]
        );

        const usuario = resultado.rows[0];

        if (!usuario) {
            return res.status(401).json({
                mensagem: "Sessao invalida ou expirada."
            });
        }

        req.usuario = usuario;

        req.sessaoId = sessaoId;

        return next();

    } catch (erro) {
        console.error(
            "Erro na autenticacao:",
            erro.code || erro.name
        );

        return res.status(500).json({
            mensagem: "Erro interno de autenticacao."
        });
    }
}

// ========================================
// AUTORIZAR PERFIS
// ========================================

export function autorizar(...perfis) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({
                mensagem: "Autenticacao necessaria."
            });
        }

        if (!perfis.includes(req.usuario.perfil)) {
            return res.status(403).json({
                mensagem: "Acesso nao autorizado."
            });
        }

        return next();
    };
}
