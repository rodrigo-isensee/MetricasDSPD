---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k569-reconciliacao-corte
commit: 999b9e7e35bacffa5a323689ab195c7137b4b833
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-569 (reconciliação conta arquivados e descartados desde 01/01/2025)

Diff conferido contra a base 114bf82b: `varredura.ts` (recorte da varredura passa a ser `INICIO_DOS_DADOS`; a base conta com a mesma regra da ferramenta, `baseNoRecorte`, lendo `archived_at` e `discarded_at` do payload), `cortes.ts`/`index.ts` (constante `INICIO_DOS_DADOS = '2025-01-01'`), 3 testes novos em `varredura-businessmap.test.ts`, e duas linhas de documentação. O head 43387aa4 só soma documentação sobre o sha revisado (e011e0e9). Sem gatilho de segurança (nenhuma coluna de pessoa, nenhum papel ou GRANT novo). Classe N, passada única. Decisões 9A e 15a do dono: o K-569 só trata do corte de 01/01/2025 da contagem de arquivados/descartados; nada do diff toca a janela de 12 semanas nem a marca dos painéis.

## Execução

- Carga conferida antes de cada rodada (`uptime`: 3,82 a 3,48 de 1 minuto, abaixo de 4).
- `npx vitest run tests/varredura-businessmap.test.ts --maxWorkers=2` na worktree: 1 arquivo, 34 testes passaram (os 3 novos incluídos).
- Mutantes numa cópia por `git archive` em `mktemp -d`; worktree intocada; só o arquivo do diff mutado.

## Critério → teste → resultado

Sem especificação de UX para o K-569; as obrigações são o enunciado do cartão (decisão 7a: corte de 01/01/2025 nos dois lados) e a regra "BusinessMap: cards arquivados e excluídos permanecem na base" do CLAUDE.md.

| Obrigação                                                                                                                                                                | Teste                                                             | Fronteira protegida                                                                            | Resultado                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Arquivado e descartado de 31/12/2024 23:59:59 fora dos dois lados; os de 01/01/2025 00:00:00 dentro (`cards_no_recorte` 3/3, `arquivados_no_recorte` 1/1, divergência 0) | `arquivado e descartado de 31/12/2024 ficam fora dos dois lados…` | um segundo antes e exatamente no corte (`>=`); descartado não entra em `arquivados_no_recorte` | passou; morre em M1, M2, M3, M4, M5, M6, M8    |
| Base com carga inicial recente (`inicio_carga` 2025-11-02) usa o mesmo corte 01/01/2025; `recorte_desde` do controle = corte                                             | `base com carga inicial recente (2025-11-02) usa o mesmo corte…`  | corte desacoplado da data da carga                                                             | passou; morre em M1, M2, M3, M4, M6, M8        |
| A consulta da base lê `archived_at` e `discarded_at` do payload                                                                                                          | `a base traz as datas do payload… na consulta da contagem`        | colunas lidas do payload da última versão                                                      | passou (asserção sobre o texto do SQL; ver A2) |
| Regressão do K-530 (data ausente ou ilegível conta como dentro; ativo sempre conta)                                                                                      | testes K-530 já existentes                                        | data ausente/ilegível                                                                          | passaram (M5 os derruba)                       |

## Mutação no código alterado

Cópia: `git archive HEAD` em `/tmp/claude-1000/tmp.nYSaXSSTLz` (apagada no fim), `node_modules` por link, vitest com 2 workers.

| Mutante                                                                  | Linha           | Resultado               |
| ------------------------------------------------------------------------ | --------------- | ----------------------- |
| M1 `t >= desde` vira `t > desde` em `dentroDoRecorte` (fronteira pedida) | varredura.ts:77 | morreu (2 testes K-569) |
| M2 `baseNoRecorte` sempre `true`                                         | :147-148        | morreu (2)              |
| M3 `baseNoRecorte` ignora a data do arquivado                            | :148            | morreu (2)              |
| M4 `baseNoRecorte` ignora a data do descartado                           | :148            | morreu (2)              |
| M5 `>=` vira `<`                                                         | :77             | morreu (2 testes K-530) |
| M6 `recorteDesde` volta à data da carga                                  | :190            | morreu (2 testes K-569) |
| M7 `arquivados_no_recorte` sem `c.discarded_at === null`                 | :248            | **sobreviveu** (ver A1) |
| M8 `cards_no_recorte` da base sem o recorte (`doQuadro`)                 | :247            | morreu (2)              |
| controle (sem mutação)                                                   |                 | 34 passaram             |

