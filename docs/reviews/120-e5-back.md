---
tipo: review
contrato: 1
pedido: 120-zerar-backlog
branch: fix/120-e5-previsao
commit: a872022c1a5d51451c3a58de8e2434172d1db592
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-27
---

# Review do E5 back: previsão do portfólio na Visão geral (E1.18)

Objeto: `a872022c1~1..a872022c1` na branch `fix/120-e5-previsao` (5 arquivos, +91/-25). Desenho: `docs/architecture/118-e5-previsao.md`, alternativa A.

## Parecer

**Reprovado.** O código segue o desenho e está correto. Mas o contrato mudou e os três artefatos gerados a partir dele não foram regenerados. As ferramentas do projeto acusam isso, então o `pnpm run pronto` do autor não pode ter saído verde neste SHA.

### O que foi conferido (leitura)

- **Aderência ao desenho (4.1 e 4.2):** `valor` é `portfolio.previsao.valor.periodos.p85` com a previsão `ok`. Com 0 restantes, `valor` é 0. Com restantes e sem previsão `ok`, `valor` é nulo e `amostra` vem com mínimo 20. `de` traz `frentesRestantes`, `adicionadasAposInicio` traz `frentesAdicionadasAposInicio`, e `base` e `periodo` ficam como estavam. Não há irmão `medianaAmostraPequena` na linha (`visaoGeral.ts:354-372`).
- **Biblioteca compartilhada e semente:** a Visão geral não faz conta. O P85 vem de `calcularE5`, que chama `preverTermino` com `criarPrng(SEMENTE_PREVISAO)` (`businessmap/e5.ts:59-61`). A linha e o cartão saem da mesma simulação (T2.5).
- **Cliente antigo:** `adicionadasAposInicio` é `z.number().int().min(0).optional()` num objeto que já aceita campo ausente, ou seja, um acréscimo aditivo (ADR 0007). `de` já era `number | null`. Um front antigo continua lendo `valor`, e o R1 do desenho (`valor` muda de sentido) fica com o ramo "back antigo" da parte da tela.
- **Regras invioláveis:** só BusinessMap, sem data por projeto, sem dado de pessoa e sem estatística abaixo de 20.
- **Testes:** os três casos do desenho estão cobertos: P85 igual ao do cartão e diferente da mediana (mata o mutante "volta à mediana"), abaixo de 20 e 0 restantes. Por leitura, os mutantes `restantes === 0 ? 0` → `p85` e `amostra` sempre nula também morrem.

### Ferramentas (saída citada)

- `npx vitest run src/visaoGeral.k734.test.ts src/visaoGeral.test.ts src/visaoGeral.amostra-pequena.test.ts` (em `packages/metricas`): `Test Files 3 passed (3)`, `Tests 21 passed (21)`.
- `npx tsx src/entradas/openapi.ts --verificar` (em `server/`): `docs/api/openapi.json desatualizado: rode pnpm --filter @metricas-dspd/server run openapi:gerar`.
- `pnpm run docs:check`: `docs/contratos/metricas/VISAO_GERAL.md: desatualizada; rode pnpm run docs:gerar` e `resultados/VISAO_GERAL: fotografia desatualizada ($.niveis[].indicadores[].adicionadasAposInicio: campo novo opcional); rode pnpm run docs:fotografar`. Resultado: `docs-contratos: 2 problema(s)`, saída 1.
- ci: não verificado. Esta sessão não tem acesso ao `gh` (rede bloqueada), e com os bloqueantes acima não há o que aprovar.

## Achados

- A1 (bloqueante) packages/contratos/src/schemas.ts:1052 · O campo novo no contrato não chegou a docs/api/openapi.json: openapi:verificar acusa "desatualizado". Rode pnpm --filter @metricas-dspd/server run openapi:gerar e versione o resultado.
- A2 (bloqueante) packages/contratos/src/schemas.ts:1052 · docs/contratos/metricas/VISAO_GERAL.md está desatualizada (docs:check). Rode pnpm run docs:gerar e versione o resultado.
- A3 (bloqueante) packages/contratos/src/schemas.ts:1052 · A fotografia docs/contratos/snapshots/resultados/VISAO_GERAL.json está sem adicionadasAposInicio (docs:check). Rode pnpm run docs:fotografar e versione o resultado.
- A4 (recomendado) docs/api/metricas.md:776 · Há três linhas em branco seguidas entre o título da seção nova e o item; deixe uma só.
- A5 (recomendado) packages/contratos/package.json:3 · A homolog já está na 0.15.0 (publicada e imutável, ADR 0034 item 4). Esta mudança de contratos/metricas entra num grupo 0.16.0 antes de ir para a homolog, como fez o grupo 0.15.0.
