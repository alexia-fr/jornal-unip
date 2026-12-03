
import { rateLimit } from "express-rate-limit";

// ========================================
// LIMITADOR GERAL DA API
// ========================================

export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 300,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    message: {
        mensagem: "Muitas requisicoes. Tente novamente mais tarde."
    }
});

// ========================================
// LIMITADOR DE LOGIN
// ========================================

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        mensagem: "Muitas tentativas de login. Tente novamente mais tarde."
    }
});

// ========================================
// LIMITADOR DE CADASTRO DE NOTICIAS
// ========================================

export const criarNoticiaLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 30,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    keyGenerator: (req) => {
        return `usuario:${req.usuario.id}`;
    },

    message: {
        mensagem: "Limite de cadastro de noticias atingido. Tente novamente mais tarde."
    }
});
