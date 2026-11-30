import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 119 (K916-B1, E1.247; plano `docs/architecture/119-k916-esforco.md` §2; ADR 0016 e ADR 0020 item 4j): `esforco_declarado` em `dim_card` e em `dim_card_versao`,
 * o Esforço do card (campo 45 do BusinessMap, número em horas; P-K916-1 = 1a), lido do staging (chave `esforco`, já validada na fronteira do coletor: de 0 a 9999, até 2 casas).
 * `numeric(7,2)` nulo: nulo é "sem esforço lido", nunca zero. Mudança de valor abre versão nova em `dim_card_versao` (o histórico nunca é sobrescrito; vale o Esforço do dia da
 * entrega, P-K916-2 = 1a). A faixa não é gravada: a base guarda o número bruto. Número por card, sem id nem nome de pessoa, nem texto livre: não é coluna de pessoa.
 * Aditiva: coluna nula sem default só mexe no catálogo. O GRANT ao `dspd_api_capacidade` sai de `gerarGrants` (SELECT só desta coluna além das que já lia), nunca desta migração.
 * `down` remove as duas colunas.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [
    `ALTER TABLE ${S.bm}.dim_card ADD COLUMN esforco_declarado numeric(7,2) NULL`,
    `ALTER TABLE ${S.bm}.dim_card_versao ADD COLUMN esforco_declarado numeric(7,2) NULL`,
  ],
  down: [
    `ALTER TABLE ${S.bm}.dim_card_versao DROP COLUMN esforco_declarado`,
    `ALTER TABLE ${S.bm}.dim_card DROP COLUMN esforco_declarado`,
  ],
});
export const { up, down } = migracao(ddl);
