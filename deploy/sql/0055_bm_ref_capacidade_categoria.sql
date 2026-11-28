-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0055_bm_ref_capacidade_categoria.sql
BEGIN;
CREATE TABLE dspd_bm.ref_capacidade_categoria (
  vigencia_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  regra_id varchar(60) NOT NULL CHECK (regra_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ordem smallint NOT NULL CHECK (ordem > 0),
  tipo_regra varchar(20) NOT NULL CHECK (tipo_regra IN ('objetivo','finalidade','tipo','template','coluna','card_sprint_ciclo')),
  valor varchar(80) NOT NULL CHECK (valor ~ '^[a-z0-9]+([-_][a-z0-9]+)*$'),
  categoria varchar(40) NOT NULL CHECK (categoria IN ('sustentacao','discovery','administrativo','capacitacao','consultoria','evolucao-negocio','saude-tecnologica','eficiencia-engenharia','regulatorio','nao-classificado')),
  incluido_por_versao_id bigint NOT NULL, vigente_de date NOT NULL, vigente_ate date NULL,
  CONSTRAINT ck_ref_capacidade_categoria_vigencia CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de)
);

CREATE UNIQUE INDEX uq_ref_capacidade_categoria_regra_vigente ON dspd_bm.ref_capacidade_categoria (regra_id) WHERE vigente_ate IS NULL;

CREATE UNIQUE INDEX uq_ref_capacidade_categoria_ordem_vigente ON dspd_bm.ref_capacidade_categoria (ordem) WHERE vigente_ate IS NULL;

CREATE TRIGGER tg_ref_capacidade_categoria_vigencia BEFORE UPDATE OR DELETE ON dspd_bm.ref_capacidade_categoria FOR EACH ROW EXECUTE FUNCTION dspd_core.proibir_alteracao_vigencia();

CREATE TRIGGER tg_ref_capacidade_categoria_sem_truncate BEFORE TRUNCATE ON dspd_bm.ref_capacidade_categoria FOR EACH STATEMENT EXECUTE FUNCTION dspd_core.proibir_alteracao_vigencia();

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0055_bm_ref_capacidade_categoria', now());
COMMIT;
