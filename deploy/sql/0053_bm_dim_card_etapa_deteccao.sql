-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0053_bm_dim_card_etapa_deteccao.sql
BEGIN;
ALTER TABLE dspd_bm.dim_card ADD COLUMN etapa_deteccao varchar(80) NULL;

ALTER TABLE dspd_bm.dim_card_versao ADD COLUMN etapa_deteccao varchar(80) NULL;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0053_bm_dim_card_etapa_deteccao', now());
COMMIT;