Os dois mutantes pedidos (fronteira `>=` em `dentroDoRecorte` e a regra de `baseNoRecorte`) morreram. O sobrevivente M7 é equivalente na prática: `coleta.ts:233` grava `arquivado: estado === 'archived'`, então a base nunca tem `arquivado = true` com `discarded_at` preenchido a partir da própria coleta; o `=== null` é guarda defensiva. Não bloqueia; vira A1.

## O `.pg` da varredura

`server/tests/varredura-businessmap.pg.test.ts` não mudou neste diff e só roda na CI. Cobre em parte: executa `varrerPresenca` contra Postgres real (a consulta nova com `payload ->> 'archived_at'` é parseada e executada com o papel `dspd_bm`, e `payload` é `jsonb NOT NULL`), então erro de sintaxe, de coluna ou de permissão aparece lá. Não cobre o corte: os cards semeados não têm `archived_at`/`discarded_at` (esperado `arquivados_no_recorte` 0/0 e `cards_no_recorte` 9/9), logo a leitura real das datas do jsonb pelo SQL só é provada pelo teste unitário, que usa um banco simulado. Não rodei o `.pg` localmente (ordem do brief). A prova do `.pg` é o check-run `bateria` do mesmo sha no CI do PR.

## Achados

- A2 (recomendado) server/tests/varredura-businessmap.pg.test.ts:64 · o `.pg` não semeia `archived_at`/`discarded_at` no payload: a consulta nova da base só é conferida em texto (unitário) e a leitura do jsonb não é provada em banco real. Semear um arquivado e um descartado de 31/12/2024 e 01/01/2025 no `.pg`, em cartão de seguimento.
- A3 (recomendado) server/tests/varredura-businessmap.pg.test.ts:64 · M14 sobrevive: trocar o JOIN por stg_sk (ON s.id_origem = u.id_origem) em cardsDaBase não derruba teste algum; o .pg tem 1 versão por card. Semear 2 versões do mesmo card com datas diferentes, junto de A2.

## Vermelho antes do verde

Não rodei `forge-testes --vermelho` (comando do Forge, brief limita a execução aos arquivos da entrega e proíbe o pronto). Evidência equivalente: os mutantes M1 a M6 e M8 fazem os testes novos caírem com o código da regra revertido, e M6 reproduz o comportamento anterior (recorte pela data da carga) derrubando os 2 testes de cenário.

## Revalidação (head 2d8a461f, commit "base decide pelo estado gravado")

Delta lido no diff `e011e0e9..2d8a461f` (só `varredura.ts` e `varredura-businessmap.test.ts`): `baseNoRecorte` passa a decidir pelo estado gravado (arquivado usa só `archived_at`; senão, com `discarded_at`, usa ele; ativo sempre conta), igual a `lerQuadro`; a guarda `c.discarded_at === null` de `arquivados_no_recorte` sai (agora `filter((c) => c.arquivado)`); a consulta da base passa a ler o `payload` da versão exata (`JOIN` por `stg_sk`); o teste ganha S1 e perde o stub de `inicio_carga` (o código não consulta mais). Nenhum `CA` novo; as obrigações da tabela acima seguem valendo.

- Carga: `uptime` 3,82 e 3,47 antes das duas rodadas de teste (abaixo de 4). A rodada dos 15 mutantes começou depois de esperar a carga baixar, mas lotes de outros portões subiram a carga durante ela (8,4 ao fim; cada mutante leva 1 a 2 s, 2 workers). Registro por honestidade; o veredito é por teste e o controle ficou verde.
- `npx vitest run tests/varredura-businessmap.test.ts --maxWorkers=2` na worktree: 1 arquivo, 35 testes passaram (34 mais S1).
- Sonda S1 (`arquivado com archived_at em 2025 e discarded_at em 2024 conta nos dois lados`): cobre o caso em que a regra anterior (descartado antes de arquivado) divergia da ferramenta; asserção `cards_no_recorte 1/1/0` e `arquivados_no_recorte 1/1/0`. Morre no M9 (ordem antiga restaurada: cai só o S1), que é o vermelho antes do verde dela.
- Mutantes numa cópia `git archive HEAD` em `mktemp -d` (apagada no fim; worktree intocada), só `varredura.ts` mutado, 2 workers:

