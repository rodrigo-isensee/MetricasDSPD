---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: chore/118-deps-fastify-swagger
commit: d16fd8a953036b3a4773bf1ac68fa80bb2aed5c8
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 118-varredura-de-sentido, E6.515 (@fastify/swagger 9.9.3 para 9.9.5)

Objeto: o commit `d16fd8a95` da branch `chore/118-deps-fastify-swagger`, na worktree `/home/rodrigoisensee/MetricasDSPD-wt/deps-swagger`. A branch sai da `develop` atual (`3edf930f6`, conferida por `git fetch` nesta rodada). O diff tem 3 arquivos: `server/package.json` (1 linha), `pnpm-lock.yaml` (+8/-8) e o parecer de segurança copiado.

## Parecer
**Aprovado.** A subida é só a que o parecer de segurança `docs/security/118-pr558-dependabot.md` recomenda para o back. Esse parecer está aprovado, foi feito por `forge:security-engineer` e diz que não precisa de parecer novo "se a subida for só essa". Cito o parecer e não refaço a análise.

O lockfile mostra só isto:
- o especificador e a versão de `@fastify/swagger` mudam;
- a `integrity` nova;
- o sufixo de peer em `fastify-type-provider-zod@7.0.0`.

As dependências do pacote (`fastify-plugin` e `json-schema-resolver`) ficam iguais, e não entra nenhuma transitiva nova. A versão instalada na worktree é `9.9.5`. O commit segue Conventional Commits (`chore(deps)`) e o formato de MR de dependência de `docs/engineering/praticas.md:129`, um pacote por vez. O texto do squash deve levar o cartão no corpo, quando ele existir (`praticas.md:131`).

## Verificação
Rodei só teste leve, pela ordem do dono de 27/11 15:35:
- `tsc --noEmit` em `server/`: rc=0.
- `pnpm run openapi:verificar`: `openapi.json em dia`, rc=0. O documento gerado não muda.
- `vitest run tests/app.test.ts`: `Tests 19 passed (19)`, rc=0.
- `eslint` e `prettier`: não se aplicam, porque o diff não tem código.
- ci: pendente. O pipeline do MR no GitDev ainda não roda. O merge de dependência pede a suíte local verde anexada ao MR (`praticas.md:129-130`, P-110-18), e isso é do autor.
