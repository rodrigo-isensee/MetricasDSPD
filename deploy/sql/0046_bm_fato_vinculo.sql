-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0046_bm_fato_vinculo.sql
BEGIN;
CREATE TABLE dspd_bm.fato_vinculo (
  vinculo_sk bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  card_id varchar(32) NOT NULL CHECK (card_id ~ '^[\x21-\x7E]+$'), card_relacionado_id varchar(32) NOT NULL CHECK (card_relacionado_id ~ '^[\x21-\x7E]+$'),
  tipo_vinculo text NOT NULL CHECK (tipo_vinculo = 'predecessor'),
  quadro_relacionado_id varchar(32) NULL CHECK (quadro_relacionado_id ~ '^[\x21-\x7E]+$'),
  outro_quadro boolean NULL,
  criado_em timestamptz(3) NOT NULL, removido_em timestamptz(3) NULL,
  anterior_a_coleta boolean NOT NULL,
  coletado_em timestamptz(3) NOT NULL, atualizado_por_coleta_id bigint NOT NULL,
  CONSTRAINT uq_fato_vinculo UNIQUE (card_id, card_relacionado_id, tipo_vinculo, criado_em),
  CONSTRAINT ck_fato_vinculo_remocao CHECK (removido_em IS NULL OR removido_em >= criado_em),
  sistema_origem text NOT NULL DEFAULT 'businessmap',
  CONSTRAINT ck_fato_vinculo_sis CHECK (sistema_origem = 'businessmap')
);

CREATE INDEX ix_fato_vinculo_card ON dspd_bm.fato_vinculo (card_id);

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0046_bm_fato_vinculo', now());
COMMIT;