| Mutante                                                                         | Resultado           |
| ------------------------------------------------------------------------------- | ------------------- |
| M1 `t >= desde` vira `t > desde` (fronteira)                                    | morreu (2)          |
| M2 `baseNoRecorte` sempre `true`                                                | morreu (2)          |
| M3 ignora a data do arquivado                                                   | morreu (2)          |
| M4 ignora a data do descartado                                                  | morreu (2)          |
| M5 `>=` vira `<`                                                                | morreu (3)          |
| M6 `recorteDesde` volta à data da carga                                         | morreu (5)          |
| M7 (novo, substitui o antigo) `arquivados_no_recorte` da base inclui descartado | morreu (1)          |
| M8 `cards_no_recorte` da base sem o recorte                                     | morreu (2)          |
| M9 ordem antiga: descartado antes de arquivado                                  | morreu (1, o S1)    |
| M10 arquivado usa `discarded_at`                                                | morreu (3)          |
| M11 descartado usa `archived_at`                                                | morreu (2)          |
| M12 `arquivados_no_recorte` da base inverte (`!c.arquivado`)                    | morreu (5)          |
| M13 ativo da base deixa de contar                                               | morreu (5)          |
| M14 SQL: `ON s.stg_sk = u.stg_sk` vira `ON s.id_origem = u.id_origem`           | **sobreviveu** (A3) |
| M15 SQL: `archived_at` lê `discarded_at` do payload                             | morreu (1)          |
| controle                                                                        | 35 passaram         |

14 de 15 morreram. O M7 antigo (guarda `=== null`) não existe mais: a guarda saiu e o M7 novo, que reintroduz descartado na contagem de arquivados, morre. O M14 não é equivalente: o `JOIN` pela versão é a correção da leitura do `payload` da última versão, e só banco real a prova; o unitário não executa o SQL e o `.pg` semeia uma versão por card, então a troca passa. Não bloqueia (com uma versão por card o resultado não muda; o risco é com várias versões, o caso real da base incremental); vira A3. `forge-testes --vermelho` não rodado (o brief limita aos arquivos da entrega).

## Resultado

Aprovado no head fe6d48b9 (revalidação pela ADR 0037, abaixo): nenhum bug; A1 resolvido; 2 achados recomendados abertos, A2 e A3 (cartões depois do merge). A suíte inteira e o `.pg` ficam no CI do PR (`bateria` do mesmo sha).

## Revalidação (head fe6d48b9, commit "constante única do início dos dados na biblioteca, fronteira às 03:00 UTC", ADR 0037)

Delta lido em `2d8a461f..fe6d48b9` (6 arquivos): `INICIO_DOS_DADOS` sai de `referencia/cortes.ts` e passa a `{ ano: 2025, mes: 1, dia: 1 }` em `packages/metricas/src/core/criterios.ts`, com `instanteInicioDosDados(cal = CALENDARIO_PADRAO)` derivando o instante do dia civil (03:00Z em Brasília). `varredura.ts` usa essa função: `desde = instanteInicioDosDados()` e `recorte_desde = new Date(desde).toISOString()` (`2025-01-01T03:00:00.000Z`). A fronteira dos dois lados passa de 00:00Z para 03:00Z; os testes K-569 mudam as bordas para 02:59:59Z (fora) e 03:00:00Z (dentro), e um teste novo da biblioteca (`criterios.inicio-dos-dados.test.ts`, 3 testes) cobre o dia civil, a borda e o fuso do calendário. Sem `CA` novo; a obrigação da tabela (corte de 01/01/2025 nos dois lados, fronteira `>=`) segue, agora no instante de Brasília. Nenhum resquício da constante antiga em `server/src` (a busca por `'2025-01-01'` só acha o feriado em `calendario.ts` e dados de teste alheios).

