---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feat/k413-slugs
commit: 1372a1aa283b26a005e3c8695ef1ac23ab6647db
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: porte do K-413 ao front, remoção de SLUGS.tipos (E2.195)

## Escopo lido
Diff `cd27660d..1372a1aa` (um commit): `e2e/fixtures/constantes.ts`, 0 adições e 1 remoção, a chave `tipos` do objeto `SLUGS`. Porte do K-413 aprovado no back em `07122a10` (parecer `docs/reviews/105-k413-slugs.md`, commit revisado `90531d9b`).

## Verificação
- Mesmo conteúdo do aprovado: as linhas `+`/`-` de `git diff 90531d9b^!` (back) e de `git diff cd27660d 1372a1aa` (front) em `e2e/fixtures/constantes.ts` são idênticas (`diff` sem saída, "MESMO").
- `git grep -n -E "SLUGS\s*(\.|\?\.)\s*tipos|SLUGS\[['\"]tipos" 1372a1aa`: nenhuma ocorrência (rc=1); na base `cd27660d` também não (rc=1).
- `git grep -n -E "\bSLUGS\b" 1372a1aa -- . ':!docs'`: só a declaração em `e2e/fixtures/constantes.ts:94`.
- Nenhum `import * as` nem `require` de `constantes` no repositório (rc=1): não há acesso dinâmico à chave.
- Classe T, sem guarda mudada: não há mutante a declarar.

## Suíte
Sem `pnpm` neste review (restrição do brief) e sem PR aberto: a suíte e o `tsc` do e2e ficam para o CI do PR. Não se afirma CI verde.

## Achados
- A1 (recomendado) e2e/fixtures/constantes.ts:94 · a mensagem do commit diz "remove lista SLUGS sem uso", mas remove só a chave `SLUGS.tipos` (o objeto segue com três chaves); no squash do PR, usar "remove lista SLUGS.tipos sem uso"
- A2 (recomendado) e2e/fixtures/constantes.ts:94 · o corpo do commit cita como origem `07122a10` (commit do parecer no back); a mudança de código aprovada é `90531d9b`; citar os dois no texto do PR
