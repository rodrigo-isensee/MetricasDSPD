-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0050_bm_ref_apontamento_termo_forma.sql
BEGIN;
ALTER TABLE dspd_bm.ref_apontamento_termo DROP CONSTRAINT ref_apontamento_termo_termo_normalizado_check;

ALTER TABLE dspd_bm.ref_apontamento_termo ADD CONSTRAINT ck_ref_apontamento_termo_forma CHECK (termo_normalizado ~ '^(={0,2}[a-z0-9]{2,40}|[a-z0-9]{2,40} [a-z0-9]{2,40})$');

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0050_bm_ref_apontamento_termo_forma', now());
COMMIT;
