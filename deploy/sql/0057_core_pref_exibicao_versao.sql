-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0057_core_pref_exibicao_versao.sql
BEGIN;
CREATE TABLE dspd_core.pref_exibicao_versao (
  versao_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  revisao_base bigint NOT NULL,
  conteudo jsonb NOT NULL,
  origem varchar(20) NOT NULL DEFAULT 'tela',
  registrado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_pref_exibicao_versao_base UNIQUE (revisao_base),
  CONSTRAINT ck_pref_exibicao_versao_conteudo CHECK (jsonb_typeof(conteudo) = 'object' AND pg_column_size(conteudo) <= 16384),
  CONSTRAINT ck_pref_exibicao_versao_origem CHECK (origem IN ('tela','time'))
);

CREATE TRIGGER tg_pref_exibicao_versao_imutavel BEFORE UPDATE OR DELETE ON dspd_core.pref_exibicao_versao FOR EACH ROW EXECUTE FUNCTION dspd_core.proibir_alteracao();

CREATE TRIGGER tg_pref_exibicao_versao_sem_truncate BEFORE TRUNCATE ON dspd_core.pref_exibicao_versao FOR EACH STATEMENT EXECUTE FUNCTION dspd_core.proibir_alteracao();

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0057_core_pref_exibicao_versao', now());
COMMIT;
