-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0051_bm_ref_workflow_motivo.sql
BEGIN;
ALTER TABLE dspd_bm.ref_workflow ADD COLUMN motivo text NULL CHECK (motivo IN ('processo','correcao'));

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0051_bm_ref_workflow_motivo', now());
COMMIT;
