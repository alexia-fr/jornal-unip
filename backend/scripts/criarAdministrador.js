
import argon2 from "argon2";
import { z } from "zod";

import pool from "../src/database.js";
import { ARGON2_OPTIONS } from "../src/config/security.js";

const administradorSchema = z.object({
    nome: z.string()
        .trim()
        .min(2)
        .max(150),

    email: z.string()
        .trim()
        .toLowerCase()
        .max(254)
        .email(),

    senha: z.string()
        .min(15)
        .max(128)
});

async function criarAdministrador() {
    try {
        const dados = administradorSchema.safeParse({
            nome: process.env.ADMIN_NOME,
            email: process.env.ADMIN_EMAIL,
            senha: process.env.ADMIN_SENHA
        });

        delete process.env.ADMIN_SENHA;

        if (!dados.success) {
            console.error("Dados inválidos.");

            for (const erro of dados.error.issues) {
                console.error(
                    `${erro.path.join(".")}: ${erro.message}`
                );
            }

            process.exitCode = 1;
            return;
        }

        const { nome, email, senha } = dados.data;

        const senhaHash = await argon2.hash(
            senha,
            ARGON2_OPTIONS
        );

        const resultado = await pool.query(
            `
            INSERT INTO usuarios (
                nome,
                email,
                senha_hash,
                perfil,
                ativo
            )
            VALUES ($1, $2, $3, $4, $5)

            ON CONFLICT (email) DO NOTHING

            RETURNING
                id,
                nome,
                email,
                perfil,
                ativo,
                data_criacao
            `,
            [
                nome,
                email,
                senhaHash,
                "ADMINISTRADOR",
                true
            ]
        );

        if (resultado.rowCount === 0) {
            console.error(
                "Já existe um usuário com esse e-mail."
            );

            process.exitCode = 1;
            return;
        }

        console.log(
            "Administrador criado com sucesso!"
        );

        console.table(resultado.rows);

    } catch (erro) {
        console.error(
            "Erro ao criar administrador.",
            erro.code || erro.name
        );

        process.exitCode = 1;

    } finally {
        delete process.env.ADMIN_SENHA;

        await pool.end();
    }
}

await criarAdministrador();
