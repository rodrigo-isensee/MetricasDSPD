-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0054_bm_fora_do_recorte.sql
BEGIN;
ALTER TABLE dspd_bm.stg_card ADD COLUMN IF NOT EXISTS fora_do_recorte boolean NOT NULL DEFAULT false;

ALTER TABLE dspd_bm.dim_card ADD COLUMN IF NOT EXISTS fora_do_recorte boolean NOT NULL DEFAULT false;

ALTER TABLE dspd_bm.dim_card_versao ADD COLUMN IF NOT EXISTS fora_do_recorte boolean NOT NULL DEFAULT false;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0054_bm_fora_do_recorte', now());
COMMIT;
