
BEGIN;

CREATE TABLE usuarios (
    id INTEGER GENERATED ALWAYS AS IDENTITY,

    nome VARCHAR(150) NOT NULL,

    email VARCHAR(254) NOT NULL,

    senha_hash TEXT NOT NULL,

    perfil VARCHAR(20) NOT NULL DEFAULT 'EDITOR',

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    data_criacao TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    ultimo_login TIMESTAMPTZ,

    CONSTRAINT pk_usuarios
        PRIMARY KEY (id),

    CONSTRAINT uq_usuarios_email
        UNIQUE (email),

    CONSTRAINT ck_usuarios_perfil
        CHECK (
            perfil IN (
                'ADMINISTRADOR',
                'EDITOR'
            )
        ),

    CONSTRAINT ck_usuarios_nome
        CHECK (
            LENGTH(TRIM(nome)) >= 2
        ),

    CONSTRAINT ck_usuarios_email
        CHECK (
            email = LOWER(TRIM(email))
            AND LENGTH(email) > 0
        ),

    CONSTRAINT ck_usuarios_senha_hash
        CHECK (
            senha_hash LIKE '$argon2id$%'
        )
);

COMMIT;
