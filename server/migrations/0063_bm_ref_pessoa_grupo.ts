import { migracao } from '../src/plataforma/db/executar.js';
import { VIG, drop, indice, refVigencia, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 123 (E1.322, RHC-B1; plano `docs/architecture/123-rh-contas.md`, parecer `docs/security/123-rh-contas.md` A1 a A6, data-model §13.2 e §13.4, ADR 0020 R12-2):
 * contas do BusinessMap da mesma pessoa. A tabela guarda só o par de chaves opacas (0024) "estas contas são a mesma pessoa", com vigência. Nunca nome, cadastro, hash,
 * centro de custo, contagem nem data de apontamento: ser do mesmo grupo é o único fato guardado.
 * - `pessoa_ref_principal` é a conta cujo nome a aba mostra; a principal tem linha própria, apontando para si mesma. Conta sem grupo não gera linha.
 * - As duas FKs para `dim_responsavel(pessoa_ref)` com `ON DELETE RESTRICT` (A3): eliminação que esquecer esta tabela falha alto, não deixa linha órfã.
 * - Gatilhos da 0048, com a mesma função genérica `guardar_vigencia_pessoa_setor()` (compara `to_jsonb(NEW) - 'vigente_ate'`): o único UPDATE aceito fecha a vigência;
 *   DELETE e TRUNCATE só para o dono da tabela (o migrador, na eliminação a pedido). A função é da 0048; o `down` desta só remove a tabela (e os gatilhos com ela).
 * - Uma conta em um grupo vigente só (índice único parcial em `pessoa_ref`); índice em `pessoa_ref_principal` para a leitura da aba e para a eliminação.
 * - `incluido_por_versao_id` aponta a versão de critério da carga, sem FK entre schemas (como `0048`).
 * - Fora da API (`TABELAS_FORA_DA_API`); o papel da aba lê 4 colunas (A5). Contagens da carga nunca vão a tabela (M2.5).
 */
export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  const funcao = `${S.core}.guardar_vigencia_pessoa_setor`;
  return {
    up: [
      ...refVigencia(s, 'ref_pessoa_grupo', `pessoa_ref bigint NOT NULL, pessoa_ref_principal bigint NOT NULL, ${VIG},
  incluido_por_versao_id bigint NOT NULL,
  CONSTRAINT ck_ref_pessoa_grupo_vigencia CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de),
  CONSTRAINT fk_ref_pessoa_grupo_pessoa FOREIGN KEY (pessoa_ref) REFERENCES ${s}.dim_responsavel (pessoa_ref) ON DELETE RESTRICT,
  CONSTRAINT fk_ref_pessoa_grupo_principal FOREIGN KEY (pessoa_ref_principal) REFERENCES ${s}.dim_responsavel (pessoa_ref) ON DELETE RESTRICT,
  PRIMARY KEY (pessoa_ref, vigente_de)`, 'pessoa_ref'),
      indice(s, 'ix_ref_pessoa_grupo_principal', 'ref_pessoa_grupo', 'pessoa_ref_principal'),
      `CREATE TRIGGER tg_ref_pessoa_grupo_vigencia BEFORE UPDATE OR DELETE ON ${s}.ref_pessoa_grupo FOR EACH ROW EXECUTE FUNCTION ${funcao}()`,
      `CREATE TRIGGER tg_ref_pessoa_grupo_sem_truncate BEFORE TRUNCATE ON ${s}.ref_pessoa_grupo FOR EACH STATEMENT EXECUTE FUNCTION ${funcao}()`,
    ],
    down: drop(`${s}.ref_pessoa_grupo`),
  };
};
export const { up, down } = migracao(ddl);
