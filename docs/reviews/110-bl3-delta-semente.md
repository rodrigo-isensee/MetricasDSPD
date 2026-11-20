---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl3-mock-semente
commit: ae3d4d1cc28db9dfa136933f90b5c1ca2d679dc1
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Delta do review do lote 3: expectativas do web/ com a semente nova (E2.497)

Objeto: o delta de `forge-check parecer delta docs/reviews/110-bl3-mock-semente.md`, intervalo `029e780f..ae3d4d1c`, sem o que veio da develop. No domínio há 4 arquivos, todos testes, em dois commits: `29548d4f` (prettier em 2 testes do mock) e `ae3d4d1c` (expectativas de 2 testes do web/). Li só com `git show`, sem pnpm, sem rodar teste e sem commit. O parecer anterior (`docs/reviews/110-bl3-mock-semente.md`, aprovado em `029e780f`) continua valendo no resto da branch.

## Parecer
**Aprovado** em `ae3d4d1c`, com a condição de sempre: o merge só entra com o CI do head todo verde (`R-REVIEW`). Hoje o remoto não tem pipeline para `ae3d4d1c`. O único pipeline da branch é o #192129 em `d6b64938`, com falha, e é anterior a este delta.

## O que conferi
- **`29548d4f` só muda formatação.** Em `equipePequena.test.ts` (l.58 e l.92), o `toEqual` com a lista de 7 ids e o `some(...)` com `n >= 20` foram só quebrados em linhas, com os mesmos valores e os mesmos operadores. Em `extensaoTambemFase2.test.ts:195`, o `for` passou o corpo para a linha de baixo, sem chaves e com a mesma expressão. Nenhum token mudou.
- **`ae3d4d1c` não enfraquece nenhuma asserção.** As 5 linhas trocam só valores literais e mantêm a mesma forma: `toHaveTextContent` com o texto exato ou com regex ancorada no rótulo. Nenhuma asserção saiu, nenhum matcher ficou mais frouxo e nenhuma regex ganhou curinga novo.
- **Os números novos fecham com a regra dos 20 e com as outras asserções do mesmo teste.**
  - Incidente 19%: o teste já afirma que não há selo "Acima de 50%" (l.48), o que bate com 19%.
  - Requisição 59%: continua acima de 50%, e o selo continua afirmado (l.53).
  - Dívida técnica com 7 itens: abaixo de 20, então a aba fica "amostra insuficiente" e nenhuma das duas visões é publicada (l.66 a l.69). Com 8 itens era a mesma regra.
  - Visão geral: o resumo nomeia o tipo de maior índice entre os que têm n >= 20. Melhoria tem 60% com 405 demandas, Requisição tem 59%, e o comentário da l.156 registra o desempate. O comentário antigo dizia "54%" e afirmava 62%; agora está coerente.
  - FL2 (64%) e FL3 (insuficiente) não mudaram. Isso bate com o K-298, que mexe na equipe pequena do FL1.
- **Origem na semente.** Os valores exatos só saem de execução. O autor rodou os dois arquivos isolados na E2.495 e concluiu que era defeito real da semente nova (K-298, K-374), não carga. A prova de execução no head fica com o CI do PR, que roda o `web/` com o `@metricas-dspd/mock` do workspace. Não rodei esses testes porque o brief manda trabalhar sem pnpm. O `pronto` da fila817 em `ae3d4d1c` deu rc 1 por `server/tests/job.test.ts` (`descarregarApm`), que fica fora deste diff. Ele não prova que o `web/` passou, porque o `pnpm -r` para na primeira falha.
