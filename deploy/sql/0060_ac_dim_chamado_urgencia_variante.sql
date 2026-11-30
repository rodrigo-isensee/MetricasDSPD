-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0060_ac_dim_chamado_urgencia_variante.sql
BEGIN;
ALTER TABLE dspd_ac.dim_chamado ADD COLUMN urgencia_variante varchar(80) NULL;

ALTER TABLE dspd_ac.dim_chamado_versao ADD COLUMN urgencia_variante varchar(80) NULL;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0060_ac_dim_chamado_urgencia_variante', now());
COMMIT;
