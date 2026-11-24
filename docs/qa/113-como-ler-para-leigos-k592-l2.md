---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-amostra-pequena-l2
commit: a01494f038559e038cba10102df9dec4727b9679
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# QA: 113-como-ler-para-leigos, K-592 L2 (biblioteca de 1 a 19 itens)

Lote L2 do ADR 0039 (decisões 4a e 11a), head `c5d0bc1a`, sobre o L1 `b6a0eeb2`. Escopo: `packages/metricas` e `packages/contratos`. Sem E2E nem pronto (fora do pedido do brief). Carga de 1 minuto conferida antes de cada rodada (abaixo de 4, depois de esperar o lote vizinho baixar).

## Achados

## Critério → teste → resultado

O lote não tem `CA-n` de UX; os critérios são as decisões 4a e 11a e o brief (E10.9). Testes marcados "QA" são scratch meus, rodados só na cópia por `git archive` (não entram no commit); os demais são do autor.

| Critério                                                               | Teste                                                                                                                                                                                                                                                                                                                                                                                          | Fronteira protegida            | Resultado |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | --------- |
| 4a: n 0 sem valor                                                      | QA `percentis(am([]))`, `taxa(0,0)`, `pctDiasUteis(0,0,0)` sem `valor`/`pct`; autor `n=0 é insuficiente e não carrega valor`; contratos `valor e pct com n = 0 são recusados`                                                                                                                                                                                                                  | vazio                          | passou    |
| 4a: n 1, 5, 19 com valor igual ao cálculo direto e status insuficiente | QA `n 1/5/19 valor igual ao cálculo` (valor comparado com o cálculo forçado sobre a mesma amostra; n 1 dá p50=p85=p95=7)                                                                                                                                                                                                                                                                       | mínimo e logo abaixo do limite | passou    |
| 4a: n 20 e acima idêntico ao de antes                                  | QA `n 20/21/50/200 idêntico a develop` (estatistica.ts da develop `ce224f155` lado a lado: percentis, taxa, pctDiasUteis com e sem total zero); `n 19 e 20 fronteira`                                                                                                                                                                                                                          | limite 20                      | passou    |
| 11a: Monte Carlo com 1 item entregue                                   | QA `preverTermino` e `preverItens` com vazão [0,0,1,0]: insuficiente, n=1, valor com P50>0 e `simulacoes` respeitado; com 0 item o PRNG não é chamado e não há valor                                                                                                                                                                                                                           | mínimo (1 item), vazio         | passou    |
| 11a: taxa e pctDiasUteis com pct de 1 a 19                             | QA `taxa e pctDiasUteis n 1/7/19` (pct, `minimo` 20, total zero dá 0, passa no schema); autor `taxa de 1 a 19 sai com o pct`                                                                                                                                                                                                                                                                   | 1 a 19, total zero             | passou    |
| Contrato recusa valor/pct com n abaixo do piso                         | QA e contratos (`refine` em Estatistica, Taxa, PctDiasUteis; n 20 em `insuficiente` recusado)                                                                                                                                                                                                                                                                                                  | piso, 20                       | passou    |
| Pesquisa não expõe respostas abaixo do mínimo de anonimato             | QA: em 16 datas do mock, consolidado e tendência com n < 5 sem `faixas`/`pct`/`k`; áreas publicadas sempre com n >= 3; por área sem publicação sem faixas; unidade n 0 a 4 só `n` e `minimo`. Leitura do código: `taxa()` só é chamada dentro de blocos já filtrados por `MINIMOS_PESQUISA` (5, 3), e o pct novo de `taxa` em `participacao` deriva de respondentes e convidados, que já saíam | permissão (anonimato 5/3)      | passou    |

## Cenários e resultado real

Execução (worktree `/home/rodrigoisensee/MetricasDSPD-wt/k592-l2`, head `c5d0bc1a`, 2 workers):

- `packages/contratos`: 13 arquivos, 251 testes, todos passaram.
- `packages/metricas` (`TZ=UTC vitest run --maxWorkers=2`): 68 arquivos, 1693 testes, todos passaram.
- `pnpm -r run typecheck`: sem erro em nenhum pacote (contratos, metricas, mock, server, web, tools).
- Cópia por `git archive` (com `tsconfig.base.json`, node_modules por link): suíte do núcleo e meus 18 testes verdes sem mutação (controle) antes dos mutantes.

Mutantes (só na cópia, em pasta de `mktemp -d`; nunca na worktree):

