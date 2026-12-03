
BEGIN;

CREATE TABLE sessoes (
    id UUID NOT NULL,

    usuario_id INTEGER NOT NULL,

    criada_em TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    expira_em TIMESTAMPTZ NOT NULL,

    revogada_em TIMESTAMPTZ,

    CONSTRAINT pk_sessoes
        PRIMARY KEY (id),

    CONSTRAINT fk_sessoes_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    CONSTRAINT ck_sessoes_expiracao
        CHECK (expira_em > criada_em),

    CONSTRAINT ck_sessoes_revogacao
        CHECK (
            revogada_em IS NULL
            OR revogada_em >= criada_em
        )
);

CREATE INDEX idx_sessoes_usuario
    ON sessoes(usuario_id);

CREATE INDEX idx_sessoes_expiracao
    ON sessoes(expira_em);

COMMIT;
