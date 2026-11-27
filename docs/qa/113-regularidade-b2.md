---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b2
commit: 563b75c59ad72c63a106354f0ccc361f82c09d1b
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# QA: 113-como-ler-para-leigos, B2 da regularidade (cálculo e capacidade, E18.180)

Escopo: diff 6e85bc67..cf05cad7 (`regularidade.ts`, `capacidade.ts`, `criterios.ts`, `index.ts`), contra as classes `calculo` e `capacidade` do "Critério de parada" de `docs/architecture/113-regularidade-apontamento.md`. Dado sintético, sem pessoa. Fora: rota, contrato, tela, banco (B3, F1).

Teste novo do QA na árvore, sem commit (o assistente commita): `packages/metricas/src/businessmap/apontamento/qa.regularidade-b2.test.ts`. O `commit:` acima é o head revisado; o commit com esse arquivo deve entrar antes do PR.

- ci: não verificado. Sem PR e sem pipeline nesta rodada; nada aqui afirma CI verde (G3 pendente até o PR em rascunho).

## Critério → teste → resultado

| Critério (plano, classe) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| calculo: 31.619 abaixo; 31.620 e 31.740 completo; 31.741 acima (8h47, 8h48, 8h49, 8h49 mais 1 s) | `regularidade.test.ts` (it.each de `classeDoDia`) e `qa.regularidade-b2.calculo` (mês inteiro, 5 dias) | limite de cada classe, 1 s fora | passou |
| calculo: as quatro classes somam os dias da conta | propriedades em `regularidade.test.ts` e `qa.regularidade-b2.calculo` | soma = dias úteis na conta | passou |
| calculo: dia com 1 h de ausência sai inteiro (também com 0 s) | `qa.regularidade-b2.calculo` (ausência) e `regularidade.test.ts` | ausência vence a jornada completa | passou |
| calculo: fim de semana e feriado só na contagem própria; 0 s não conta | `qa.regularidade-b2.calculo` (feriado e sábado) | dia não útil, zero segundo | passou |
| calculo: mês fechado, em andamento, sem dado | `qa.regularidade-b2.calculo` (4 meses) e `(limites de cobertura)`: carga no último dia do mês, coleta no dia 1, coleta no último dia do mês anterior | início e fim da cobertura, 1 dia | passou |
| calculo: 0 dias com pct nulo; 1 a 19 amostra pequena; 20 não | `qa.regularidade-b2.calculo` (0, 1, 19, 20 dias) | 0, 1, 19, 20 | passou |
| capacidade: antes e depois da data da versão (2026-11-25) | `qa.regularidade-b2.capacidade` (dia 24 vale 28.800 s, dia 25 vale 31.680 s) | dia da data | passou |
| capacidade: período que cruza a data | `qa.regularidade-b2.capacidade` (4 dias: 2 x 28.800 + 2 x 31.680) e `regularidade.test.ts` (mensal e por pessoa) | corte dia a dia; intervalo invertido dá 0 | passou |
| capacidade: marca T2.6 oculta na homologação, fora do catálogo de métricas | `regularidade.test.ts` (versões do apontamento) | n/a | passou |
| aba Apontamento sem regressão | `server/tests/apontamento-rota.test.ts` | rota existente | passou, 121 testes |

## Execução

- `cd packages/metricas && npx vitest run --maxWorkers=1 src/businessmap/apontamento`: 3 arquivos, 121 testes, todos passaram.
- `cd server && npx vitest run --maxWorkers=1 tests/apontamento-rota.test.ts`: 121 testes, todos passaram.
- Não rodei o pronto nem a suíte inteira; não rodei e2e (sem tela neste lote).

## Vermelho antes do verde e mutação

O código é todo novo (a base não tem `regularidadeMensal`), então o vermelho vem dos mutantes numa cópia por `git archive` de `cf05cad7` mais o meu arquivo, em pasta de `mktemp -d`; a worktree não foi tocada. Controle da cópia: 119 verdes (121 com os dois testes de limite de cobertura adicionados depois). 17 mutantes, um por linha de guarda do diff (bordas de classe, zero, ausência, fim de semana, cobertura nas duas pontas, mês em andamento, porcentagem nula, período ativo nas duas pontas, soma por dia, amostra pequena, corte da capacidade nos dois lados, jornada por dia, valor da jornada).

- Primeira rodada: 15 de 16 morreram. M6 (`isoDeDia(fim) < e.inicioCarga` para `<=`) sobreviveu: mês cuja última data é o início da carga. Não é equivalente (o mês passaria a `sem-dado` com 1 dia útil real). Escrevi o teste `(limites de cobertura)`.
- Segunda rodada, com o teste: M6 morreu (1 falha) e o M17 (`isoDeDia(ini) > e.ultimaColetaOk` para `>=`) morreu (1 falha). Sobreviventes: nenhum. Os mutantes de borda de 1 s (M1, M2) caíram com 4 falhas cada.

