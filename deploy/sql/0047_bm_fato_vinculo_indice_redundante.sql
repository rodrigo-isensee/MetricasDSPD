-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0047_bm_fato_vinculo_indice_redundante.sql
BEGIN;
DROP INDEX IF EXISTS dspd_bm.ix_fato_vinculo_card;

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0047_bm_fato_vinculo_indice_redundante', now());
COMMIT;
