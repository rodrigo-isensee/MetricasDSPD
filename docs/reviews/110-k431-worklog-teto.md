---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k431-worklog-teto
commit: 4d78cedd4493e3ab515166e2aac4b1807d25295d
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---
# Review: 110-ship-to-production, K-431, páginas do worklog no teto e em `ctl_coleta_contagem` (E2.454; deltas E2.462 e E2.572)

**Escopo:** `git diff origin/develop...HEAD` (base `1276366f`, head `77c60e41`), 1 commit, 8 arquivos, +63 −15. Código: `server/src/plataforma/http.ts`, `server/src/modulos/businessmap/apontamento/lotes.ts` e `coleta.ts` (cerca de 25 linhas de código, dentro do H1, um comportamento). Testes: `http.test.ts`, `apontamento-paginas.test.ts`, `apontamento-coleta.test.ts`. Documentação: ADR 0025 (itens 4, 11 e histórico) e plano 063 (D-6). Conferido contra os itens 4 e 11 da ADR 0025 e a D-6 do plano 063 (opção b).

## Ferramentas (citadas, sem refazer)
- Sem pnpm neste review (brief): lint, tipos e suíte ficam para o CI do MR; o PQ do autor é conferido pelo Jarvis.
- Sem MR aberto no momento do review: a aprovação vale com o CI do head verde, e2e incluso, quando o MR existir.

## O que bate
- **Mesmo teto de `listarPaginas`:** `http.ts:401-405` extrai `contarPagina`, usado por `listarPaginas` (`:429`) e por `get` só com `contarPagina === true` (`:413`); um contador só (`paginasLidas`) por cliente, isto é, por execução. Checagem antes do pedido: no teto nada é requisitado (o teste confere 3 pedidos para 4 chamadas).
- **Superfície do cliente:** `paginasLidas` é leitura de número; o cliente segue sem método genérico e só GET (`http.test.ts:86-91`, ajustado para a chave nova sem afrouxar a igualdade exata).
- **`lerLote` no teto:** `lotes.ts:79-83` entrega a folha `{ itens: [], completo: false, falha: 'lote_no_teto' }` e relança `limite-paginas`, antes do filtro de `NAO_FATAIS` (não vira folha de erro comum nem divide o lote). Em `coleta.ts:354-358` o relance cai no `catch` fatal: `fatal = true`, sem `detectarExclusoes`, marca d'água não anda, checkpoint da carga não avança, estado `parcial`. Bate com o item 4 da ADR.
- **Contagem:** `coleta.ts:327` lê o contador antes da execução e `:372-373` grava a diferença; as páginas de cards e de toque, que a coleta diária gasta no mesmo cliente antes do worklog (`entradas/coleta-businessmap.ts:39-60`), ficam fora de `apontamento_paginas`. `/users` (`coleta.ts:169`) usa `get` sem `contarPagina` e não entra. `falhas` conta `limite-paginas`, que só o `catch` fatal empurra (no máximo 1), como o item 11 escreve.
- **Modelo:** `ctl_coleta_contagem` tem `entidade varchar(40)` sem CHECK de valores e PK `(coleta_id, entidade)` (`migrations/0002_bm_controle.ts:21-26`); `apontamento_paginas` (19 caracteres) cabe, uma linha por coleta, sem migração, só números, sem coluna de pessoa. Nada é sobrescrito: INSERT por coleta, histórico intacto.
- **Painel de operação:** `operacao/repositorio.ts:22-28` só lê contagens de `tarefa = 'coleta_incremental'`; a coleta do worklog abre `ctl_coleta` própria com `tarefa = 'apontamento'`, então as páginas não somam aos "lidos" do painel. Precedente da mesma forma: `tags_teto_paginas` em `businessmap/coleta.ts:329-331`.
- **Testes novos e ajustados:** `http.test.ts:449-458` cobre a contagem só com `contarPagina`, o `get` sem a opção fora do teto e o `limite-paginas` sem pedido. `apontamento-paginas.test.ts:218-236` cobre o teto atingido só pelo worklog (para na página 3 sem pedi-la, `lote_no_teto` e `limite-paginas`, card `incompleto`, marca não anda, contagem `lidos: 2, falhas: 1`) e a borda exata do teto (3 páginas com teto 3: `sucesso`, `lidos: 3, falhas: 0`). Remover o ramo de `lotes.ts:80` derruba o primeiro caso (`lote_no_teto: 1` some); trocar `=== true` ou o `>=` do teto derruba o de `http.test.ts`. A lista de entidades em `apontamento-coleta.test.ts:113` ganhou o item novo e continua igualdade exata (não enfraqueceu).
- **Docs:** ADR 0025 e plano 063 seguem `proposta`, com a passagem a vigente presa ao merge, como a D-6 decidiu; texto dos itens 4 e 11 descreve o que o código faz.
- Regras invioláveis: só GET, nenhuma credencial, nada de pessoa, BusinessMap isolado do Acelerato, histórico preservado.

