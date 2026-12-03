
import { Router } from "express";

import {
    login,
    me,
    logout
} from "../controllers/authController.js";

import {
    autenticar,
    autorizar
} from "../middlewares/authMiddleware.js";

import {
    loginLimiter
} from "../middlewares/rateLimitMiddleware.js";

const router = Router();

// ========================================
// LOGIN
// ========================================

router.post(
    "/login",
    loginLimiter,
    login
);

// ========================================
// CONSULTAR SESSAO
// ========================================

router.get(
    "/me",
    autenticar,
    autorizar("ADMINISTRADOR", "EDITOR"),
    me
);

// ========================================
// LOGOUT
// ========================================

router.post(
    "/logout",
    autenticar,
    logout
);

export default router;

