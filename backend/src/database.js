import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const producao = process.env.NODE_ENV === "production";

const databaseUrl = process.env.DATABASE_URL;

if (producao && !databaseUrl) {
    throw new Error(
        "DATABASE_URL obrigatoria em producao."
    );
}

const configuracao = databaseUrl
    ? {
        connectionString: databaseUrl,
        ssl: {
            rejectUnauthorized: true
        }
    }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    };

const pool = new Pool({
    ...configuracao,

    max: 5,

    idleTimeoutMillis: 30000,

    connectionTimeoutMillis: 15000
});

pool.on("error", (erro) => {
    console.error(
        "Erro inesperado na conexao PostgreSQL:",
        erro.code || erro.name
    );
});

export default pool;