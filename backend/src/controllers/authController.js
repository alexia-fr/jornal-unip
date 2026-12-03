
import { loginSchema } from "../schemas/authSchema.js";

import {
    autenticarUsuario,
    revogarSessao
} from "../services/authService.js";

import {
    SESSION_COOKIE_NAME,
    obterCookieOptions
} from "../config/security.js";

// ========================================
// LOGIN
// ========================================

export async function login(req, res) {
    res.set("Cache-Control", "no-store");

    const dados = loginSchema.safeParse(req.body);

    if (!dados.success) {
        return res.status(400).json({
            mensagem: "Credenciais invalidas."
        });
    }

    try {
        const { email, senha } = dados.data;

        const resultado = await autenticarUsuario(
            email,
            senha
        );

        if (!resultado) {
            return res.status(401).json({
                mensagem: "E-mail ou senha invalidos."
            });
        }

        res.cookie(
            SESSION_COOKIE_NAME,
            resultado.token,
            obterCookieOptions()
        );

        return res.status(200).json({
            mensagem: "Login realizado com sucesso.",
            usuario: resultado.usuario
        });

    } catch (erro) {
        console.error(
            "Erro durante autenticacao:",
            erro.code || erro.name
        );

        return res.status(500).json({
            mensagem: "Erro interno de autenticacao."
        });
    }
}

// ========================================
// CONSULTAR USUARIO AUTENTICADO
// ========================================

export function me(req, res) {
    res.set("Cache-Control", "no-store");

    const {
        id,
        nome,
        email,
        perfil
    } = req.usuario;

    return res.status(200).json({
        usuario: {
            id,
            nome,
            email,
            perfil
        }
    });
}

// ========================================
// LOGOUT
// ========================================

export async function logout(req, res) {
    res.set("Cache-Control", "no-store");

    try {
        await revogarSessao(
            req.sessaoId,
            req.usuario.id
        );

        const {
            maxAge,
            ...cookieOptions
        } = obterCookieOptions();

        res.clearCookie(
            SESSION_COOKIE_NAME,
            cookieOptions
        );

        return res.status(200).json({
            mensagem: "Logout realizado com sucesso."
        });

    } catch (erro) {
        console.error(
            "Erro durante logout:",
            erro.code || erro.name
        );

        return res.status(500).json({
            mensagem: "Nao foi possivel encerrar a sessao."
        });
    }
}

