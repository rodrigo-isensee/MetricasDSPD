---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-tipos-nome-real
commit: d845b39f2
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 1
bugs_baixos: 1
data: 2026-11-27
---

# Parecer de QA: tipos com o nome real do BusinessMap (E13.26, decisão 31a, com AP-TIPO)

Head 38568180 (base 2d6a0625; 3 commits do tipo: af419704, 6a81265d, 38568180). Plano nascido da decisão 31a e do complemento do AP-TIPO (pedido 113, linhas de 2026-11-24 19:58 e 20:27).

## Critério → teste → resultado

| Obrigação                                                                    | Teste                                                                                                                | Fronteira protegida                          | Resultado                                                                                       |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Nenhum "Trabalho de produto" no contrato, nas métricas, no servidor          | `tipo-card.test.ts`, `tipos-nome-real.test.ts` (lista, O3, O7) e grep nas fontes                                       | rótulo antigo ausente                        | passa; resta só comentário (servidor, contrato)                                                 |
| Nenhum "Trabalho de produto" no web/                                         | grep em `web/src`                                                                                                    | n/a                                          | FALHA: `tema.ts` `ORDEM_TIPOS` ainda o lista e `graficos.test.tsx` exige (A1)                    |
| Cada card com o nome real do tipo                                            | `tipos-nome-real.test.ts` (O3 = 1 classe por nome real), `normalizador-businessmap.test.ts`, `painel-real-f6.test.ts` | tipo fora de `TIPOS_CARD` entra no contexto  | passa no cálculo e na API; no web só o filtro Tipo mostra o nome real; legendas e abas não (A1) |
| Filtro Tipo aceita o slug das opções e devolve o mesmo que o nome            | `tipos-nome-real.test.ts` ("casa pelo nome real e pelo slug"), `codec.test.ts`, `qa-f6-tipo-produto.test.tsx`        | slug de nome real; slug desconhecido         | passa                                                                                           |
| AP-TIPO e filtro Tipo do Apontamento com o tipo real                         | `apontamento-rota.test.ts` (K-272), só adaptado de "Trabalho de produto" para "Melhoria"                              | n/a                                          | sem teste novo com nome real (A2); o código vem de `dim_card.tipo`, sem mudança                  |
| Story, frente e projeto nunca no mesmo histograma                            | `selecionar`: o filtro de tipo só vale para story (`g !== 'story' \|\| passaTipo`); testes existentes de O3 e O7      | granularidade                                | passa (não houve mudança de granularidade no diff)                                              |
| Marca de critério com a data                                                 | `tipos-nome-real.test.ts` (versão 2026-11-24, na biblioteca, afeta o do Habilitador sem T3), `criterios.marco-zero`  | data da marca                                | passa; `conferencia.ts` registra a marca (teste novo em `conferencia.test.ts`)                  |
| T3 não muda de número                                                        | `tipos-nome-real.test.ts` (fatia Produto)                                                                            | tipo desconhecido cai em Produto             | passa                                                                                           |

## Execução (local, 2 workers, sem o pronto inteiro; suíte inteira e e2e ficam para o CI do PR, sem PR ainda)

- `packages/metricas`: `tipos-nome-real.test.ts` e `criterios.marco-zero.test.ts` → 15 passaram.
- `packages/contratos`: `tipo-card.test.ts` → 5 passaram.
- `server`: `normalizador-businessmap`, `painel-real-f6`, `apontamento-rota`, `conferencia` → 290 passaram.
- `web`: `src/features/filtros` e `complementares/taticas.test.tsx` → 228 passaram.
- Autor: nenhum PQ do autor citado no brief; não afirmo CI verde.

## Mutação (cópia `git archive` em mktemp, fora da worktree)

| Mutante                                              | Resultado                      |
| ---------------------------------------------------- | ------------------------------ |
| `passaTipo` sem o ramo do slug                       | morreu (1 teste cai)           |
| `passaTipo` sem o ramo do nome                       | morreu                         |
| `passaTipo` sempre verdadeiro                        | morreu                         |
| `selecionar` ignora o filtro Tipo                    | morreu                         |
| `idDoTipo` devolve valor fixo para tipo real         | morreu só no web (`codec`); no `packages/contratos` sobrevive, sem teste direto (A3) |
| `idDoTipo` devolve o nome em maiúsculas              | morreu no web                  |

