
import { readFile } from "node:fs/promises";

import pool from "../src/database.js";

async function executarMigration() {
    let client;

    try {
        const arquivo = process.argv[2];

        if (
            !arquivo ||
            !/^[0-9]{3}_[a-z0-9_]+\.sql$/.test(arquivo)
        ) {
            throw new Error(
                "Informe um arquivo de migration valido."
            );
        }

        const caminho = new URL(
            `../migrations/${arquivo}`,
            import.meta.url
        );

        const sql = await readFile(
            caminho,
            "utf8"
        );

        client = await pool.connect();

        console.log(
            `Executando migration: ${arquivo}`
        );

        await client.query(sql);

        console.log(
            "Migration executada com sucesso!"
        );

    } catch (erro) {
        if (client) {
            await client.query("ROLLBACK").catch(() => {});
        }

        console.error(
            "Erro ao executar migration:",
            erro.message
        );

        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
}

await executarMigration();

