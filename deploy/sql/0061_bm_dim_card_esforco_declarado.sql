-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0061_bm_dim_card_esforco_declarado.sql
BEGIN;
ALTER TABLE dspd_bm.dim_card ADD COLUMN esforco_declarado numeric(7,2) NULL;

ALTER TABLE dspd_bm.dim_card_versao ADD COLUMN esforco_declarado numeric(7,2) NULL;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0061_bm_dim_card_esforco_declarado', now());
COMMIT;
