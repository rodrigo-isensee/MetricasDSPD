-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0059_bm_dim_card_passagens.sql
BEGIN;
ALTER TABLE dspd_bm.dim_card ADD COLUMN passagens smallint NULL CONSTRAINT dim_card_passagens_nao_negativa CHECK (passagens >= 0);

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0059_bm_dim_card_passagens', now());
COMMIT;
