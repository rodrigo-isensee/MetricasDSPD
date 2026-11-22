---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feat/112-k530-varredura-reconciliacao
commit: d03f9f1706b8b61537028934f6639dd8f1608391
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-530 (varredura semanal de presença e reconciliação de contagem do BusinessMap)

Revalidação do delta b54229f0..0c056d75 (`varredura.ts`, `varredura-businessmap.test.ts`, `data-model.md:78`, runbook). O parecer anterior (reprovado, A1 e A2, sobre b54229f0) está superado: os dois achados estão fechados. Sem PR e sem CI: não afirmo suíte inteira verde; a suíte fica para o CI do PR. `test:pg` não rodado, por ordem do brief. Nada de `.env` lido.

## Critério → teste → resultado (delta)

| Obrigação                                                                         | Teste                                                                                                                         | Fronteira protegida               | Resultado                                                                                                    |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Guarda de massa no limite: 1 de 5 (20 %) marca; 2 de 8 (25 %) segura              | `fronteira da guarda...`                                                                                                      | exatamente no limite e logo acima | passa; mutante `>=` morre (A1 fechado)                                                                       |
| Sob guarda, a reconciliação conta a base inteira e o controle registra a falha    | `guarda de massa: a reconciliação grava a base inteira...`                                                                    | candidatos não saem da contagem   | passa; mutante sem a guarda morre (A2 fechado)                                                               |
| Card sem id: quadro incompleto, nada marcado nem reconciliado                     | `card sem id na lista...`                                                                                                     | entrada malformada                | passa                                                                                                        |
| Autenticação interrompe leituras; falha transitória não                           | `falha de leitura que se repetiria...`                                                                                        | 401 contra 500                    | passa                                                                                                        |
| Quadro vazio (200) que tinha cards na base: `quadro_vazio`, nada marcado, parcial | `quadro que volta vazio...`                                                                                                   | resposta vazia                    | passa; o quadro vizinho de 9 cards tem leitura completa e mesmo assim nada é marcado e só ele é reconciliado |
| Quadro vazio que já era vazio na base não é falha                                 | `quadro vazio que também está vazio na base...`                                                                               | vazio legítimo                    | passa                                                                                                        |
| `data-model.md:78` corrigido                                                      | leitura: diz que `stg_card_presenca` não existe e descreve a versão nova de `stg_card` e `ctl_reconciliacao`, igual ao código | n/a                               | conferido                                                                                                    |
| Runbook: quadro vazio e card movido para quadro fora da configuração              | leitura: o comportamento atual (marca como excluído) está declarado e a decisão vai ao dono, sem alterar código               | n/a                               | conferido; pergunta ao dono abaixo                                                                           |

## Provas executadas

`npx vitest run tests/varredura-businessmap.test.ts --maxWorkers=2`: 20 passed (20).

## Mutantes (um por vez; `varredura.ts` restaurado de cópia, `git diff` vazio ao fim)

| Id  | Mutação                                                               | Resultado                                             |
| --- | --------------------------------------------------------------------- | ----------------------------------------------------- |
| A1  | guarda `>` vira `>=`                                                  | morreu (`fronteira da guarda`)                        |
| A2  | `new Set(guardaDeMassa ? [] : candidatos)` vira `new Set(candidatos)` | morreu (`guarda de massa: a reconciliação...`)        |
| A3  | condição "três estados com zero" vira `false`                         | morreu (`quadro que volta vazio`)                     |
| A4  | tira a condição "tinha cards na base"                                 | morreu (`quadro vazio que também está vazio na base`) |

Os mutantes M1 a M13 do parecer anterior não foram refeitos: o delta não toca essas linhas.

## Pergunta ao dono (R-DECISAO, não bloqueia)

Card movido para um quadro fora de `BUSINESSMAP_QUADROS_IDS` hoje é marcado como excluído. O runbook declara isso; tratar como exclusão ou não é decisão do dono. Idem o quadro inteiro excluído de verdade: o runbook leva o caso ao dono.

## Revalidação 2: delta 0c056d75..d03f9f17 (head d03f9f17)

Delta: volta 2 (`data-model.md`, `businessmap-api-configuracao.md`, runbook, teste do quadro só com arquivados) e volta 3 (só `server/tests/varredura-businessmap.test.ts`). O código de produção (`varredura.ts`) não mudou. Sem PR e sem CI: a suíte inteira fica para o check-run `bateria` do PR; `test:pg` não rodado, por ordem do brief. Nada de `.env` lido. O parecer acima segue válido; nada reabre.

