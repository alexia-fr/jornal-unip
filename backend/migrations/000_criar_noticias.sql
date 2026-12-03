BEGIN;

CREATE TABLE noticias (
    id INTEGER GENERATED ALWAYS AS IDENTITY,

    titulo VARCHAR(200) NOT NULL,

    categoria VARCHAR(80) NOT NULL,

    resumo TEXT NOT NULL,

    imagem TEXT,

    conteudo TEXT NOT NULL DEFAULT '',

    status VARCHAR(20) NOT NULL DEFAULT 'rascunho',

    data_criacao TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_noticias PRIMARY KEY (id),

    CONSTRAINT ck_noticias_status
        CHECK (status IN ('publicada', 'rascunho'))
);

CREATE INDEX idx_noticias_status_data
    ON noticias (status, data_criacao DESC);

COMMIT;