Vermelho antes do verde: não rodei (`forge-testes` é do Forge; o tipo antigo some da base, os testes novos usam nome real que a base não conhece). Sem veredito a colar.

## Achados

- A1 (recomendado) web/src/components/charts/tema.ts:27 · RESOLVIDO em 18b4c463 (era bloqueante, ver Revalidação); `ORDEM_TIPOS` ainda lista "Trabalho de produto" e não os nomes reais: todo nome real recebe a marca de Incidente (WCAG 1.4.1); CartaoO4:36, fluxo.tsx:387 e abas O2/O3/O9/O10 iteram `TIPOS_CARD` e perdem o tipo real (K-630).
- A2 (recomendado) server/tests/apontamento-rota.test.ts:230 · o complemento do AP-TIPO não tem teste com nome real (História, Item de trabalho): os testes só trocaram o rótulo antigo por Melhoria.
- A3 (recomendado) packages/contratos/src/tipo-card.test.ts:1 · `idDoTipo` não tem teste direto no pacote (fixo e nome real); só o `codec` do web o mata.
- A5 (recomendado) packages/metricas/src/businessmap/o14.ts:58 · `porTipo` do O14 sem teste com nome real: o mutante que filtra `tiposPresentes` aos fixos sobrevive (689 testes passam); O8 e O9 só caem pelo mutante de `tiposDoContexto`, via O3 e O7. O comportamento está certo na sonda.
- A6 (recomendado) server/tests/qa.k620.cards.test.ts:66 · as listas do O10 e do O12 não têm teste com tipo de nome real nem com `?tipo=<slug>` dando 200 (só o 400 de `XXX`); na sonda o O10 por slug devolve só o tipo, e o slug sem card dá 200 e lista vazia.
- A4 (recomendado) web/src/components/charts/graficos.test.tsx:164 · o mutante que ignora `presentes` (hash) sobrevive: os 3 nomes reais do teste não colidem no hash; falta um caso com colisão e abas de O2, O9 e O10 com nome real.
- A7 (bloqueante, RESOLVIDO em 0f6ace187) server/tests/coleta-comando-businessmap.test.ts:182 · a chave não tem teste no caminho da coleta das 06:00 (`executarColeta` com `--projetar`, `coleta-comando.ts:138`), o vetor que o contrato §2 aponta: o mutante que repassa `tiposNomeReal: true` sempre sobrevive (41 testes passam) e gravaria nome real com a chave desligada. Falta um teste: `executarColeta` sem a chave grava `Trabalho de produto`, com `tiposNomeReal: true` grava o nome real.
- A8 (recomendado, vira cartão por decisão do time; a condição 1 da emenda do §2 o cobra, ver A19 do review) server/tests/projetor-tipos-nome-real.test.ts:1 · o teste do §5 do contrato (resposta do O14 aceita pelo schema do pacote 0.6.0 publicado) não existe: o pacote 0.6.0 não é dependência do repositório. Fiz só a sonda descartável (abaixo); fica como cartão.

## Revalidação (E13.29): delta 38568180..18b4c463, escopo incremental

Delta: `tema.ts` (ordem e marca), `fluxo.tsx` (O14), `CartaoO2/O3/O4/O9/O10`, `graficos.test.tsx`, `semanal.test.tsx`, e2e `intensivo-filtros.spec.ts`. Sem PR: não afirmo CI verde. O A1 está corrigido; A2 e A3 seguem abertos (recomendados, sem mudança no delta).

| Obrigação do A1                                                  | Prova                                                                                                   | Resultado |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------- |
| `ORDEM_TIPOS` sem "Trabalho de produto"                          | `graficos.test.tsx` (`not.toContain`); grep em `web/src` e `e2e` só acha comentário e `queryBy...toBeNull` | passa     |
| `ordenarTipos`: fixos na ordem, depois nomes reais alfabéticos   | `graficos.test.tsx` "nomes reais do servidor"                                                           | passa     |
| Marca distinta por nome real, sem marca de Incidente             | mesmo teste (5 marcas distintas; difere da marca de Incidente); o índice do nome real começa em 8 e os ciclos 6 e 5 não colidem até 30 | passa     |
| Abas O2, O3, O9, O10 pelos tipos da resposta; O4 e O14 com a ordem nova | `semanal.test.tsx`, `diaria.test.tsx`, `taticas.test.tsx` (sem nome real nas abas, ver A4)         | passa     |
| e2e sem `trabalho-produto`                                       | diff de `intensivo-filtros.spec.ts` (e2e não rodado: sem PR, fica para o CI)                            | confere   |

