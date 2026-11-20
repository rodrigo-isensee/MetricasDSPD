---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-fundamentos-b
commit: bed3930
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA: F9b do K-074, nada fixo com altura menor que 600 px e nota da amostra insuficiente

Escopo: variante `fixavel` (`web/src/styles/tokens.css`, `AppShell.tsx`, `IndiceDeSecoes.tsx`), nota sob a tabela (`NotaAmostraTabela`, `TabelaDados`, `AmostraInsuficiente`) e os specs `mob-fundamentos-altura-nota.spec.ts` e `responsivo.spec.ts` (A11Y-13). Ambiente: worktree `front-f9b`, chromium, build do mock. Suíte inteira e `pronto` não rodados (ficam para o CI do PR).

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| MOB-CA-5 a 800x500 nada fixo | spec "viewport baixo 800x500" (position não sticky, cabeçalho sai da tela após rolar); temporário: nenhum `fixed` nem `sticky` com `top`/`bottom` no DOM, rolagem até o fim, último elemento do `main` visível | altura < 600 px com largura >= 768 px | passou |
| MOB-CA-5 a 800x800 segue fixo | spec "viewport alto 800x800" | altura >= 600 px | passou |
| MOB-CA-5 a 1280x800 cabeçalho e índice fixos, âncora sem esconder o título | `responsivo.spec` 048-03 (índice sticky logo abaixo do cabeçalho); temporário: os 6 links do índice, título da seção a `top=127` e base do índice a `111` px | cabeçalho + índice sobre o alvo da âncora | passou |
| MOB-CA-26 nota sob a tabela, sem `title` | spec 1024x500 e 1024x800 (texto, `aria-describedby` na tabela, sem `abbr[title*="Menos de 20"]`, axe) | limite de altura nos dois lados | passou (2) |
| A11Y-13 alvos 44 px com toque, 24 px sem | `responsivo.spec` com/sem toque a 375 e 1280 | mínimo de 24 px / 44 px | passou (4) |
| Acessibilidade (axe, WCAG 2.2 AA) | temporário em `/operacional/apontamento` a 375x667, 800x500 e 1280x800 | n/a | 0 violações bloqueantes nas 3 |

## Execuções

- De dentro de `e2e/`, chromium: `mob-fundamentos-alvo-toque.spec.ts`, `mob-fundamentos-altura-nota.spec.ts` e `responsivo.spec.ts`: `33 passed (2.0m)`.
- Temporário `tmp-qa-f9b.spec.ts` (apagado no fim): `3 passed`. `AXE375 []`, `AXE800x500 []`, `AXE1280 []`; `POS800x500 {"header":"static","nav":"static"}`, `POS1280 {"header":"sticky","nav":"sticky"}`.

## Mutante

Mutante: em `tokens.css`, `@custom-variant fixavel (@media (min-width: 48rem) and (min-height: 37.5rem))` virou `(@media (min-width: 48rem))` (sem a condição de altura). Resultado: `2 failed`: o spec "MOB-CA-5: o cabeçalho rola com a página" (800x500) e o temporário 800x500. O 800x800 e o resto passaram. Mutante morto. Arquivo restaurado (`cp` do backup); `git status` sem `tokens.css` modificado.

Vermelho antes do verde: o mutante equivale à regra anterior (só largura), e o teste de 800x500 falha nela. Não rodei `forge-testes --vermelho` (repositório do front, fora do Forge).

## Observações

- A varredura de "nada fixo" a 800x500 só conta `position: fixed` e `sticky` com `top`/`bottom`. Os `th`/`td` `sticky` com `left-0`/`right-0` das tabelas (rolagem horizontal) ficam de fora de propósito: não cobrem conteúdo na vertical.
- O chromium emula `any-pointer: coarse` com `hasTouch`; WebKit real não foi exercitado. Não bloqueia.
