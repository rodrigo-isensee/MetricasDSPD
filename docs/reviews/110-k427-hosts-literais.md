---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: test/110-k427-hosts-literais
commit: d4ef511289a721a96ecfc649eb8cbce103d9a14c
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review: 110-ship-to-production, E2.105 (K-427, literais da R7-5)

Escopo: `git diff` sem commit sobre `d4ef5112`, só `server/tests/apontamento-config.test.ts` (+1/-1). Só testes; nenhuma linha de código de produção nem guarda mudada, sem mutante a declarar.

## Conferência
- **A7 de `docs/reviews/110-apontamento-hosts.md` e A6 de `docs/security/110-apontamento-hosts.md` resolvidos.** O laço de valores inválidos (linha 137) ganha `'::'`, `'a, ,b'` e `'a b.exemplo.com'`, os literais da R7-5 que só as sondas cobriam.
- Cada caso passa pelo mesmo `it` do laço: a mensagem contém `APONTAMENTO_HOSTS`, não contém `SEGREDO-110` e não contém o próprio valor (`not.toContain(valor)`). É teste de comportamento (partida recusada pelo `recusa`), não leitura da fonte.
- Ramo que cada literal exerce, lido em `server/src/plataforma/config.ts:29-35`: `::` falha na `NOME_DNS` (dois-pontos); `a, ,b` vira item vazio depois do aparo e falha no comprimento mínimo da `NOME_DNS`; `a b.exemplo.com` falha pelo espaço interno (o aparo só tira as pontas). Os três caem na `MSG_NOMES`, mensagem fixa.
- Nomes dos casos com o valor no título do `it` seguem o padrão já existente do laço; sem duplicação nem mudança de asserção.
- Tamanho (H1): 0 linhas de código, só teste; dentro do teto.
- Suíte: não rerrodada. Medida do autor: vitest dos `apontamento-*.test.ts`, 491 testes, rc 0. O aceite final fica com o CI do PR verde, e2e incluso.

**Parecer: aprovado** sobre `d4ef5112` com o diff descrito.