Execução (vitest, 2 workers): `web` com `src/components/charts`, `features/operacional`, `features/complementares`, `features/filtros` → 46 arquivos, 856 testes passaram.

Mutação (cópia `git archive` do 18b4c463 em mktemp, fora da worktree; `graficos.test.tsx` e `semanal.test.tsx`):

| Mutante                                                        | Resultado                          |
| -------------------------------------------------------------- | ---------------------------------- |
| `ordenarTipos` sem o bloco dos fixos primeiro                  | morreu                             |
| nome real recebe `i = 0` (marca de Incidente)                  | morreu                             |
| "Trabalho de produto" de volta em `ORDEM_TIPOS`                | morreu                             |
| `marcaDoTipo` ignora `presentes` (sempre o hash)               | SOBREVIVEU (A4)                    |
| O3: abas fixas em `[Melhoria]` em vez dos tipos da resposta    | morreu (`diaria.test.tsx`, O3)     |

Vermelho antes do verde: o teste "nomes reais do servidor" chama `ordenarTipos`, que não existe na base; não rodei o `forge-testes` (stack do projeto, não do Forge).

## Revalidação (E18.394): merge 2ef0a78a6 da develop ec5090c50, escopo incremental

Olhei só o merge (`git diff ec5090c50 2ef0a78a6`: o que a branch põe sobre a develop). Sem PR: não afirmo CI verde; suíte inteira e e2e ficam para o CI do PR.

| Obrigação | Prova | Resultado |
| --- | --- | --- |
| Listas O10 e O12 com tipo de nome real (`lista-cards.ts` de enum para string) | sonda descartável (sem commit) sobre `listarCardsO10`: card História aberto sai com `tipo` "História"; `lista-cards.test.ts` passa | passa |
| Filtro `?tipo` pelos slugs | sonda HTTP no mock: `O10/cards?tipo=melhoria` 200 só Melhoria (22); `?tipo=item-de-trabalho` 200 lista vazia; `?tipo=XXX` 400; `?tipo=trabalho-produto` 200 vazio; `listarCardsO10` com `historia` devolve só História | passa |
| O12 ignora `tipo` | `docs/api/metricas.md:40` (filtro não aplicável é aceito e ignorado); a sonda com `?tipo=historia` devolve itens de outros tipos | passa (por contrato) |
| O8, O9, O14 com tipos em número variável | sonda: O8 e O9 listam Melhoria, Defeito em produção, Gestão, História, Item de trabalho; com `historia` só História tem n>0; O14 `porTipo` com 5 tipos entre fixos e reais | passa |
| Nenhum "Trabalho de produto" agrupado; as outras categorias agrupadas | `tipos-nome-real.test.ts`; grep: o rótulo sobra só em comentário e nos testes que o negam | passa |
| Fixtures da develop com o nome real; `criterios-amostra-pequena` até 23/11 | `criterios-amostra-pequena.test.ts` e `qa.k620.cards.test.ts` passam; o período termina em 23/11 e deixa a versão de 24/11 fora | passa |

Execução (vitest, `--maxWorkers=1`, local):
- `packages/metricas`: `tipos-nome-real`, `lista-cards`, `l3b.amostra-pequena`, `e4.natureza`, `criterios.marco-zero` → 52 passaram.
- `packages/contratos`: pacote inteiro → 451 passaram.
- `server`: `qa.k620.cards`, `criterios-amostra-pequena`, `normalizador-businessmap`, `normalizador-o18-qa-113`, `painel-real-f6`, `apontamento-rota`, `conferencia`, `metricas`, `app` → 406 passaram.

Mutação (cópia `git archive` do 2ef0a78a6 fora da worktree, `src/businessmap`, 47 arquivos):

| Mutante | Resultado |
| --- | --- |
| `tiposDoContexto` só com `TIPOS_CARD` | morreu (4 testes de `tipos-nome-real`) |
| `porTipo` do O14 filtrado aos fixos | SOBREVIVEU (A5, recomendado) |

Vermelho antes do verde: sem teste novo neste delta; `forge-testes` não se aplica a este projeto. Sem veredito a colar. As sondas foram apagadas; a worktree só tem o parecer e o review como alterados.