## Observações que não bloqueiam

- A data da capacidade (`vigenteDesde: 2026-11-25`) é provisória, dita no próprio código; o dono confirma a da release (a mudança é uma versão nova no mesmo commit, T2.6). O teste do dia da data guarda a borda se ela mudar.
- Cálculo sem identidade de pessoa na entrada e na saída, só contagens e porcentagens: coberto por `regularidade.test.ts` (chaves da saída).

## Revalidação (delta cf05cad7..e817e60d, voltas 1 e 2)

Junção E18.442 (develop 5a8ff6b2f, head d4cda2c8a): só o conflito de `docs/api/apontamento.md` e `apontamento-amostra-pequena.test.ts` (toContainEqual); `regularidade.ts` e `capacidade.ts` intocados. `packages/metricas` `vitest run --maxWorkers=1 src/businessmap/apontamento`: 124 passaram; `server` `tests/apontamento tests/criterios-codigo.test.ts`: 613 passaram (5 pg pulados, no lote). Sem achado novo.

A 1.ª rodada leu cf05cad7; o head revisado agora é e817e60d. Delta: `core/criterios.ts` (campo `familia`, `JORNADA_APONTAMENTO_SEGUNDOS`), `server/src/modulos/apontamento/criterios-codigo.ts` (novo), `servico.ts`, comentário do contrato, `docs/api/apontamento.md` e testes. O delta não toca `regularidade.ts` nem `capacidade.ts`; as linhas da 1.ª rodada seguem valendo.

| Critério do delta | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| a rota devolve sempre a versão da capacidade (prefixo `calendario-`) e a da regularidade (prefixo `regularidade-`), em ordem de data | `apontamento-rota.test.ts` (ids na ordem; capacidade com data 2026-11-25 e "8 h 48 min") | prefixo da família, ordem | passou |
| sem repetir id (o do banco vale, uma vez só) | `criterios-codigo.test.ts` (dois testes) | id repetido | passou |
| aba atual sem regressão | `apontamento-rota.test.ts` (linha `dicionario-5` intacta, resposta parseada pelo schema) | resposta existente | passou |
| API sobe sem `DSPD_AMBIENTE` e não o lê (T9 da K-593) | `env -u DSPD_AMBIENTE` nos dois arquivos de servidor: app montado e respondendo; grep em `server/src`: a variável só existe em `acelerato/config.ts` e `acelerato/coletor.ts` (coletor), nenhuma no módulo de apontamento nem no app | variável ausente | passou |
| bordas do mês que termina no início da carga e do que começa na última coleta | `qa.regularidade-b2.calculo (limites de cobertura)` (M6 e M17 da 1.ª rodada), reexecutado | início e fim da cobertura, 1 dia | passou |

Execução (2 workers; sem pronto, sem suíte inteira):
- server: `env -u DSPD_AMBIENTE npx vitest run --maxWorkers=2 tests/apontamento-rota.test.ts tests/criterios-codigo.test.ts`: 2 arquivos, 124 testes, passaram.
- packages/metricas: `npx vitest run --maxWorkers=2 src/businessmap/apontamento`: 3 arquivos, 123 testes, passaram.

Mutação do delta (cópia por `git archive e817e60d` em pasta de `mktemp -d`; worktree intacta; controle 124 verdes): 4 mutantes em `criterios-codigo.ts`, todos mortos. M1 (sem deduplicar por id): 1 falha. M2 (sem prefixo da família): 4 falhas. M3 (ordem de data invertida): 2 falhas. M4 (sem as versões do código): 4 falhas. Sobreviventes: nenhum. O vermelho vem dos mutantes (a função é nova).

Observações que não bloqueiam:
- A API devolve a versão da capacidade também na homologação; a ocultação (decisão 42a) depende de o front esconder todo aviso de critério sem `VITE_MARCAS_CRITERIO`. Esse lado é da tela (F1), fora desta revalidação.
- Cosmético em `server/tests/apontamento-rota.test.ts`: `RedeDaAba}` sem espaço antes da chave (sem efeito).
- ci: não verificado. Sem PR e sem pipeline; nada aqui afirma CI verde.

## Revalidação (volta 3, E6.300, K-789): head 563b75c59

Delta e817e60d5..563b75c59 no domínio do QA: o merge da develop (55044044a) não mudou `regularidade.ts`, `capacidade.ts` nem `index.ts` do B2; no teste do QA, `qa.regularidade-b2.test.ts`, só a quebra de linha do prettier (`git diff -w` mostra apenas reformatação de 5 expressões, sem mudar asserção). Vitest com 1 worker de `qa.regularidade-b2` e `regularidade` em `packages/metricas`: 2 arquivos, 47 testes passaram. `commit:` atualizado para 563b75c59. O resto do delta listado pelo forge-check veio da develop (contrato, criterios, servico) e é de outros pedidos. Sem CI verificado nesta rodada.
