-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0063_bm_ref_pessoa_grupo.sql
BEGIN;
CREATE TABLE dspd_bm.ref_pessoa_grupo (
  pessoa_ref bigint NOT NULL, pessoa_ref_principal bigint NOT NULL, vigente_de date NOT NULL, vigente_ate date NULL,
  incluido_por_versao_id bigint NOT NULL,
  CONSTRAINT ck_ref_pessoa_grupo_vigencia CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de),
  CONSTRAINT fk_ref_pessoa_grupo_pessoa FOREIGN KEY (pessoa_ref) REFERENCES dspd_bm.dim_responsavel (pessoa_ref) ON DELETE RESTRICT,
  CONSTRAINT fk_ref_pessoa_grupo_principal FOREIGN KEY (pessoa_ref_principal) REFERENCES dspd_bm.dim_responsavel (pessoa_ref) ON DELETE RESTRICT,
  PRIMARY KEY (pessoa_ref, vigente_de)
);

CREATE UNIQUE INDEX uq_ref_pessoa_grupo_vigente ON dspd_bm.ref_pessoa_grupo (pessoa_ref) WHERE vigente_ate IS NULL;

CREATE INDEX ix_ref_pessoa_grupo_principal ON dspd_bm.ref_pessoa_grupo (pessoa_ref_principal);

CREATE TRIGGER tg_ref_pessoa_grupo_vigencia BEFORE UPDATE OR DELETE ON dspd_bm.ref_pessoa_grupo FOR EACH ROW EXECUTE FUNCTION dspd_core.guardar_vigencia_pessoa_setor();

CREATE TRIGGER tg_ref_pessoa_grupo_sem_truncate BEFORE TRUNCATE ON dspd_bm.ref_pessoa_grupo FOR EACH STATEMENT EXECUTE FUNCTION dspd_core.guardar_vigencia_pessoa_setor();

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0063_bm_ref_pessoa_grupo', now());
COMMIT;
