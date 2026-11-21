# K445-f2a1 - "Mostrar todas" deixa a faixa de ocultas visível (F2-A1 vermelho)
- Severidade: média
- Estado: fechado (E2.8): era teste velho da F5, corrigido em b78bf32; 23 de 23 passam no head a997451
- Responsável sugerido: react-frontend
- Ambiente: branch feature/ux-marcadores-ocultas, head 2d890f8 (igual na base 2d5ad93), chromium

## Passos para reproduzir
1. De `e2e/`: `npx playwright test --project=chromium --workers=1 tests/ocultar-lembrado-k074-f2.spec.ts`.
2. O teste F2-A1 grava `['o5']` no padrão, abre `/operacional?cadencia=semanal` e clica em "Mostrar todas".

## Resultado esperado
`faixa-ocultas` some (contagem 0), linha 79 do spec.

## Resultado obtido
`faixa-ocultas` continua com 1 elemento (13 tentativas). Reproduz também com `web/src` do pai (2d5ad93), então não é do diff da F2b. O spec passava no head `b8acc01` da F2a.

## Evidência
`e2e/test-results/ocultar-lembrado-k074-f2-F-a0390-a-volta-com-os-dois-ocultos-chromium/` (screenshot, trace). Causa não investigada: o comportamento ou o spec mudou entre a F2a e a F5.
