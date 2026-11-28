import { migracao } from '../src/plataforma/db/executar.js';
import { VIG, drop, indice, lista, tabelaPlana, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 119 (K-898, lote L4; data-model §13.2, ADR 0020 revisão 12, proposta): `ref_capacidade_categoria`, as regras de categoria de investimento da aba
 * Capacidade do Tático. Referência com vigência, carregada por `ref:sync` do arquivo versionado `docs/architecture/fontes/capacidade-categorias.json`; cada linha
 * aponta a versão de critério que a incluiu (`incluido_por_versao_id`, T2.6; sem FK entre schemas, como `ref_apontamento_*` e `ref_time`). A primeira regra que
 * casa, por `ordem`, vence (P5: objetivo "Obrigação legal" antes da finalidade). Sem coluna de pessoa; fora da API (`TABELAS_FORA_DA_API`).
 * - Chave: `vigencia_id` (identidade), como a 0030 fez nas `ref_apontamento_*`: a mesma regra pode ter várias vigências, inclusive na mesma data. Única entre as
 *   vigentes por `regra_id` e por `ordem` (índices parciais). O gatilho `proibir_alteracao_vigencia` (0018) só aceita INSERT e o fechamento de `vigente_ate`.
 * - Escrita do `dspd_ref`: INSERT e `UPDATE (vigente_ate)` (o GRANT por coluna sai de `gerarGrants`, que já cobre toda `ref_` com a coluna); o coletor só lê.
 * - O CHECK de `tipo_regra` e de `categoria` repete as listas de `categorias.ts` (um teste confere as duas).
 * `down`: remove a tabela só se não houver vigência fechada (o histórico das regras não é apagado para voltar); com linha fechada, recusa sem tocar em nada.
 * As linhas vigentes se recriam com `ref:sync`, porque o arquivo é a fonte.
 */
const TIPOS_REGRA_BANCO = ['objetivo', 'finalidade', 'tipo', 'template', 'coluna', 'card_sprint_ciclo'] as const;
const CATEGORIAS_BANCO = [
  'sustentacao', 'discovery', 'administrativo', 'capacitacao', 'consultoria', 'evolucao-negocio', 'saude-tecnologica',
  'eficiencia-engenharia', 'regulatorio', 'nao-classificado',
] as const;

export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  const t = 'ref_capacidade_categoria';
  return {
    up: [
      tabelaPlana(s, t, `vigencia_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  regra_id varchar(60) NOT NULL CHECK (regra_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ordem smallint NOT NULL CHECK (ordem > 0),
  tipo_regra varchar(20) NOT NULL CHECK (tipo_regra IN (${lista(TIPOS_REGRA_BANCO)})),
  valor varchar(80) NOT NULL CHECK (valor ~ '^[a-z0-9]+([-_][a-z0-9]+)*$'),
  categoria varchar(40) NOT NULL CHECK (categoria IN (${lista(CATEGORIAS_BANCO)})),
  incluido_por_versao_id bigint NOT NULL, ${VIG},
  CONSTRAINT ck_${t}_vigencia CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de)`),
      indice(s, `uq_${t}_regra_vigente`, t, 'regra_id', 'vigente_ate IS NULL', true),
      indice(s, `uq_${t}_ordem_vigente`, t, 'ordem', 'vigente_ate IS NULL', true),
      `CREATE TRIGGER tg_${t}_vigencia BEFORE UPDATE OR DELETE ON ${s}.${t} FOR EACH ROW EXECUTE FUNCTION ${S.core}.proibir_alteracao_vigencia()`,
      `CREATE TRIGGER tg_${t}_sem_truncate BEFORE TRUNCATE ON ${s}.${t} FOR EACH STATEMENT EXECUTE FUNCTION ${S.core}.proibir_alteracao_vigencia()`,
    ],
    down: [
      `DO $guarda$ BEGIN
  IF EXISTS (SELECT 1 FROM ${s}.${t} WHERE vigente_ate IS NOT NULL) THEN
    RAISE EXCEPTION '${t} tem vigência fechada: a volta foi recusada, nada foi alterado (o histórico das regras não é apagado)';
  END IF;
END $guarda$`,
      ...drop(`${s}.${t}`),
    ],
  };
};
export const { up, down } = migracao(ddl);
