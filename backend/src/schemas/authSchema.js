
import { z } from "zod";

export const loginSchema = z.strictObject({
    email: z.string()
        .trim()
        .toLowerCase()
        .max(254)
        .email(),

    senha: z.string()
        .min(1)
        .max(128)
});
