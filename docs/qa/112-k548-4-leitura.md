---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k548-4-leitura
commit: 08b539b526dc9156e5c2d60cedfa3a2341c8f822
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K548-4 (`paraLeitura` e formas de leitura, S1 do K-548)

Classe N, gatilho de segurança (R1 a R6, AB1 a AB7). Diff conferido contra a base df769618: `packages/contratos/src/leitura.ts` (novo), `validacao.ts` (12 exports de leitura), `leitura.test.ts`, `server/tests/leitura-contratos.test.ts`, changelog. Roteiro: `docs/qa/112-k548-7-roteiro.md` (branch `test/112-k548-7-qa`), CT-20 a CT-33 e MU-10 a MU-16. Carga de 1 minuto conferida antes de cada rodada (abaixo de 4 nas rodadas de teste; nos mutantes oscilou entre 3,9 e 4,8, ver Execução). Não declara "seguro" (`R-SEGURANCA`).

## Critério → teste → resultado

| Critério                                                      | Teste                                                                                                                                                                                        | Fronteira protegida                                            | Resultado                                                                                                     |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| CT-20 leitura tolerante, todos os ids                         | `leitura-contratos.test.ts` `it.each(METRICA_IDS)` (83 testes no arquivo); `leitura.test.ts` `it.each(TODAS)` (O2 paginado, semDadoReal, filtros, referência, critério, coleta, apontamento) | todos os ids de `SCHEMAS_RESULTADO` e cada resposta fechada    | passou                                                                                                        |
| CT-21 chave em todo nível (R2, AB2)                           | gerador `caminhosDeObjeto`/`comExtra` (um caminho por forma, em todo objeto do corpo real) e `par()` nó a nó; caso sintético com raiz, item de array, nullable, ramo de union, optional      | raiz, array, union, optional, nullable                         | passou                                                                                                        |
| CT-22 JSON Schema das duas formas                             | sem teste                                                                                                                                                                                    | depende da marca `x-fechado` (K548-1), que não está nesta base | n/a, fica para o K548-5/cruzamento (A1)                                                                       |
| CT-23 nó desconhecido (D3)                                    | `nó de tipo desconhecido lança erro` (lazy, record, tuple, pipe)                                                                                                                             | tipo de nó desconhecido                                        | passou                                                                                                        |
| CT-24 e CT-25 e CT-26 refinamentos preservados (R1, AB3, AB4) | `R1: ... os checks ... são os mesmos em todo nó` (todos os schemas) e `R1: refinamento de pessoa continua recusando` (min, regex, refine) e `AB3` (contagem de `checks` do apontamento)      | refine/superRefine/regex/min/max no nó raiz e aninhado         | passou; prova por contagem de checks e caso sintético, não por rejeição do corpo real de PV1/apontamento (A2) |
| CT-27 servidor segue estrito (R3, AB5)                        | `ROTAS` (6 rotas): 200 sem chave, 500 `INTERNAL_ERROR` com chave na raiz e em todo nível; `/criterios` strip                                                                                 | rotas de saída                                                 | passou; ver A3 (métricas só exercita o ramo `semDadoReal`)                                                    |
| CT-28 servidor não importa a leitura (R3)                     | `nenhum arquivo de server/src cita paraLeitura...`                                                                                                                                           | proibição de import; lê todos os `.ts` de `server/src`         | passou; guarda de suíte vazia ausente (A4)                                                                    |
| CT-29 leitura nunca aberta (R4)                               | `R2 e R4: ... todo objeto vira strip (sem catchall)`; `objeto aberto ... lança erro`                                                                                                         | catchall diferente de `never`                                  | passou                                                                                                        |
| CT-30 `estado` reservado (R6, AB6)                            | `R6` nas duas formas; `AB6` (estrita recusa `estado` mais chaves de resultado); `R6` do gerador                                                                                              | discriminante de `semDadoReal`                                 | passou                                                                                                        |
| CT-31 chave de protótipo (AB7)                                | `AB7: __proto__ e constructor`                                                                                                                                                               | `Object.prototype` intacto                                     | passou                                                                                                        |
| CT-32 AB1 no pacote                                           | coberto pelo CT-21 (chave extra na raiz de cada métrica)                                                                                                                                     | raiz                                                           | passou                                                                                                        |
| CT-33 `openapi:verificar` e `docs:check`                      | `forge-check docs` (relatório); `openapi:verificar` não rodado (fora da ordem: só arquivos da entrega)                                                                                       | n/a                                                            | `forge-check docs` ver relatório; `openapi:verificar` cabe ao CI (`bateria`)                                  |

