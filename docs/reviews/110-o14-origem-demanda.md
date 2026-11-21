---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-o14-mapa-real
commit: df4f8231fdb36a26b63de2af8f6972139ddd775c
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

## Delta de 2026-11-20 (pedido 111, E4.31): merge da develop `3f1b3afd` (L1 a L3) em `df4f8231`
Lido: `git show --cc df4f8231` (só os 2 conflitos; o resto entrou sem conflito) e `git log 48318273..efdd684a` (`aa9860b3` só docs; `efdd684a` só prettier em `comum.ts`, `o14.ts`, `complementares.test.ts` e `fluxo.tsx`, sem mudança de lógica). Aprovado em `df4f8231`; a suíte fica para o CI do PR (ainda sem PR).
- **`server/tests/qa-f6-painel.test.ts`**: a lista de reais é a da develop (com T7, EI_FL2, E5, E1, E9 e EI_FL3) mais o O14; o laço de sem dado do FL2/FL3 é o da develop (exclui T7, E1, E5 e E9). Conferido contra `METRICAS_ORIGEM_REAL` (`packages/contratos/src/origem.ts:12`) em `df4f8231`: a lista do teste (`REAIS`, `REAIS_BLOQUEIO` e as literais) dá os mesmos 58 ids, sem repetição; o conjunto é o da develop `3f1b3afd` mais o O14, nada de fora nem sobrando.
- **`server/tests/painel-real-f6.test.ts`**: sem dado real T12, O26 e E2; sai o E1 (real na develop) e o O14 (real na branch); nenhum dos três está em `METRICAS_ORIGEM_REAL`.

## Delta de 2026-11-20 (pedido 111, E4.23): merge da develop `b040fb7e` em `48318273`
Lido: `git diff 48318273^2 48318273` (o patch líquido da branch sobre a develop, 37 arquivos) e o lado da branch nos 13 conflitos. Aprovado em `48318273`; a suíte fica para o CI do PR (ainda sem PR).
- **Conflitos**: `porOrigem` com `semCampo` mantido no contrato e no O14; nos testes do server (`painel-real-f6`, `qa-f6-painel`) as listas de reais e de sem dado vêm da develop com O14 acrescentado às reais e retirado das sem dado; o exemplo de sem dado real passa a O26. `motivoSemDadoReal` não cita o O14 (sai de `MOTIVO_ORIGEM_MOCK`, cai no mapa de reais).
- **Hashes do mock**: `hash-base-fase-a.json` com base `1e620137` e BusinessMap `8e8e31a8`, Acelerato `797abc95` intacto, cards 5029; os testes do mock, do server e do web usam `1e620137`, escala 0,2 `32f764f6`, BusinessMap sem também `289a410f`; extensão `fac7c94b` da develop intacta. A seção nova da `.nota.md` explica a junção K-298 + campo 49 a partir da mesma base `c2340ec0`; o resto do arquivo é só a formatação das tabelas.
- **Versões**: contratos, metricas e mock de 0.4.0 para 0.5.0; fragmento `changelog.d/fix-110-o14-mapa-real.md` em "Mudanças que quebram", nome conforme o `changelog.d/README.md`; `aceitas.json` vazio, a quebra vai pela 0.5.0, como decidido na E4.18.
- Achados do review anterior: A1 a A5 seguem abertos como recomendados (o A4 continua: `MOTIVO_AGUARDANDO_CAMPO` sem uso em `origem.ts:105`). Novos: A6 e A7.

# Review do O14 pela Origem da demanda (E2.409)

Objeto: `git diff origin/develop...9b9290b4` na worktree `~/MetricasDSPD-wt/o14-real` (commits `4c38d79c`, merge da develop `8154def5` e `9b9290b4`; 30 arquivos). Conferido contra a DECISÃO DO DONO de 2026-11-19 20:45 (O14 agrupado pelo campo 49 "Origem da demanda", 6 opções, em vez de área e sistema) e as regras invioláveis do `CLAUDE.md`. Só leitura: sem pnpm, sem commit; push ainda pendente (VPN). A suíte fica para o CI do PR (ainda sem PR); o autor declarou pronto de metricas, mock e server e tsc do web rc 0 (E2.398, E2.402, E2.408).

## Parecer
**Aprovado** em `9b9290b4`, com achados recomendados.

