---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k433-sobras-coleta
commit: 6550dd564d7ab64d3aab93dd169a5946820ad15f
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---
# Review: 110-ship-to-production, K-433, sobras do K-431 no cliente HTTP (E2.477, delta E2.479, delta E2.586)

**Escopo:** rodada 1 (E2.477) no commit `ddf90bd3`; rodada 2 (E2.479) só no delta `ddf90bd3..cb6d0a37`, lido pela saída de `forge-check parecer delta docs/reviews/110-k433-sobras-coleta.md` (domínio: código e testes): `server/src/modulos/businessmap/apontamento/lotes.ts`, `server/src/modulos/businessmap/apontamento/d1-comentario.ts`, `server/src/plataforma/http.ts` (só comentários) e `server/tests/apontamento-lotes.test.ts` (1 teste novo). Código novo: cerca de 15 linhas, dentro do H1.

## Ferramentas (citadas, sem refazer)
- Sem pnpm neste review (brief): lint, tipos e suíte ficam para o CI do PR; o PQ do autor é conferido pelo Jarvis.
- Sem PR aberto no momento do review; a aprovação vale com o CI do head todo verde, e2e incluso, quando o PR existir.

## O que bate (rodada 1)
- **`get` com esquema:** `http.ts:427-429` conta a página só depois do `safeParse`; corpo fora do esquema sobe como `formato` sem contar. Corpo que não é JSON sobe em `requisitar` antes da contagem.
- **Teste:** `http.test.ts:479-487`, que falha com a contagem antes do `safeParse`.

## Delta da rodada 2 (E2.479)
- **A1 resolvido:** `lotes.ts:62-70` cria `esquemaEnvelopeWorklog` (refine sobre `itensDoWorklog` e `paginasDoWorklog`, as mesmas funções que `lerLote` usa depois), e as duas únicas chamadas a `get('/loggedTime')` em `server/src` passam o esquema: `lotes.ts:90` e `d1-comentario.ts:43-46`. Com isso, o ramo sem esquema de `http.ts:422-424` não é mais usado por nenhum leitor do worklog; envelope inválido sobe como `formato` em `http.ts:427` antes de `contarPagina()`.
- **Erro como formato:** `lerLote` já trata `formato` como não fatal (`lotes.ts:14`, `:101-104`), e a folha sai `completo: false, falha: 'formato'`, igual ao comportamento anterior; a mensagem é a do `get`, sem valor do corpo. Em `d1-comentario.ts` o erro continua `ErroBusinessMap('formato')`; a única diferença é que a paginação inválida agora também reprova ali, o que é mais estrito e coerente com o envelope.
- **A2 resolvido:** `http.ts:162` diz que o `/loggedTime` é "validado só quando o chamador passa o esquema do envelope", o que agora é verdade para os dois chamadores.
- **A3 resolvido:** `http.ts:460` cita o `/loggedTime` "contado sempre; validado só com esquema".
- **Teste novo:** `apontamento-lotes.test.ts:167-189` usa o cliente real contra um servidor local: `{ nada: true }` dá folha `formato` e `paginasLidas()` 0; `{ data: [] }` dá 1. Sem o esquema em `lotes.ts:90`, o ramo sem esquema conta antes e `paginasLidas()` daria 1: o `toBe(0)` falha. O mesmo vale para um refine que devolva sempre `true`. A prova é pela leitura, sem execução (sem pnpm).
- Regras invioláveis: só GET, nenhuma credencial no código (a apikey do teste é fictícia), nada de pessoa, BusinessMap isolado do Acelerato.

## Delta da resolução do conflito com a develop (E2.586)
- **Lido:** saída de `forge-check parecer delta docs/reviews/110-k433-sobras-coleta.md` (intervalo `cb6d0a37..6550dd56`, domínio código e testes; no domínio só `server/tests/apontamento-paginas.test.ts`, +6 linhas; `apontamento-cliente.test.ts` igual ao da develop), mais `git show --cc HEAD` (vazio nos 4 arquivos: cada um ficou inteiro com um dos lados) e `git diff HEAD^2 HEAD` nos 4 arquivos.
- **Resolução:** `http.ts`, `lotes.ts` e `http.test.ts` ficaram iguais ao lado do K-433 (`HEAD^1`); `apontamento-paginas.test.ts` ficou igual ao da develop (`HEAD^2`). Diferença para a develop: `http.ts:422-429` conta a página só depois do `safeParse` (a develop contava antes), `lotes.ts:62-70` e `:90` passam o `esquemaEnvelopeWorklog`, e `http.test.ts:479` traz o teste do A4. Da develop só saiu a contagem antes de validar.
- **Contrato do K-431 preservado:** `http.ts:419` (`verificarTeto` antes de requisitar) e a regra de que todo `/loggedTime` conta, mesmo sem `contarPagina`, não mudaram; `lotes.ts:95-98` mantém `lote_no_teto` e a parada da execução. Os testes da develop seguem válidos com o código do K-433: `http.test.ts:449`, `:460` (sem esquema, conta como antes, `http.ts:423-424`) e `:472` (5xx não conta); `apontamento-paginas.test.ts:221-239` usam o cliente real com envelopes válidos, que o esquema aceita, então as contagens (`lidos: 2`, `falhas: 1`) e as páginas pedidas não mudam.
- **Teste de cobertura da develop:** `apontamento-paginas.test.ts:241-246` (cliente sem `paginasLidas`) ficou inteiro e bate com `coleta.ts:327` e `:373` (`paginasLidas?.() ?? 0`), que a resolução não tocou.
- **Página inválida e o teto:** com o K-433, o corpo fora do esquema não conta, como o 5xx que o K-431 (A3) já não contava; em `lotes.ts:102` o erro `formato` encerra o lote, então não há laço de páginas não contadas dentro de um lote. Semântica igual à do item 11 da ADR 0025 (`paginasLidas` = páginas lidas).
- Sem execução (sem pnpm, brief): a prova é pela leitura; lint, tipos e suíte ficam para o CI do PR.

## Achados
- A4 (recomendado) server/src/modulos/businessmap/apontamento/d1-comentario.ts:45 · Nenhum teste prova o esquema passado em lerContagemComentario: tirar o `esquema` dali deixa a suíte verde. Um teste como o de apontamento-lotes, com corpo fora do envelope e paginasLidas() 0, fecha o mutante.

## Parecer
Aprovado no commit `cb6d0a37`. O A1, o A2 e o A3 da rodada 1 estão resolvidos: o envelope do worklog é validado dentro do `get` pelos dois chamadores, a página só conta depois de validada e os comentários de `tetoPaginas` e `paginasLidas` batem com o código. O A4 é recomendado e vira cartão depois do merge. Mantido no commit `6550dd56` (E2.586): a resolução do conflito com a develop preserva o teto por execução do K-431 e os testes que a develop trouxe.