- Carga: `uptime` 3,69 e 4,12 antes das rodadas diretas (a de 4,12 foi na worktree, 1 a 2 s por arquivo, 2 workers); a rodada dos mutantes começou com 4,61 (lotes de outros portões) e terminou em 3,76. Registro por honestidade: cada mutante leva 1 a 3 s com 2 workers; o veredito é por teste e o controle ficou verde. Sem `.pg`, sem pronto, sem suíte inteira.
- Worktree: `npx vitest run tests/varredura-businessmap.test.ts --maxWorkers=2` (em `server`): 35 passaram. `npx vitest run src/core/criterios.inicio-dos-dados.test.ts --maxWorkers=2` (em `packages/metricas`): 3 passaram.
- Mutantes numa cópia do `HEAD` por `archive` em `mktemp -d` (`node_modules` por link; cópia apagada no fim; worktree intocada), 2 workers. `varredura` = os 35 testes do servidor; `biblioteca` = os 3 testes novos.

| Mutante                                                                  | varredura   | biblioteca | Veredito                  |
| ------------------------------------------------------------------------ | ----------- | ---------- | ------------------------- |
| L1 meia-noite UTC no lugar de 03:00 (`dia * 86400000`, sem `instanteDe`) | 2 falharam  | 2 falharam | morreu                    |
| L2 dia errado (+1)                                                       | 2 falharam  | 3 falharam | morreu                    |
| L3 dia errado (-1)                                                       | 2 falharam  | 3 falharam | morreu                    |
| L4 mês errado (+1)                                                       | 2 falharam  | 3 falharam | morreu                    |
| L5 ano errado (2024)                                                     | 2 falharam  | 3 falharam | morreu                    |
| L6 literal `Date.parse('2025-01-01T03:00:00Z')`, ignora o calendário     | 35 passaram | 1 falhou   | morreu (só na biblioteca) |
| L7 minutos 0 vira 1 (03:01)                                              | 2 falharam  | 3 falharam | morreu                    |
| L8 calendário padrão com `offsetMinutos: 0`                              | 2 falharam  | 1 falhou   | morreu                    |
| V1 varredura usa `Date.parse('2025-01-01T00:00:00Z')`                    | 2 falharam  | 3 passaram | morreu (varredura)        |
| V2 `desde` 1 s antes da fronteira                                        | 2 falharam  | n/a        | morreu                    |
| V3 `desde` 1 s depois da fronteira                                       | 2 falharam  | n/a        | morreu                    |
| V4 `recorte_desde` volta à data civil `'2025-01-01'`                     | 1 falhou    | n/a        | morreu                    |
| V5 `t >= desde` vira `t > desde` (varredura.ts:77)                       | 2 falharam  | n/a        | morreu                    |
| controle (sem mutação)                                                   | 35 passaram | 3 passaram |                           |

13 de 13 morreram, nenhum sobrevivente. O L6 só cai no teste da biblioteca (o do fuso do calendário): é a prova de que o instante é derivado e não literal. Os dois mutantes pedidos (meia-noite UTC no lugar de 03:00; dia errado) e as bordas (02:59:59Z fora, 03:00:00Z dentro; `>=`) estão cobertos. `forge-testes --vermelho` não rodado (o brief limita aos arquivos da entrega); o vermelho está nos mutantes L1, V1 e V4, que reproduzem a fronteira e a representação anteriores e derrubam os testes alterados.

Resultado da revalidação: aprovado no head fe6d48b9. Nenhum bug; A2 e A3 seguem abertos como recomendados (o `.pg` não foi tocado neste delta). A suíte inteira e o `.pg` ficam no CI do PR (`bateria` do mesmo sha).

## Revalidação (head 999b9e7e, commit "constante como data, recorte_desde como data e casos do oráculo da ADR 0037", volta 3)

Delta lido em `fe6d48b9..999b9e7e` (código e teste; o resto é documentação): `INICIO_DOS_DADOS` volta a ser a data civil `'2025-01-01'` e `instanteInicioDosDados(cal)` passa a derivar por `instanteDeIso(INICIO_DOS_DADOS, cal)` (03:00Z em Brasília, sem segundo literal); `recorte_desde` do controle da coleta passa a ser a data `INICIO_DOS_DADOS` (e não mais o instante ISO); a varredura segue cortando por `desde = instanteInicioDosDados()`. Dois testes de oráculo novos em `varredura-businessmap.test.ts`: a leitura da API não leva parâmetro de data, e arquivado às 01:00Z de 01/01/2025 (22:00 de 31/12 em Brasília) fica fora do recorte e não vira excluído (`cards_no_recorte 1/1/0`, `arquivados_no_recorte 0/0/0`). Sem `CA` novo; as obrigações da tabela (corte de 01/01/2025 nos dois lados, fronteira `>=`, instante de Brasília) seguem valendo.