Parecer: continua aprovado; A5 e A6 são recomendados (viram cartão depois do merge); nenhum bug novo.

## Chave BM_TIPOS_NOME_REAL (E18.400), escopo incremental, árvore sem commit (worktree tipos-real sobre 2ef0a78a6)

Sem PR e sem CI: não afirmo suíte inteira verde. Rodei só os arquivos tocados, `--maxWorkers=1`.

| Obrigação | Prova | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Chave ausente, vazia, `desligado`: grava `Trabalho de produto` | `projetor-tipos-nome-real.test.ts` (projeção com `undefined` e `false`) e `config-businessmap.test.ts` (ausente e vazia dão `false`) | padrão desligado | passa |
| `ligado`: grava o nome real; categorias fixas iguais nos dois estados | mesmo arquivo (História com `true`; Bug interno nos dois) | ligar | passa |
| Valor inválido recusa citando só o nome | `BM_TIPOS_NOME_REAL: 'sim'` dá `Configuração inválida (variáveis: BM_TIPOS_NOME_REAL)` | valor fora do enum | passa (partida recusada, alto e claro) |
| Coleta das 06:00 repassa a chave à projeção | nenhum teste | vetor do contrato §2 | FALHA (A7) |
| Desligada: nada de nome real gravado nem servido (O8, O9, O14) e schema 0.6.0 aceita | sonda descartável: 22 cards `Trabalho de produto` pelo cálculo; O8, O9 e O14 (`porTipo`) saem só com o agregado e passam em `SCHEMAS_RESULTADO` e `SCHEMAS_RESULTADO_LEITURA` do pacote 0.6.0 publicado | schema publicado | passa; sem teste commitado (A8) |
| Ligada, 31a | mesma sonda: O8, O9 e O14 com História e sem o agregado; o schema 0.6.0 recusa (esperado, é o motivo da chave) | nome real | passa |
| Listas O10 e O12 | sonda com cards entregues devolveu lista vazia (as listas não incluem entregues): sem prova nova; a fonte é a mesma `dim_card.tipo` | n/a | parcial (lista já sondada na E18.394) |

Execução: `projetor-tipos-nome-real`, `config-businessmap`, `normalizador-businessmap` → 109 passaram. `coleta-comando-businessmap` e `apontamento-comando-coleta` → 41 passaram. A sonda (`zz-sonda-qa.test.ts`, 8 testes) foi apagada.

Mutação (na worktree, com a cópia de volta ao original conferida por `diff`):

| Mutante | Resultado |
| --- | --- |
| `rotuloDaProjecao` com `nomeReal` invertido | morreu (6 testes) |
| projetor com `tiposNomeReal: true` fixo | morreu (1) |
| padrão da config `ligado` | morreu (2) |
| coleta sem repassar a chave | SOBREVIVEU (fail-safe: nunca grava nome real) |
| coleta repassando `true` sempre | SOBREVIVEU (A7) |

Vermelho antes do verde: não rodei `forge-testes` (stack do projeto); os mutantes 1 a 3 mostram os testes novos falhando sem a guarda. A ligação em `entradas/*.ts` (`cfg.BM_TIPOS_NOME_REAL`) não tem teste de unidade; só o tsc a guarda.

Parecer: reprovado só pelo A7 (um teste, em `coleta-comando-businessmap.test.ts`). O resto da chave está correto.

## Revalidação (E18.404): delta 2ef0a78a6..0f6ace187, escopo incremental

Sem PR e sem CI: não afirmo suíte inteira verde (fica para o `bateria` do PR). Local, `--maxWorkers=1`, só os arquivos tocados: `coleta-comando-businessmap`, `projetor-tipos-nome-real`, `config-businessmap`, `normalizador-businessmap` → 4 arquivos, 139 testes passaram.