## Resultado dos testes (head db9033c2)

- `packages/contratos`, vitest `--maxWorkers=2`: 14 arquivos, 414 testes, todos verdes.
- `server/tests/leitura-contratos.test.ts`, `--maxWorkers=2`: 83 testes, todos verdes.
- Vermelho antes do verde: os dois arquivos de teste são novos e `leitura.ts` e os exports `*_LEITURA` não existem na base df769618; contra a base, `leitura.test.ts` falha na carga (import de `./leitura`) e o teste do servidor falha na carga (import de `SCHEMAS_RESULTADO_LEITURA`). Provado por inspeção do diff (arquivos `A` no diff contra a base), não rerrodado em cópia.
- A suíte inteira e o `openapi:verificar` são do CI: citar o check-run `bateria` do mesmo sha quando existir.

## Mutantes (cópia por `git archive` em `mktemp -d`; worktree intocada)

Script `qa-548-4-mut.sh` no scratchpad. Todos morreram (rc=1 com teste do roteiro caindo):

| ID     | Mutante                                                                    | Morreu por                                               |
| ------ | -------------------------------------------------------------------------- | -------------------------------------------------------- |
| MU-10  | `paraLeitura` = identidade                                                 | 33 testes (R2 e R4 em todos os ids)                      |
| MU-11  | só a raiz trocada, filhos mantidos                                         | R2/R4 apontamento, O19                                   |
| MU-12  | `server/src/modulos/metricas/rotas.ts` importa `SCHEMAS_RESULTADO_LEITURA` | só o teste de import (R3); o teste de rota NÃO caiu (A3) |
| MU-13  | `z.object(forma)` no lugar do clone (perde checks)                         | `R1: refinamento`, `AB3`                                 |
| MU-14  | nó desconhecido devolvido sem erro                                         | `nó de tipo desconhecido lança erro`                     |
| MU-15  | `union` fora do percurso                                                   | erro de carga (morte por carga: não distingue)           |
| MU-15b | `union` percorrida sem derivar as opções                                   | `chave extra ... no ramo de union`, R2/R4 apontamento    |
| MU-16  | `catchall: z.unknown()` (aberto)                                           | R2/R4 em muitos ids                                      |
| MU-17  | trava de catchall removida                                                 | `objeto aberto ... lança erro`                           |
| MU-18  | `element` do array sem derivar                                             | R2/R4 T10, T11 e outros                                  |
| MU-19  | `innerType` sem derivar                                                    | R2/R4 O22, O25 e outros                                  |

## Achados

- A1 (recomendado) packages/contratos/src/validacao.ts:126 · CT-22 (JSON Schema das duas formas iguais, sem `x-fechado`) não tem teste porque a marca do K548-1 não está nesta base; criar o teste quando K548-1 entrar, no K548-5, antes de a S1 valer como prova de versão.
- A2 (recomendado) packages/contratos/src/leitura.test.ts:150 · R1 da PV1 (A10, fronteiras 1 e 2) e do apontamento real só se prova por contagem de `checks` ou schema sintético; somar caso com corpo real recusado pela leitura (1 e 2 recusados, 0 e 3 aceitos).
- A3 (recomendado) server/tests/leitura-contratos.test.ts:97 · a rota `/metricas/O1` devolve `semDadoReal`, então não exercita `SCHEMAS_RESULTADO[id]`; o MU-12 (rotas.ts passando à forma de leitura) só cai no teste de import, não no 500 por chave extra. Servir uma métrica com resultado real na rota (ou uma por ramo) para o R3 não depender só do texto.
- A4 (recomendado) server/tests/leitura-contratos.test.ts:143 · o teste de import não afirma um mínimo de arquivos lidos; pasta `src` renomeada passaria em silêncio. Acrescentar `expect(arquivos(...).length).toBeGreaterThan(<N-margem>)`.

