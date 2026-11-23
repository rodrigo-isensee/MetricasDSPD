---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-if-d5-responsavel
commit: 72a97472b755000a5ae612929215a66a6cfa307d
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: correção do IF-D5, pergunta do O26 sem falar de pessoa (E1.526)

Intervalo `3e31eed...72a97472` do repositório do front (1 commit, `72a9747` `fix(catalogo): pergunta do O26 sem falar de pessoa (IF-D5)`, 1 arquivo, +1 −1). A base `3e31eed` é a ponta de `gitlab-front/develop`; o `Revisar-sha:` do brief (`fec623bb`) é do back e não se aplica, como a delegação manda.

## O que mudou

`web/src/content/catalogo-metricas.ts:501`, só a pergunta do O26:

- antes: "Quantas trocas de responsável uma demanda sofre até ser entregue?"
- depois: "Quantas vezes a demanda troca de mãos até ser entregue?"

Nada mais muda: `git diff --stat 3e31eed 72a97472` lista só esse arquivo e essa linha; código, rótulo ("Passagens de mão"), painel, fonte (BusinessMap), granularidade (demanda) e meta ("Sem meta numérica") seguem iguais.

## Sentido da métrica

A definição do O26 (`web/src/features/complementares/notas.ts:276`) conta trocas de responsável por card entregue, sem dizer quem; o comentário do gráfico (`operacionais.tsx:851`) diz "conta trocas, nunca quem". "Quantas vezes a demanda troca de mãos" mede a mesma coisa (número de passagens por demanda entregue) e casa com o nome "Passagens de mão". O sentido se mantém e o texto continua sem pessoa, ranking ou comparação entre times.

## A guarda não afrouxou

`verificarSemPessoa` e `PROIBIDO_PESSOA` (`e2e/tests/intensivo-filtros.spec.ts:44-49` e `:304-312`) não estão no diff: `/\brespons[aá]ve(l|is)\b/i` segue na lista e o IF-D5 (`:743`) segue verificando `/metricas?equipe=fluig&tipo=xyz`. A correção tira o texto que disparava a guarda em vez de mexer nela. Nenhum teste procura a frase antiga (`git grep` sem acerto).

## Ferramentas e suíte

O front não tem CI com jobs; a suíte inteira não foi rodada (carga). Rodei com a carga de 1 minuto abaixo de 4: os dois arquivos vitest que leem o catálogo, na worktree, com 2 workers; e o IF-D5 com 1 worker, no chromium, numa cópia por `git archive` em pasta de `mktemp -d`, apagada no fim.

## Sondas

- S1 · vitest `src/features/catalogo/catalogo.test.tsx` e `src/content/termos.test.ts` no head `72a97472` · espera: verde · obtido: 2 arquivos, 23 testes, todos passaram
- S2 · e2e IF-D5 (`intensivo-filtros.spec.ts:743`, chromium, 1 worker) no head `72a97472` · espera: verde · obtido: 1 passed
- S3 · mutante: a linha 501 de volta ao texto antigo, mesmo IF-D5 · espera: falha · obtido: 1 failed em `/metricas?equipe=fluig&tipo=xyz` com o achado `\brespons[aá]ve(l|is)\b`

## Achados

Nenhum.

## Parecer

Aprovado. Faz o que o IF-D5 pede, nada além; o sentido da métrica se mantém e a guarda segue igual.