| Obrigação                                                                                                   | Teste ou leitura                                              | Fronteira protegida              | Resultado                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Quadro só com arquivados (nenhum ativo), com cards na base, não é `quadro_vazio`                            | `quadro só com cards arquivados...`                           | vazio só nos três estados juntos | passa; mutante `lidos.active === 0` morre (B8)                                                                                                                                                                                                                                                                                                                                                         |
| Execução anterior sem fechar: fecha como falha, sem DELETE                                                  | `execução anterior que morreu sem fechar...`                  | n/a                              | passa (ver B1)                                                                                                                                                                                                                                                                                                                                                                                         |
| Erro de banco: fecha como `erro-interno`, sem a mensagem, e repassa; falha do fechamento não mascara o erro | `erro de banco no meio...`, `...o fechamento também falha...` | erro sensível não vaza           | passa; mutante sem `.catch` morre (B2)                                                                                                                                                                                                                                                                                                                                                                 |
| Sem paginação = página única; recorte por data; arquivado sem data conta como dentro                        | `resposta sem bloco de paginação...`                          | limite do recorte                | passa; B6 e B7 morrem                                                                                                                                                                                                                                                                                                                                                                                  |
| Elemento que não é objeto (7, null): quadro incompleto, nada marcado                                        | `elemento da lista que não é objeto`                          | entrada malformada               | passa                                                                                                                                                                                                                                                                                                                                                                                                  |
| Erro de programação na leitura não vira falha de quadro                                                     | `erro que não é do BusinessMap...`                            | n/a                              | passa                                                                                                                                                                                                                                                                                                                                                                                                  |
| `rowCount` ausente: marca zero, reconciliação não gravada                                                   | `banco sem contagem de linhas`                                | campo ausente                    | passa; B4 morre                                                                                                                                                                                                                                                                                                                                                                                        |
| `S` ausente usa os esquemas do ambiente                                                                     | `sem esquemas nas dependências`                               | n/a                              | passa; B3 morre                                                                                                                                                                                                                                                                                                                                                                                        |
| `executarVarredura` devolve o resultado                                                                     | `com a trava livre...`                                        | n/a                              | passa                                                                                                                                                                                                                                                                                                                                                                                                  |
| Docs batem com o código                                                                                     | leitura                                                       | n/a                              | `stg_card_presenca` existe em `deploy/sql/0004_bm_staging.sql:187` (append-only, única por `varredura_id` e `id_origem`) e nenhum arquivo de `server/src` a usa: igual a `data-model.md` e `businessmap-api-configuracao.md`. O passo a passo do runbook para `quadro_vazio` bate com o código (`varredura.ts:215-220`, falha `varredura_<quadro>`/`quadro_vazio` em `ctl_coleta_falha`, nada apagado) |

Prova: `npx vitest run tests/varredura-businessmap.test.ts --maxWorkers=2`, numa cópia por `git archive` em `$TMPDIR`: 31 passed (31). Carga abaixo de 4 antes de rodar.

| Id  | Mutação (cópia em `$TMPDIR`; a worktree não foi tocada) | Resultado                                                                                                                            |
| --- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| B1  | `status = 'em_andamento'` vira `'em_andamentoX'`        | sobreviveu: o banco simulado casa por `startsWith('SELECT coleta_id')`; o texto do filtro só se prova em `test:pg`. Recomendado (A1) |
| B2  | tira o `.catch` do fechamento no erro                   | morreu                                                                                                                               |
| B3  | `d.S ?? esquemasDoAmbiente()` vira `d.S!`               | morreu                                                                                                                               |
| B4  | `r.rowCount ?? 0` (marcação) vira `r.rowCount!`         | morreu                                                                                                                               |
| B5  | `(r.rowCount ?? 0) > 0` vira `r.rowCount! > 0`          | sobreviveu, equivalente: `undefined > 0` é `false`, igual a `0 > 0`                                                                  |
| B6  | tira `Number.isNaN(t)                                   |                                                                                                                                      | ` do recorte | morreu |
| B7  | `env.paginas ?? 1` vira `?? 2`                          | morreu                                                                                                                               |
| B8  | `ESTADOS.every(...)` vira `lidos.active === 0`          | morreu                                                                                                                               |

Fragmento de changelog: `changelog.d/feat-112-k530-varredura-reconciliacao.md` (commit 4164ffbd) é o fragmento esperado: uma entrada `### Adicionado` sobre `bm:varredura` e a reconciliação, citando o pedido 112 e o K-530, no mesmo formato dos demais de `changelog.d/`. Pode seguir; o aviso de fora do escopo vem de o brief do autor não o listar.

## Achados

- A1 (recomendado) server/tests/varredura-businessmap.test.ts:1 · B1 sobrevive: o filtro `status = 'em_andamento'` de `fecharInterrompidas` só se prova em `test:pg`; cobrir lá (cartão depois do merge).