## Observações

Nenhum achado bloqueante. Observação sem achado: `validacao.ts` agora executa `paraLeitura` de todos os schemas na carga do módulo, inclusive no servidor (que o importa em `rotas.ts`); um tipo de nó novo num schema derrubaria a carga do servidor, não só a do front. É falha fechada e é pega pelo `leitura.test.ts` no CI, mas vale o arquiteto confirmar que é o desejado (R3 fala de uso, não de carga).

## Execução

Só leitura da branch; nenhum commit, push nem `git stash`. Carga: testes rodaram com load 3,9 e 3,7 (abaixo de 4); a rodada de mutantes começou com 3,3 a 4,8 (picos acima de 4 por outros portões), com 2 workers e um mutante por vez. `node_modules` já existia na worktree; nenhum link criado, nada a apagar. Cópias dos mutantes apagadas.

## Revalidação (head 08b539b5, delta sobre db9033c2)

Delta lido por `git diff db9033c28 HEAD`: `leitura.ts` (`any` e `unknown` saem de `FOLHAS`: campo aberto agora lança erro), `leitura.test.ts` (+153 linhas: raízes em união no R6, corpos reais, caso de `any`/`unknown`), `apontamento-rota.test.ts` (A1 da segurança: rota do apontamento com chave a mais na raiz e em todo objeto), `leitura-contratos.test.ts` (só o título de um teste). Nada de produção além das duas linhas de `FOLHAS`; escopo e lista de CA-n inalterados.

Testes (2 workers, carga de 1 minuto conferida antes de cada rodada: 3,94 a 3,95):

- `packages/contratos` `src/leitura.test.ts`: 171 testes, todos verdes.
- `server` `tests/apontamento-rota.test.ts` e `tests/leitura-contratos.test.ts`: 203 testes (2 arquivos), todos verdes.

Mutantes (cópia por `git archive` do head 08b539b5 em `mktemp -d`, script `qa-548-4b-mut.sh` no scratchpad; todos morreram, rc=1):

| ID   | Mutante                                                                                      | Morreu por                                                                                           |
| ---- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| MU-A | `any` e `unknown` de volta em `FOLHAS` (a mudança deste delta)                               | `nó de tipo desconhecido lança erro (... z.unknown, z.any: campo aberto não é folha)` (1 teste)      |
| MU-B | `paraLeitura` devolve o schema (identidade)                                                  | 34 testes (R2 e R4 em todos os ids)                                                                  |
| MU-C | `catchall: z.unknown()` no lugar de `undefined` (forma aberta)                               | R2 e R4 em vários ids                                                                                |
| MU-D | `rotas.ts` do apontamento serializa `respostaApontamentoLeitura` (importada de `/validacao`) | só os 2 testes novos `K548-4 A1: a rota serializa a forma estrita` (raiz e todos); 118 seguem verdes |

Nota do MU-D: a primeira tentativa importava a forma de leitura de `@metricas-dspd/contratos` (raiz), que não a exporta (só `./validacao`); deu 116 falhas por `undefined`, morte por carga que não prova nada, e foi descartada. A tentativa válida é a da tabela, em que o único par de testes que cai é o novo: o R3 da rota do apontamento agora tem prova de rota, não só de import.

Achados da rodada anterior: A3 (rota exercitando a forma estrita) fechado para o apontamento pelo A1 da segurança; para `/metricas/:id` segue como recomendado. A1, A2 e A4 seguem recomendados e abertos (cartões depois do merge). Sem achado novo. Parecer mantido: aprovado, nenhum bloqueante.

Execução desta rodada: só leitura da branch, nenhum commit, push nem `git stash`. Os testes diretos rodaram com carga abaixo de 4; a rodada de mutantes começou com carga de 4,3 a 5,3 em três mutantes (outros portões em paralelo), um mutante por vez, 2 workers. `node_modules` já existia; nenhum link criado. Cópias apagadas.
