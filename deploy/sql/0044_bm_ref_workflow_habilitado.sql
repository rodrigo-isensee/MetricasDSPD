-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0044_bm_ref_workflow_habilitado.sql
BEGIN;
ALTER TABLE dspd_bm.ref_workflow ADD COLUMN IF NOT EXISTS habilitado boolean NULL;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0044_bm_ref_workflow_habilitado', now());
COMMIT;