- M1 `PISO_AMOSTRA` 1 para 0 (`contratos/src/comum.ts`): MORTO. Caíram 3 testes de contratos, 1 de `regras.test` (n=0, taxa, pctDiasUteis) e o teste `respeita a regra dos 20` de todas as métricas (O2, O3, O5, O8, O9, O19, O24, O26, T8, T13, T15, E6, S4, S8, S9, S12 e a tendência).
- M2 valor emitido com n 20 trocado (`estatistica.ts`, ramo `ok`: `calcular()` para `{}`): MORTO (`n=20 publica`, e `respeita a regra dos 20` em O2, O3, O4, O5, O9, O10, O18...).
- M3 (extra, meu) valor emitido em 1 a 19 trocado (ramo `insuficiente`): MORTO (`n=1 é insuficiente e carrega o valor calculado` do autor e meus 5 casos).
- Sobreviventes: nenhum.

Vermelho antes do verde: o L2 muda comportamento já coberto (os testes do autor trocam asserções de "sem valor" para "com valor" em dezenas de arquivos de teste); a prova de que os testes novos detectam a regra são os mutantes M1 a M3, que os derrubam. Não rodei `forge-testes --vermelho` (pedido de projeto, não de controle do Forge).

Observações sem bloqueio: `pctDiasUteis` com 1 a 19 bloqueios e total de dias zero devolve pct 0 (coerente com o caso de 20 ou mais). Bugs abertos: nenhum.

## Revalidação: decisão 18b, head `a01494f0` (delta desde `c5d0bc1a`)

Delta (`forge-check parecer delta`): `apontamento.test.ts`, `qualidade.ts` (só comentário e ordem de import), `api.sistemico-intensivo`, `apontamento-rota`, `o21-real-a1.pg`, `o25-real-a3.pg`, `painel-real-f6` e `qa-f6-painel` (testes). Regra nova: percentual por pessoa no Apontamento a partir de 1 apontamento, `insuficiente` com k, n e pct (aviso de amostra pequena); n 0 sem pct; n 20 `ok`. O comportamento vem de `taxa()` (L2), já aprovado; o delta de código é cosmético.

Carga de 1 minuto conferida: esperei baixar de 10,8 a 4,0 antes de rodar; 2 workers.

| Critério (18b)                                   | Teste                                                                                                                                     | Fronteira protegida            | Resultado |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | --------- |
| Por pessoa n 0 sem pct                           | `core.test` "taxa de 1 a 19 sai com o pct; com n = 0 não há pct"; `qualidade: vazio, zero apontamentos`                                   | vazio                          | passou    |
| Por pessoa n 1 e n 19 insuficiente com k, n, pct | `por pessoa com 1 e com 19 apontamentos` (p1: k1 n1 pct100; p2: k0 n19 pct0)                                                              | mínimo e logo abaixo do limite | passou    |
| Por pessoa n 20 ok                               | mesmo teste (p3 k20 n20 `ok`) e `com 20 ou mais, ok`                                                                                      | limite 20                      | passou    |
| Rota `?pessoa=` com 19 apontamentos              | `apontamento-rota` "?pessoa= com menos de 20 apontamentos": kpis, geral e porPessoa em `insuficiente`, n 19, com `pct`, e passa no schema | 1 a 19, filtro por pessoa      | passou    |

Execução (worktree, head `a01494f0`, `TZ=UTC`, 2 workers):

- `packages/metricas`, `src/businessmap/apontamento`: 1 arquivo, 76 testes, todos passaram.
- `server`, 4 arquivos sem banco tocados (`apontamento-rota`, `api.sistemico-intensivo`, `painel-real-f6`, `qa-f6-painel`): 343 testes, todos passaram. Os dois `.pg` (`o21-real-a1`, `o25-real-a3`) exigem banco: não rodei; ficam para o check-run `bateria` do CI.
- Não rodei pronto nem E2E (fora do brief).

Mutantes (cópia por `git archive` em `mktemp -d`, com `tsconfig.base.json`; controle sem mutação verde, 76 testes, antes e depois; nunca na worktree):

- M1 `taxa` com n 0 passa a emitir `pct: 0`: MORTO (3 falhas: `core.test` taxa n 0, `qualidade vazio`, `todo bloco passa no contrato`).
- M2 `taxa` em 1 a 19 perde o `pct`: MORTO (2 falhas: `por pessoa com 1 e com 19` e `com 20 ou mais, ok; com 1 a 19...`).
- M3 `taxa` com n 20 vira `insuficiente`: MORTO (5 falhas, entre elas as de por pessoa).
- Sobreviventes: nenhum.

Vermelho antes do verde: os testes novos (`por pessoa com 1 e com 19` e o da rota) trocam asserções de "sem pct" para "com pct"; M2 prova que o primeiro cai sem a regra. O teste da rota está provado só por verde (a cópia não tem `node_modules` do server para o mutante passar pela rota); a regra vem de `taxa()`, coberta pelos mutantes. Sem bloqueio.

Bugs abertos: nenhum. Parecer mantido: aprovado.
