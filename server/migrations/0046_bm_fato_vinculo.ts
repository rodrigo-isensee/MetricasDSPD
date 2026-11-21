import { migracao } from '../src/plataforma/db/executar.js';
import { DT, ID, IDENT, drop, indice, tabela, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

const B = 'businessmap' as const;

/**
 * Pedido 110 (L7, Q-12 do dono, 2026-11-20): base do T13 com dado real. `fato_vinculo` guarda o vínculo `predecessor` de um card, só ids e instantes
 * (nenhuma coluna de pessoa, título ou texto livre). É projeção (como `fato_bloqueio`): o projetor a deriva do `linked_cards` que o staging já guarda reduzido a
 * `(card_id, link_type)`, sem recoleta; a única coluna que muda numa linha existente é `removido_em` (preenchida uma vez, quando o vínculo some da versão seguinte).
 * - `criado_em`: instante em que o vínculo foi visto pela primeira vez no staging. Se `anterior_a_coleta`, é o instante da primeira coleta do card, nunca a criação
 *   real do vínculo, que a API não informa (Q-12: esse vínculo conta para qualquer entrega, mesmo anterior).
 * - Idempotência: `UNIQUE (card_id, card_relacionado_id, tipo_vinculo, criado_em)`. Reprojetar a mesma staging não duplica; o vínculo removido e recriado é linha nova.
 * - O vínculo removido antes da primeira coleta nunca chegou ao staging e fica invisível.
 * - `outro_quadro` nulo = quadro do relacionado desconhecido (card fora da base): o T13 trata como "sem dado", nunca "não dependeu".
 */
export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  return {
    up: [
      tabela(S, B, 'fato_vinculo', `${IDENT('vinculo_sk')} PRIMARY KEY,
  ${ID('card_id')}, ${ID('card_relacionado_id')},
  tipo_vinculo text NOT NULL CHECK (tipo_vinculo = 'predecessor'),
  ${ID('quadro_relacionado_id', true)},
  outro_quadro boolean NULL,
  ${DT('criado_em')}, ${DT('removido_em', true)},
  anterior_a_coleta boolean NOT NULL,
  ${DT('coletado_em')}, atualizado_por_coleta_id bigint NOT NULL,
  CONSTRAINT uq_fato_vinculo UNIQUE (card_id, card_relacionado_id, tipo_vinculo, criado_em),
  CONSTRAINT ck_fato_vinculo_remocao CHECK (removido_em IS NULL OR removido_em >= criado_em)`),
      indice(s, 'ix_fato_vinculo_card', 'fato_vinculo', 'card_id'),
    ],
    down: drop(`${s}.fato_vinculo`),
  };
};
export const { up, down } = migracao(ddl);