- Carga: `uptime` 3,87 antes das rodadas diretas (esperei baixar de 6,7); durante os mutantes ficou entre 3,98 e 4,93 (lotes de outros portões). Registro por honestidade; 2 workers, 1 a 4 s por mutante; o veredito é por teste e o controle ficou verde.
- Worktree: `npx vitest run tests/varredura-businessmap.test.ts --maxWorkers=2` (em `server`): 37 passaram. `npx vitest run src/core/criterios.inicio-dos-dados.test.ts --maxWorkers=2` (em `packages/metricas`): 3 passaram. Sem `.pg`, sem pronto, sem suíte inteira.
- Mutantes numa cópia do `HEAD` por `git archive` em `mktemp -d` (`node_modules` por link; cópia apagada no fim; worktree intocada), 2 workers. `varredura` = os 37 testes do servidor; `biblioteca` = os 3 da biblioteca.

| Mutante                                                                   | varredura   | biblioteca | Veredito                  |
| ------------------------------------------------------------------------- | ----------- | ---------- | ------------------------- |
| L1 meia-noite UTC no lugar de 03:00 (`Date.parse(INICIO + 'T00:00:00Z')`) | 37 passaram | 2 falharam | morreu (biblioteca)       |
| L2 dia errado (2025-01-02)                                                | 37 passaram | 3 falharam | morreu (biblioteca)       |
| L3 dia errado (2024-12-31)                                                | 37 passaram | 3 falharam | morreu (biblioteca)       |
| L4 ano errado (2024-01-01)                                                | 37 passaram | 3 falharam | morreu (biblioteca)       |
| L5 literal `Date.parse('2025-01-01T03:00:00Z')`, ignora o calendário      | 37 passaram | 1 falhou   | morreu (biblioteca, fuso) |
| L6 minuto +1 (03:01)                                                      | 37 passaram | 3 falharam | morreu (biblioteca)       |
| V1 varredura corta por meia-noite UTC                                     | 3 falharam  | 3 passaram | morreu (varredura)        |
| V2 `desde` 1 s antes da fronteira                                         | 2 falharam  | 3 passaram | morreu (varredura)        |
| V3 `desde` 1 s depois da fronteira                                        | 2 falharam  | 3 passaram | morreu (varredura)        |
| R1 `recorte_desde` volta ao instante ISO                                  | 1 falhou    | 3 passaram | morreu (varredura)        |
| R2 `recorte_desde` outro dia (2025-01-02)                                 | 1 falhou    | 3 passaram | morreu (varredura)        |
| R3 `recorte_desde` pela data da carga                                     | 1 falhou    | 3 passaram | morreu (varredura)        |
| R4 `recorte_desde` vazio                                                  | 1 falhou    | 3 passaram | morreu (varredura)        |
| V5 `t >= desde` vira `t > desde` (varredura.ts:77)                        | 2 falharam  | 3 passaram | morreu (varredura)        |
| controle (sem mutação)                                                    | 37 passaram | 3 passaram |                           |

14 de 14 morreram, nenhum sobrevivente. Os mutantes da função derivada (meia-noite UTC, dia errado) caem só na biblioteca, porque o teste da varredura calcula o esperado pela própria função; a camada certa os pega, e V1 prova que a varredura não pode trocar a função por outra fronteira. Os mutantes de `recorte_desde` (R1 a R4) caem no teste de cenário com recorte, que agora afirma a data `INICIO_DOS_DADOS`. `forge-testes --vermelho` não rodado (o brief limita aos arquivos da entrega); o vermelho está em L1, V1 e R1, que reproduzem a fronteira e a representação anteriores e derrubam os testes. A2 e A3 seguem abertos como recomendados (o `.pg` não foi tocado).

Resultado da revalidação: aprovado no head 999b9e7e. Nenhum bug; A2 e A3 recomendados abertos (cartões depois do merge). A suíte inteira e o `.pg` ficam no CI do PR (`bateria` do mesmo sha).