## O que foi conferido
- **Contrato** (`packages/contratos/src/schemas.ts`): `resultadoO14` passa a `porOrigem: { itens, semCampo }`; `porArea`, `porSistema`, o top 10 e `demais` saem. `semCampo` é inteiro não negativo. `openapi.json`, `docs/api/metricas.md`, `docs/contratos/metricas/O14.md` e o snapshot `resultados/O14.json` acompanham.
- **Aceite da quebra** (`docs/contratos/snapshots/aceitas.json`): uma entrada para `resultados/O14`, com motivo, data e a 0.5.0; nenhuma versão de pacote muda nesta branch (nenhum `package.json` no diff).
- **DimCard.origem_campo49** (`modelo.ts`, `server/src/modulos/metricas/mapa.ts:56`): campo novo derivado em memória da mesma coluna `dim_card.origem_demanda`, sem migração; `origem_demanda` do T5 (`origemDeFalha`, as 5 falhas) fica intacto. `origemDoCampo49` aceita só os 6 códigos de `ORIGENS_DEMANDA_CAMPO49` e devolve nulo para nulo ou valor fora da lista; teste em `server/tests/metricas.mapa.test.ts` cobre "Demanda nova", uma falha, valor estranho e nulo.
- **Sem origem contado, nunca inferido** (`o14.ts:21`): card com origem nula vira chave vazia, sai do ranking e soma em `semCampo`; nenhum valor padrão é atribuído. O cartão do web mostra a contagem como "sem origem informada, fora do gráfico".
- **Regra dos 20** (`o14.ts:24`): pela `publicavel` da biblioteca compartilhada, sobre as demandas entregues com origem; abaixo disso `itens` vem vazio e só `semCampo` sai.
- **Segmentação** (`core/regras.ts`): chave nova `origem-demanda`, O14 só com ela; nenhuma chave de pessoa ou equipe. Só BusinessMap; nada do Acelerato entra.
- **Origem real** (`origem.ts`): O14 entra em `METRICAS_ORIGEM_REAL` e sai de `MOTIVO_ORIGEM_MOCK`; testes de origem e do painel FL1 ajustados (o exemplo de "sem dado real" passa a O26).
- **Hashes da base mock**: `c2340ec0` para `5780b6fb`, escala 0,2 `cd0baeed` para `5466e34f`, BusinessMap sem também `f83ae813` para `018b3b9a`, iguais em todos os testes de mock, server e web; Acelerato (`797abc95`) e extensões (`82329bc3`) intactos, coerente com a mudança só no gerador do BusinessMap.
- **web/ do back congelado**: `CartaoO14` só troca a fonte para `porOrigem`, tira o seletor área/sistema (que deixou de existir no contrato) e acrescenta a nota de sem origem; `ramos.test.tsx` ajustado.
- **Tamanho (H1)**: 83 linhas acrescidas e 58 removidas em código fora testes e documentação, um comportamento só.
- **Regras invioláveis**: nunca por pessoa, sem comparação entre times, sem mistura de fontes, sem texto livre nem dado de pessoa.

## Achados
- A1 (recomendado) packages/metricas/src/core/regras.ts:499 · O14 declara `minimo: 0` e `minimoSobre: []`, mas o código passou a não publicar abaixo de 20; a tabela diverge do comportamento e a propriedade p4 (fronteira 19/20) não alcança o O14. Declarar o mínimo (parte nova ou exceção registrada).
- A2 (recomendado) packages/metricas/src/complementares.test.ts:306 · o caso abaixo de 20 usa 12 cards todos entregues e com origem; mutantes que contem `todos` em vez de `itens` ou tirem o filtro `entregue` em o14.ts:24 sobrevivem. Acrescentar 19 com origem mais cards sem origem ou não entregues, e o 20 que publica.
- A3 (recomendado) server/src/modulos/metricas/mapa.ts:22 · o JSDoc do E7.203 ("só as 5 origens de falha entram no O14") ficou colado ao `origemDoCampo49` e está desatualizado; mover para `origemDeFalha` e trocar "O14" por "T5".
- A4 (recomendado) packages/contratos/src/origem.ts:103 · `MOTIVO_AGUARDANDO_CAMPO` ficou sem uso depois que o O14 saiu de `MOTIVO_ORIGEM_MOCK`; retirar (código morto).
- A5 (recomendado) web/src/features/complementares/fluxo.tsx:396 · abaixo de 20 o cartão desenha o gráfico vazio sem dizer por quê; mostrar "amostra insuficiente" como os outros cartões (fica para a revisão de interface do UX, sem mexer agora no web/ congelado se o UX preferir o front novo).
- A6 (recomendado) web/src/data/mock/nucleoMock.paridade.test.ts:181 · o merge trocou o comentário do K-298 pelo do O14 e diz "base de c2340ec0 para 1e620137"; a base da develop era f7a52f35. Manter a linha do K-298 e corrigir para "de f7a52f35 para 1e620137".
- A7 (recomendado) server/tests/qa-f6-painel.test.ts:103 · o título do teste ainda diz "sem dado real no painel operacional são exatamente O14 (com o motivo da H-13)", e o corpo afirma o O14 real; atualizar o título.