| Obrigação | Prova | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| A7/A14: coleta das 06:00 repassa a chave à projeção, nos dois estados | `coleta-comando-businessmap.test.ts:208` (sem a chave, `false` e `true`; afirma o valor no INSERT de `dim_card`) | ausente ou falsa grava o agregado; ligada grava o nome real | passa; M1 e M2 morreram |
| A13: id `trabalho-produto` nas opções e no `NOME_POR_ID` com a chave desligada | `projetor-tipos-nome-real.test.ts:71-91` | id do agregado; nome real segue com slug | passa; M3 e M4 morreram |
| Config do coletor e do projetor com a chave | `config-businessmap.test.ts`, `projetor-tipos-nome-real.test.ts` | ausente, vazia, `desligado`, `ligado`, valor inválido | passa; M5 e M6 morreram |
| A16: changelog manda ligar a chave só depois do K-630 e reprojetar | leitura do diff de `changelog.d/feature-113-tipos-nome-real.md` | n/a | confere |
| Emenda do §2 e documento de contrato | leitura do diff (`politica-de-mudanca.md`, `113-tipos-nome-real-contrato.md`) | n/a | confere; a condição 1 da emenda (teste contra o pacote publicado) segue sem teste commitado (A8) |

Mutação (cópia `git archive` do 0f6ace187 em mktemp, fora da worktree; base verde: 3 arquivos, 44 testes):

| Mutante | Resultado |
| --- | --- |
| M1 coleta repassa `true` sempre (era o sobrevivente do A7) | morreu (teste novo da coleta) |
| M2 coleta não repassa a chave | morreu (teste novo da coleta) |
| M3 `NOME_POR_ID` sem o id do agregado | morreu (`?tipo=trabalho-produto`) |
| M4 opção do agregado com o slug `trabalho-de-produto` | morreu |
| M5 config do projetor sem a chave | morreu (2 testes) |
| M6 projetor com `tiposNomeReal` sempre `true` | morreu (2 testes) |

Vermelho antes do verde: os testes novos caem sob M1 a M6 (guarda removida); `forge-testes` é do Forge, não deste projeto.

Sonda com o pacote 0.6.0 publicado (cópia local de `@metricas-dspd/contratos@0.6.0` achada no `node_modules/.pnpm` de outra worktree, copiada para pasta `mktemp -d` minha; `zod` por link; nada no lock nem na worktree):
- `opcoesFiltroFluxoSchema` com `tipos` `[melhoria, trabalho-produto]` (chave desligada): aceita.
- `filtrosFluxoSchema` com `tipo: ['Trabalho de produto']` (o que `?tipo=trabalho-produto` vira): aceita; com `['História']`: recusa (esperado, é o motivo da chave).
- `TIPO_ID['Trabalho de produto']` = `trabalho-produto` no pacote.
- Não refiz O8, O9 e O14 contra `SCHEMAS_RESULTADO_LEITURA` neste delta (não toca o cálculo; vale a sonda do E18.400). O mock com a chave desligada não foi sondado.

Parecer: aprovado. A7 e A13 fechados; A8 segue como cartão (decisão do time); A15 está com o dono. Nenhum bug novo.

## Revalidação (E6.326): delta 0f6ace187..d845b39f2, escopo incremental

Delta: merges da develop e do grupo 0.9.1 e a volta do ciclo de importação (`server/src/plataforma/produto-agregado.ts`); o head 971acb21b só soma a revalidação do review (docs). Sem refazer o aceite. Sem PR: não afirmo CI verde; suíte inteira fica para o `bateria` do PR. Local, `--maxWorkers=1`.

| Obrigação | Prova | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| `metricas.test.ts` e `projetor-tipos-nome-real.test.ts` carregam e passam (sem ciclo de importação) | vitest de 3 arquivos (com `coleta-comando-businessmap.test.ts`): 3 arquivos, 110 testes passaram | carga do módulo | passa |
| Servidor tipa sem o ciclo | `tsc --noEmit` em `server`: sem erro | n/a | passa |
| `openapi:verificar` em dia | "openapi.json em dia" | contrato publicado | passa |
| Chave desligada: filtro Tipo segue dando `trabalho-produto` (A13, S1, S2) | `projetor-tipos-nome-real.test.ts:71-91` (opção `trabalho-produto`, `?tipo=trabalho-produto` casa com o agregado) dentro dos 110 | id do agregado | passa |

Sem teste novo no delta: vermelho antes do verde e mutação não se aplicam; valem os mutantes M1 a M6 do E18.404 (`produto-agregado.ts` só ganhou 4 linhas de importação). Playwright, pg e suíte inteira não rodados, por ordem do brief.

Parecer: aprovado; nenhum bug novo. A8 segue como cartão.

## Bugs

- `docs/qa/bugs/` sem arquivo novo: A1 (alta, corrigida em 18b4c463) e A3 (baixa) ficam descritos aqui, sem arquivo próprio por ordem do brief (sem commit).
