
import argon2 from "argon2";

export const ARGON2_OPTIONS = Object.freeze({
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1
});

export const JWT_CONFIG = Object.freeze({
    algorithm: "HS256",
    expiresIn: "1h",
    issuer: "jornal-unip",
    audience: "jornal-unip-editor"
});

export const SESSION_COOKIE_NAME = "jornal_session";

export function obterJwtSecret() {
    const segredo = process.env.JWT_SECRET;

    if (!segredo || !/^[a-f0-9]{64}$/.test(segredo)) {
        throw new Error("JWT_SECRET ausente ou invalido.");
    }

    return Buffer.from(segredo, "hex");
}

export function obterCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api",
        maxAge: 60 * 60 * 1000
    };
}
