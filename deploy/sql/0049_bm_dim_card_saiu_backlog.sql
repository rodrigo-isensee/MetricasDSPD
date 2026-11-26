-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0049_bm_dim_card_saiu_backlog.sql
BEGIN;
ALTER TABLE dspd_bm.dim_card ADD COLUMN saiu_backlog_em timestamptz(3) NULL;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0049_bm_dim_card_saiu_backlog', now());
COMMIT;
