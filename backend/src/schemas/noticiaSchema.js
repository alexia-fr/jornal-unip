
import { z } from "zod";

// ========================================
// CATEGORIAS PERMITIDAS
// ========================================

export const CATEGORIAS_NOTICIAS = [
    "Tecnologia",
    "Educação",
    "Universidade",
    "Eventos",
    "Pesquisa"
];

// ========================================
// VALIDAR URL DA IMAGEM
// ========================================

const imagemSchema = z
    .string()
    .trim()
    .max(2048)
    .refine(
        (valor) => {
            if (valor === "") {
                return true;
            }

            try {
                const url = new URL(valor);

                return (
                    ["http:", "https:"].includes(url.protocol) &&
                    !url.username &&
                    !url.password
                );

            } catch {
                return false;
            }
        },
        {
            message: "Informe uma URL HTTP ou HTTPS válida."
        }
    )
    .nullish()
    .transform((valor) => valor || null);

// ========================================
// SCHEMA DE CADASTRO DE NOTICIAS
// ========================================

export const noticiaSchema = z.strictObject({

    titulo: z
        .string()
        .trim()
        .min(1, "O título é obrigatório.")
        .max(200, "O título deve ter até 200 caracteres."),

    categoria: z.enum(CATEGORIAS_NOTICIAS),

    resumo: z
        .string()
        .trim()
        .min(1, "O resumo é obrigatório.")
        .max(1000, "O resumo deve ter até 1000 caracteres."),

    imagem: imagemSchema,

    conteudo: z
        .string()
        .trim()
        .max(30000, "O conteúdo deve ter até 30000 caracteres.")
        .default(""),

    status: z
        .enum(["publicada", "rascunho"])
        .default("rascunho")

}).superRefine((dados, contexto) => {

    if (
        dados.status === "publicada" &&
        !dados.conteudo
    ) {
        contexto.addIssue({
            code: "custom",
            path: ["conteudo"],
            message: "O conteúdo é obrigatório para publicar."
        });
    }

});

// ========================================
// SCHEMA DE IDENTIFICADOR
// ========================================

export const noticiaIdSchema = z
    .string()
    .regex(/^[1-9][0-9]{0,9}$/)
    .transform(Number)
    .pipe(
        z.number()
            .int()
            .positive()
            .max(2147483647)
    );
