
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import pool from "./database.js";

import authRoutes from "./routes/authRoutes.js";

import {
    autenticar,
    autorizar
} from "./middlewares/authMiddleware.js";

import {
    protegerCsrf
} from "./middlewares/csrfMiddleware.js";

import {
    apiLimiter,
    criarNoticiaLimiter
} from "./middlewares/rateLimitMiddleware.js";

import {
    obterJwtSecret
} from "./config/security.js";

import {
    noticiaSchema,
    noticiaIdSchema
} from "./schemas/noticiaSchema.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const frontendDist = path.resolve(
    __dirname,
    "../../frontend/dist"
);

const PORT = process.env.PORT || 3000;

const FRONTEND_URL =
    process.env.FRONTEND_URL ||
    "http://localhost:5173";

const producao = process.env.NODE_ENV === "production";

// ========================================
// VALIDAR CONFIGURACOES
// ========================================

obterJwtSecret();

if (producao) {
    if (
        !process.env.FRONTEND_URL ||
        !FRONTEND_URL.startsWith("https://")
    ) {
        throw new Error(
            "FRONTEND_URL HTTPS obrigatoria em producao."
        );
    }

    app.set("trust proxy", 1);
}

// ========================================
// MIDDLEWARES DE SEGURANCA
// ========================================

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));

app.use("/api", apiLimiter);

app.use(express.json({
    limit: "256kb"
}));

app.use(cookieParser());

app.use("/api", protegerCsrf);

// ========================================
// AUTENTICACAO
// ========================================

app.use("/api/auth", authRoutes);

const exigirEditor = autorizar(
    "ADMINISTRADOR",
    "EDITOR"
);

// ========================================
// VERIFICAR API
// ========================================

app.get("/api", (req, res) => {
    res.json({
        mensagem: "API do Jornal UNIP funcionando!",
        status: "online"
    });
});

// ========================================
// CONSULTAR TODAS AS NOTICIAS - EDITOR
// ========================================

app.get(
    "/api/noticias",
    autenticar,
    exigirEditor,
    async (req, res) => {
        try {
            const resultado = await pool.query(`
                SELECT
                    id,
                    titulo,
                    categoria,
                    resumo,
                    imagem,
                    conteudo,
                    status,
                    data_criacao AS "dataCriacao"
                FROM noticias
                ORDER BY data_criacao DESC, id DESC
            `);

            return res.json(resultado.rows);

        } catch (erro) {
            console.error(
                "Erro ao consultar noticias:",
                erro.code || erro.name
            );

            return res.status(500).json({
                mensagem: "Erro ao consultar notícias."
            });
        }
    }
);

// ========================================
// CONSULTAR NOTICIAS PUBLICADAS - PORTAL
// ========================================

app.get("/api/noticias/publicadas", async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                id,
                titulo,
                categoria,
                resumo,
                imagem,
                conteudo,
                status,
                data_criacao AS "dataCriacao"
            FROM noticias
            WHERE status = 'publicada'
            ORDER BY data_criacao DESC, id DESC
        `);

        return res.json(resultado.rows);

    } catch (erro) {
        console.error(
            "Erro ao consultar publicacoes:",
            erro.code || erro.name
        );

        return res.status(500).json({
            mensagem: "Erro ao consultar publicações."
        });
    }
});

// ========================================
// CONSULTAR NOTICIA PUBLICADA PELO ID
// ========================================

app.get(
    "/api/noticias/publicadas/:id",
    async (req, res) => {

        const validacao = noticiaIdSchema.safeParse(
            req.params.id
        );

        if (!validacao.success) {
            return res.status(400).json({
                mensagem: "Identificador inválido."
            });
        }

        const id = validacao.data;

        try {
            const resultado = await pool.query(
                `
                SELECT
                    id,
                    titulo,
                    categoria,
                    resumo,
                    imagem,
                    conteudo,
                    status,
                    data_criacao AS "dataCriacao"
                FROM noticias
                WHERE id = $1
                    AND status = 'publicada'
                `,
                [id]
            );

            if (resultado.rows.length === 0) {
                return res.status(404).json({
                    mensagem: "Notícia não encontrada."
                });
            }

            return res.json(resultado.rows[0]);

        } catch (erro) {
            console.error(
                "Erro ao consultar noticia:",
                erro.code || erro.name
            );

            return res.status(500).json({
                mensagem: "Erro ao consultar notícia."
            });
        }
    }
);

// ========================================
// CADASTRAR NOTICIA OU RASCUNHO
// ========================================

app.post(
    "/api/noticias",
    autenticar,
    exigirEditor,
    criarNoticiaLimiter,
    async (req, res) => {

        const validacao = noticiaSchema.safeParse(
            req.body
        );

        if (!validacao.success) {
            return res.status(400).json({
                mensagem: "Dados da notícia inválidos.",
                erros: validacao.error.issues.map(
                    (erro) => ({
                        campo: erro.path.join(".") || "body",
                        mensagem: erro.message
                    })
                )
            });
        }

        const {
            titulo,
            categoria,
            resumo,
            imagem,
            conteudo,
            status
        } = validacao.data;

        try {
            const resultado = await pool.query(
                `
                INSERT INTO noticias (
                    titulo,
                    categoria,
                    resumo,
                    imagem,
                    conteudo,
                    status
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING
                    id,
                    titulo,
                    categoria,
                    resumo,
                    imagem,
                    conteudo,
                    status,
                    data_criacao AS "dataCriacao"
                `,
                [
                    titulo,
                    categoria,
                    resumo,
                    imagem,
                    conteudo,
                    status
                ]
            );

            return res.status(201).json({
                mensagem: "Notícia cadastrada com sucesso!",
                noticia: resultado.rows[0]
            });

        } catch (erro) {
            console.error(
                "Erro ao cadastrar noticia:",
                erro.code || erro.name
            );

            return res.status(500).json({
                mensagem: "Erro ao cadastrar notícia."
            });
        }
    }
);

// ========================================
// ROTAS DA API NAO ENCONTRADAS
// ========================================

app.use("/api", (req, res) => {
    return res.status(404).json({
        mensagem: "Rota da API não encontrada."
    });
});

// ========================================
// FRONTEND REACT - PRODUCAO
// ========================================

if (producao) {

    app.use(
        express.static(frontendDist, {
            index: false,
            dotfiles: "ignore"
        })
    );

    // Rotas publicas do React Router
    app.get(
        [
            "/",
            "/login",
            "/editor",
            "/eventos",
            "/noticia/:id"
        ],
        (req, res) => {
            res.set("Cache-Control", "no-cache");

            return res.sendFile(
                path.join(frontendDist, "index.html")
            );
        }
    );
}

// ========================================
// ROTA NAO ENCONTRADA
// ========================================

app.use((req, res) => {
    return res.status(404).json({
        mensagem: "Rota não encontrada."
    });
});

// ========================================
// TRATAMENTO GLOBAL DE ERROS
// ========================================

app.use((erro, req, res, next) => {
    if (res.headersSent) {
        return next(erro);
    }

    if (erro.type === "entity.too.large") {
        return res.status(413).json({
            mensagem: "Requisição muito grande."
        });
    }

    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({
            mensagem: "JSON inválido."
        });
    }

    console.error(
        "Erro interno:",
        erro.code || erro.name
    );

    return res.status(500).json({
        mensagem: "Erro interno do servidor."
    });
});

// ========================================
// INICIAR SERVIDOR
// ========================================

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Servidor executando na porta ${PORT}`
    );

    console.log(
        `Ambiente: ${producao ? "Producao" : "Desenvolvimento"}`
    );
});
