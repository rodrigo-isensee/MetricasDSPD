import { migracao } from '../src/plataforma/db/executar.js';
import { IDENT, appendOnly, drop, tabelaPlana, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedidos 117 e 122 (lote B3a; ADR 0040, data-model §1, plano 117 seção 3): `pref_exibicao_versao`, a marcação de exibição (lugar e habilitada de cada cartão,
 * para todos), só de inserção. Cada gravação é uma versão nova; a vigente é a de maior `versao_id` (vira a `revisao` do contrato) e `registrado_em` vira o
 * `atualizadoEm`. `revisao_base` UNIQUE monta a cadeia linear: o `versao_id` substituído (0 na primeira), a base da gravação sem corrida do B3b-2.
 * `conteudo` é só `{ versao, paineis }`, sem dado de pessoa, objeto e até 16 KiB. `origem`: `tela` (rota de escrita) ou `time` (mudança do time, só pelo migrador).
 * Gatilhos `appendOnly` barram UPDATE, DELETE e TRUNCATE para qualquer papel (segunda barreira; a primeira é o GRANT). Nesta migração a API só LÊ (`SELECT` a `dspd_api`,
 * linha explícita em `gerarGrants`); a escrita (B3b) usa a conexão da API, com INSERT só de `conteudo` e `revisao_base` (decisão do dono de 10:26, sem papel novo). Sem coluna de pessoa.
 * `down`: remove a tabela só se estiver vazia (o histórico das marcações não é apagado para voltar); com versão gravada, recusa sem tocar em nada.
 */
const T = 'pref_exibicao_versao';

export const ddl = (S: Esquemas): Ddl => {
  const s = S.core;
  return {
    up: [
      tabelaPlana(s, T, `${IDENT('versao_id')} PRIMARY KEY,
  revisao_base bigint NOT NULL,
  conteudo jsonb NOT NULL,
  origem varchar(20) NOT NULL DEFAULT 'tela',
  registrado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_${T}_base UNIQUE (revisao_base),
  CONSTRAINT ck_${T}_conteudo CHECK (jsonb_typeof(conteudo) = 'object' AND pg_column_size(conteudo) <= 16384),
  CONSTRAINT ck_${T}_origem CHECK (origem IN ('tela','time'))`),
      ...appendOnly(S, s, T),
    ],
    down: [
      `DO $guarda$ BEGIN
  IF EXISTS (SELECT 1 FROM ${s}.${T}) THEN
    RAISE EXCEPTION '${T} tem versão gravada: a volta foi recusada, nada foi alterado (o histórico das marcações não é apagado)';
  END IF;
END $guarda$`,
      ...drop(`${s}.${T}`),
    ],
  };
};
export const { up, down } = migracao(ddl);
