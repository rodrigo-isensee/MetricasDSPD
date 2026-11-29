-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0056_bm_dim_card_finalidade_principal.sql
BEGIN;
ALTER TABLE dspd_bm.dim_card ADD COLUMN finalidade_principal varchar(80) NULL;

ALTER TABLE dspd_bm.dim_card_versao ADD COLUMN finalidade_principal varchar(80) NULL;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0056_bm_dim_card_finalidade_principal', now());
COMMIT;
