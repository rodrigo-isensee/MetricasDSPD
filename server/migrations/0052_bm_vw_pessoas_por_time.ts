import { migracao } from '../src/plataforma/db/executar.js';
import { dropView, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 118 (K-621 e K-670, E4.3; decisões do dono 12a e 20a do pedido 113): quantas pessoas diferentes lançaram horas em cards de cada time nas últimas
 * 4 semanas (28 dias corridos até o dia civil de hoje em America/Sao_Paulo, nunca o `TimeZone` da sessão), para o limite de WIP por pessoa do O1 (time sem limite no BusinessMap = 2 por pessoa). A conta precisa de
 * `fato_apontamento.pessoa_ref`, que o `dspd_api` não lê. Por isso é uma view SEM `security_invoker` (precedente: `apt_pessoa_time`, 0033): roda com o
 * privilégio do dono (o migrador) e entrega só `equipe` e `pessoas` (contagem), nunca `pessoa_ref` nem outra coluna de pessoa. O prefixo `vw_` faz o
 * gerador de GRANTs dar SELECT a ela ao `dspd_api` (e só a ele, fora o dono); nenhum GRANT novo a tabela com pessoa.
 * Time = `dim_card.equipe` do card do apontamento (a do card-pai quando o lançamento é de subtarefa sem equipe). Lançamento excluído e sem pessoa ficam fora.
 */
export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  return {
    up: [
      `CREATE VIEW ${s}.vw_pessoas_por_time AS
SELECT COALESCE(c.equipe, p.equipe) AS equipe, count(DISTINCT a.pessoa_ref)::integer AS pessoas
FROM ${s}.fato_apontamento a
JOIN ${s}.dim_card c ON c.card_id = a.card_id
LEFT JOIN ${s}.dim_card p ON p.card_id = a.parent_card_id
WHERE a.excluido_em IS NULL
  AND a.pessoa_ref IS NOT NULL
  AND a.data_apontamento >= (now() AT TIME ZONE 'America/Sao_Paulo')::date - 28
  AND COALESCE(c.equipe, p.equipe) IS NOT NULL
GROUP BY COALESCE(c.equipe, p.equipe)`,
    ],
    down: [dropView(`${s}.vw_pessoas_por_time`)],
  };
};
export const { up, down } = migracao(ddl);
