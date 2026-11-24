import { migracao } from '../src/plataforma/db/executar.js';
import { VIG, drop, refVigencia, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 113 (K-600, L2; desenho em `docs/architecture/113-setor-da-pessoa.md`, parecer `docs/security/113-k600-l1.md`, requisitos M2.1 a M2.5 do modelo de ameaças):
 * setor da pessoa pelo centro de custo da lista do RH, com vigência. A tabela guarda só a chave opaca de pessoa (`pessoa_ref`, 0024), o centro de custo (código de
 * organização, não de pessoa) e a vigência. Nunca nome, cadastro, o rótulo do setor, hash do arquivo ou coluna "vínculo": ser CLT é ter linha vigente; terceiro é não ter.
 * - FK `pessoa_ref` -> `dim_responsavel(pessoa_ref)` com `ON DELETE RESTRICT` (M2.4): eliminação que esquecer esta tabela falha alto, não deixa linha órfã.
 * - Gatilho PRÓPRIO (M2.3), sem reaproveitar `proibir_alteracao_vigencia` (0018): aquele recusa DELETE para todos e quebraria a eliminação a pedido. Aqui o único UPDATE
 *   aceito fecha a vigência (`vigente_ate` de NULL para data >= `vigente_de`, demais colunas iguais); DELETE e TRUNCATE só para o dono da tabela (o migrador, na eliminação).
 * - Uma linha vigente por pessoa (índice único parcial). `incluido_por_versao_id` aponta a versão de critério da carga, sem FK entre schemas (como `ref_time`).
 * - Fora da API (`TABELAS_FORA_DA_API`); o papel da aba lê só 4 colunas (`COLUNAS_API_APONTAMENTO`). Contagens da carga nunca vão a tabela (M2.5).
 */
export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  const funcao = `${S.core}.guardar_vigencia_pessoa_setor`;
  return {
    up: [
      `CREATE FUNCTION ${funcao}() RETURNS trigger LANGUAGE plpgsql AS $f$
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
$f$`,
      ...refVigencia(s, 'ref_pessoa_setor', `pessoa_ref bigint NOT NULL, centro_custo varchar(10) NOT NULL CHECK (centro_custo ~ '^[0-9]{1,10}$'), ${VIG},
  incluido_por_versao_id bigint NOT NULL,
  CONSTRAINT ck_ref_pessoa_setor_vigencia CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de),
  CONSTRAINT fk_ref_pessoa_setor_pessoa FOREIGN KEY (pessoa_ref) REFERENCES ${s}.dim_responsavel (pessoa_ref) ON DELETE RESTRICT,
  PRIMARY KEY (pessoa_ref, vigente_de)`, 'pessoa_ref'),
      `CREATE TRIGGER tg_ref_pessoa_setor_vigencia BEFORE UPDATE OR DELETE ON ${s}.ref_pessoa_setor FOR EACH ROW EXECUTE FUNCTION ${funcao}()`,
      `CREATE TRIGGER tg_ref_pessoa_setor_sem_truncate BEFORE TRUNCATE ON ${s}.ref_pessoa_setor FOR EACH STATEMENT EXECUTE FUNCTION ${funcao}()`,
    ],
    down: [...drop(`${s}.ref_pessoa_setor`), `DROP FUNCTION IF EXISTS ${funcao}()`],
  };
};
export const { up, down } = migracao(ddl);
