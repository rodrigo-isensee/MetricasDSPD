-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0058_bm_fonte_bloqueio.sql
BEGIN;
ALTER TABLE dspd_bm.evt_bloqueio ADD COLUMN fonte varchar(12) NOT NULL DEFAULT 'comparacao' CONSTRAINT ck_evt_bloqueio_fonte CHECK (fonte IN ('comparacao', 'tempos'));

ALTER TABLE dspd_bm.fato_bloqueio ADD COLUMN fonte varchar(12) NOT NULL DEFAULT 'comparacao' CONSTRAINT ck_fato_bloqueio_fonte CHECK (fonte IN ('comparacao', 'tempos'));

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0058_bm_fonte_bloqueio', now());
COMMIT;
