---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-fundamentos
commit: b082462
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA: F9a do K-074, alvos de 44 px e campos de 16 px por ponteiro de toque

Escopo: `web/src/styles/tokens.css` (`@media (any-pointer: coarse)` no lugar de `max-width: 47.99rem`), `tokens.test.ts` e o spec `e2e/tests/mob-fundamentos-alvo-toque.spec.ts`. Ambiente: worktree `front-f9a`, chromium, build do mock. Suíte inteira e `pronto` não rodados (ficam para o CI do PR).

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| MOB-CA-1 alvo de 44 px com toque | spec "com toque" 375x667 e 1280x800, rotas `/` e `/metricas`; temporário 1024x768 com toque | largura de desktop e tablet com toque (era só abaixo de 768 px) | passou (4 + 2) |
| MOB-CA-2 sem toque fica em 24 px | spec "sem toque" 375x667 e 1280x800 | mínimo de 24 px; desktop não ganha 44 px | passou (4) |
| MOB-CA-3 campos com 16 px no toque | spec "com toque", fonte computada de input, select e textarea | limite de 16 px (zoom do Safari) | passou |
| MOB-CA-24 sem rolagem horizontal | `scrollWidth <= clientWidth` nos 8 casos | largura de 375 px | passou |
| Acessibilidade (axe, WCAG 2.2 AA, com toque) | temporário a 375 e 1280, `/` e `/metricas` | n/a | 0 violações (total 0) nas 4 combinações |

## Execuções

- Spec novo, chromium, de dentro de `e2e/`: `8 passed (12.8s)`.
- Temporário (apagado no fim; `git status` limpo de arquivos meus): tablet 1024x768 com toque nas 2 rotas passou; axe 375 e 1280 com toque: `total=0 graves=0` em `/` e `/metricas`; `6 passed`.
- eslint no spec novo: rc=0, sem saída.

## Mutante

Mutante: `@media (any-pointer: coarse) {` voltado a `@media (max-width: 47.99rem) {` no bloco `.alvo`. Resultado: `4 failed, 4 passed`. Caíram os 2 testes "com toque em 1280x800" (alvo abaixo de 44 px, exigido pelo critério) e, por tabela, os 2 "sem toque em 375x667" (a 375 px o mutante dá 44 px sem toque; o teste exige alvo menor que 44, e isso também guarda MOB-CA-2). Mutante morto. Arquivo restaurado com `git show HEAD:web/src/styles/tokens.css > web/src/styles/tokens.css`; `git status` sem `tokens.css` modificado.

Vermelho antes do verde: o mutante é a base funcional (regra anterior), e os testes de toque em 1280x800 falham nela. Não rodei `forge-testes --vermelho` (repositório do front, fora do Forge).

## Observações

- Links `display: inline` ficam fora da medição (exceção "em linha" da WCAG 2.5.8); o spec declara a pendência no comentário. Não bloqueia.
- O spec cobre só `/` e `/metricas`; as demais rotas herdam a mesma classe `.alvo`, sem evidência própria. Não bloqueia.
- O chromium do Playwright emula `any-pointer: coarse` com `hasTouch`; WebKit real (zoom do iPhone, MOB-CA-3) não foi exercitado aqui.