## Delta 77c60e41..0089d679 (E2.462)
Lido só pela saída de `forge-check parecer delta docs/reviews/110-k431-worklog-teto.md`. No domínio: `http.ts`, `http.test.ts`, `apontamento-paginas.test.ts`, a ADR 0025 e o plano 063. Os pareceres de QA e de segurança do commit 60931f52 ficam fora do domínio. Os três recomendados do parecer anterior (A1 a A3, no commit 77c60e41) estão resolvidos neste delta.
- **`/loggedTime` contado no próprio cliente:** `http.ts:418` conta toda chamada a `/loggedTime` (ou com `contarPagina: true`), e um chamador novo não contorna o teto. Os outros chamadores de `/loggedTime` passam a contar também: `d1-comentario.ts:43` (1 página, teto padrão 500 em `http.ts:189`) e `spike.ts:154` (já trata `limite-paginas` como fatal), sem efeito na operação. O teste `http.test.ts:460` cobre a contagem sem a opção, `/cards/1` fora da conta e 3 pedidos para 4 chamadas. Tirar `|| caminho === '/loggedTime'` derruba esse teste.
- **Teto antes, contagem depois:** `verificarTeto` roda antes de `requisitar` (`http.ts:419`, `:437`) e `contarPagina` só depois da leitura (`:422`, `:441`). No teto nada é requisitado, como antes. Testes: `http.test.ts:472` (5xx não conta) e `apontamento-paginas.test.ts:236` (página 2 falha, `lidos: 1`). Voltar a contagem para antes do pedido derruba os dois.
- **`listarPaginas` e o teto das coletas de cards:** a mudança não altera esse teto. Nenhum código de produção chama `listarPaginas` (só `http.ts` e os testes). A coleta de cards lê `/cards` por `get` sem `contarPagina` (`coleta.ts:208`), e as de toque e tags também usam `get` sem a opção, antes e depois do delta. Em `listarPaginas`, a única mudança é que a página que falha (erro ou envelope inválido) deixa de contar. O erro sobe e nenhum laço o captura para continuar, então o teto sobre as páginas bem lidas é o mesmo.
- **Lote de 3 cards no teto:** `apontamento-paginas.test.ts:229` cobre o antigo A2: os 3 cards ficam `incompleto`, com `lote_no_teto: 1` e a contagem `lidos: 2, falhas: 1`.
- **Docs:** a ADR 0025 (item 4 e histórico) e o plano 063 (D-6) trocam "sem commit" pelo commit 77c60e41 e descrevem a contagem no cliente, o que resolve o antigo A1. O antigo A3 foi resolvido pelo código, que agora conta só a página lida, e não pelo texto. Isso bate com as "páginas lidas" do item 11.

## Delta 0089d679..4d78cedd (E2.572)
Lido só pela saída de `forge-check parecer delta docs/reviews/110-k431-worklog-teto.md`. No domínio: `server/tests/apontamento-paginas.test.ts` e `server/tests/apontamento-cliente.test.ts`. Nenhum arquivo de `server/src` no intervalo (`git diff --stat 0089d679..4d78cedd`): o código de produção não mudou. Os pareceres de QA e de segurança (`f5d299c9`, `dadc8354`) ficam fora do domínio.
- **Teste novo, `apontamento-paginas.test.ts:241-246`:** roda `coletarApontamentos` com o cliente real reduzido a `{ get }` (o `get` do `criarClienteHttp` é closure e não depende de `this`), isto é, sem `paginasLidas`, como o tipo permite (`coleta.ts:44`, `Partial<Pick>`). Confere `estado: 'sucesso', lidos: 2` e a linha `apontamento_paginas` com `lidos: 0` e os outros campos em 0. Cobre o lado ausente de `coleta.ts:327` e `:373` e prova comportamento: o `get` real lê 1 página, mas sem o método a contagem fica 0; tirar o `?.` de qualquer das duas linhas lança `TypeError` e a coleta não termina em sucesso; trocar um dos `?? 0` por outro valor tira `lidos` de 0. Sem `istanbul`, `c8` ou `v8 ignore` no teste nem em `coleta.ts`.
- **`apontamento-cliente.test.ts:67-83` (commit `34166aed`, CA-AP-11):** só teste. A lista de chaves do cliente segue em igualdade exata, agora com `paginasLidas`, e ganhou a negativa explícita de `post`, `put`, `patch`, `delete` e `escrever`; o caso novo mostra que `paginasLidas` não faz pedido HTTP. Não afrouxa o CA-AP-11.

## Achados
- A4 (recomendado) server/src/plataforma/http.ts:422 · No get sem esquema (caso do worklog), a página 2xx com envelope inválido já contou quando lotes.ts:76 a recusa por formato; em listarPaginas (:441) a mesma situação não conta. É 1 página a mais por falha de formato: alinhar os dois ou registrar no item 11 da ADR 0025.
- A5 (recomendado) server/src/plataforma/http.ts:162 · O comentário de tetoPaginas diz "páginas lidas por listarPaginas", mas o teto agora conta também /loggedTime e o get com contarPagina. Atualizar o texto.

## Parecer
Aprovado no commit `4d78cedd`. O delta E2.572 só acrescenta teste: o lado sem `paginasLidas` de `coleta.ts:327` e `:373` passa a ter teste de comportamento, sem marca de ignorar cobertura, e o código de produção segue o do `0089d679`.

No delta anterior (`0089d679`): o delta resolve os três recomendados do parecer anterior e o A1 da segurança: `/loggedTime` conta no próprio cliente, o teto é conferido antes do pedido e só a página lida conta, o lote de 3 cards no teto tem teste, e a ADR 0025 e o plano 063 citam o commit. A mudança em `listarPaginas` não altera o teto das coletas de cards, porque nenhuma delas o usa. Os dois recomendados novos viram cartão depois do merge. A aprovação depende do CI do head verde, e2e incluso, no MR.
