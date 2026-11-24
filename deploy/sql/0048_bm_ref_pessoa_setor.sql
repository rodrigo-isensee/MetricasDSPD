-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0048_bm_ref_pessoa_setor.sql
BEGIN;
CREATE FUNCTION dspd_core.guardar_vigencia_pessoa_setor() RETURNS trigger LANGUAGE plpgsql AS $f$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.vigente_ate IS NULL AND NEW.vigente_ate IS NOT NULL AND NEW.vigente_ate >= OLD.vigente_de
     AND (to_jsonb(NEW) - 'vigente_ate') = (to_jsonb(OLD) - 'vigente_ate') THEN
    RETURN NEW;
  END IF;
  IF TG_OP IN ('DELETE', 'TRUNCATE')
     AND current_user::text = (SELECT pg_get_userbyid(c.relowner)::text FROM pg_class c WHERE c.oid = TG_RELID) THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NULL;
  END IF;
  RAISE EXCEPTION 'tabela % tem vigência: só INSERT de nova vigência e UPDATE de vigente_ate; % só pelo dono da tabela (eliminação a pedido)', TG_TABLE_NAME, TG_OP
    USING ERRCODE = '55000';
END
$f$;

CREATE TABLE dspd_bm.ref_pessoa_setor (
  pessoa_ref bigint NOT NULL, centro_custo varchar(10) NOT NULL CHECK (centro_custo ~ '^[0-9]{1,10}$'), vigente_de date NOT NULL, vigente_ate date NULL,
  incluido_por_versao_id bigint NOT NULL,
  CONSTRAINT ck_ref_pessoa_setor_vigencia CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de),
  CONSTRAINT fk_ref_pessoa_setor_pessoa FOREIGN KEY (pessoa_ref) REFERENCES dspd_bm.dim_responsavel (pessoa_ref) ON DELETE RESTRICT,
  PRIMARY KEY (pessoa_ref, vigente_de)
);

CREATE UNIQUE INDEX uq_ref_pessoa_setor_vigente ON dspd_bm.ref_pessoa_setor (pessoa_ref) WHERE vigente_ate IS NULL;

CREATE TRIGGER tg_ref_pessoa_setor_vigencia BEFORE UPDATE OR DELETE ON dspd_bm.ref_pessoa_setor FOR EACH ROW EXECUTE FUNCTION dspd_core.guardar_vigencia_pessoa_setor();

CREATE TRIGGER tg_ref_pessoa_setor_sem_truncate BEFORE TRUNCATE ON dspd_bm.ref_pessoa_setor FOR EACH STATEMENT EXECUTE FUNCTION dspd_core.guardar_vigencia_pessoa_setor();

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0048_bm_ref_pessoa_setor', now());
COMMIT;
