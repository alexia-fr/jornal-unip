
export function protegerCsrf(req, res, next) {
    const metodosSeguros = [
        "GET",
        "HEAD",
        "OPTIONS"
    ];

    if (metodosSeguros.includes(req.method)) {
        return next();
    }

    const origemPermitida =
        process.env.FRONTEND_URL ||
        "http://localhost:5173";

    const origem = req.get("Origin");

    if (origem !== origemPermitida) {
        return res.status(403).json({
            mensagem: "Origem da requisicao nao autorizada."
        });
    }

    if (!req.is("application/json")) {
        return res.status(415).json({
            mensagem: "Content-Type nao permitido."
        });
    }

    return next();
}
