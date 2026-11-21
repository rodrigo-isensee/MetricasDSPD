---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-shell-celular
commit: b111521
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA: F10a do K-074, cabeçalho de uma linha e gaveta do Menu no celular

Escopo: `AppShell.tsx`, `NavegacaoGlobal.tsx` (`MenuGaveta`), `SeletorTema.tsx`, `AvisoDadosFicticios.tsx` e os specs `mob-shell-celular.spec.ts`, `responsivo.spec.ts`, `shell.spec.ts`, `cabecalho-fonte-200.spec.ts`. Fora: `MOB-CA-12` (seletor de Visão 2x2, F10b). Ambiente: worktree `front-f10`, chromium, build do mock. Suíte inteira e `pronto` não rodados (ficam para o CI do PR).

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| MOB-CA-9 cabeçalho de 1 linha, até 56 px, sem tema, selo curto | spec "MOB-CA-9" a 375x667 e 800x600; temporário a 375: altura 56, dispersão vertical 0, sem rolagem horizontal | limite de 56 px e largura mínima | passou |
| MOB-CA-9 tema na gaveta | spec "tema, Preferências e Ajuda dentro da gaveta" (375, 800); temporário a 375, 1024 e 1280 (mouse e teclado) | tema escuro/claro aplica `data-theme` com a gaveta aberta | passou |
| MOB-CA-10 1 linha até 64 px a partir de 1024 | specs 1024, 1280 e 1440; temporário: altura 64 e dispersão 0 nas três | exatamente 64 px nos limites de 1024 e de 1280 | passou |
| MOB-CA-10 tema inline a partir de 1360 | spec 1440; temporário a 1440 troca o tema inline | fronteira 1360 | passou |
| MOB-CA-11 "Fechar" de 44 px no topo | spec "Fechar de 44 px" (375, 800) | mínimo de 44 px | passou |
| MOB-CA-11 navegar fecha a gaveta e foca o h1 (inclusive destino igual à página) | spec "ao navegar pela gaveta" (375, 800) | destino igual ao atual | passou |
| Teclado: abrir, prender o foco, fechar | temporário a 375, 1024 e 1280: Enter abre, 12 Tab e 12 Shift+Tab sempre dentro do diálogo, Esc fecha e devolve o foco ao gatilho, Espaço reabre, Enter em Fechar fecha e devolve o foco | ciclo de foco nos dois sentidos | passou |
| Acessibilidade (axe, WCAG 2.2 AA) | spec axe 375, 800, 1280; temporário gaveta aberta e fechada a 375, 1024 e 1280 | n/a | 0 bloqueantes (`AXE_ABERTA` e `AXE_FECHADA` `[]` nas três) |

## Execuções

- De dentro de `e2e/`, chromium, juntos: `mob-shell-celular.spec.ts`, `responsivo.spec.ts`, `shell.spec.ts` e `cabecalho-fonte-200.spec.ts`: `50 passed (3.4m)`.
- Temporário `tmp-qa-f10a.spec.ts` (apagado no fim) a 375, 1024, 1280 e 1440: `4 passed`. `CAB375 {"altura":56,"spread":0}`, `CAB1024 {"altura":64,"spread":0}`, `CAB1280 {"altura":64,"spread":0}`, `CAB1440 {"altura":64,"spread":0}`; sem rolagem horizontal em nenhuma.

## Mutante

Mutante: em `NavegacaoGlobal.tsx`, `onCloseAutoFocus` com `?.focus({ preventScroll: false })` trocado por `?.blur()` (tirar o foco no h1). Resultado: `mob-shell-celular.spec.ts -g "foco vai ao h1"` falhou nas duas larguras (375x667 e 800x600): `expect(locator('main h1')).toBeFocused() failed, Expected: focused, Received: inactive` (spec linha 89). Mutante morto. Arquivo restaurado por `cp`; `git status` sem modificação em `web/`.

Vermelho antes do verde: o mutante reproduz a ausência da regra e o teste cai. Não rodei `forge-testes --vermelho` (repositório do front, fora do Forge).

## Observações

- Os limites estão no teto: 56 px a 375 e 64 px a 1024 e 1280 (a medida bate exata com o critério). Qualquer acréscimo ao cabeçalho quebra o teste, como deve.
- O spec do "mesmo destino da página atual" só afirma o foco no h1 depois do segundo clique; o mutante cai já na primeira navegação, então o segundo trecho não foi provado isoladamente. Não bloqueia.
- Chromium apenas; WebKit real e os projetos `celular-*` não foram exercitados aqui. Não bloqueia.
- Os dois achados de UX (A1 ícone do "Mais opções", A2 lado de abertura) são recomendados e não alteram este parecer.

## Delta (b043e3b..b111521): Mais opções até 1359 px, foco único, Mais sem hambúrguer, gavetas por lados

- De dentro de `e2e/`, chromium, 1 worker: `mob-shell-celular`, `shell` e `cabecalho-fonte-200`: `30 passed (2.1m)` (inclui o novo caso de 1359 px, que exige `abrir-mais` visível).
- Temporário (apagado) em 1358, 1359, 1360 e 1361: `BORDA 1358/1359 {"mais":true,"tema":false,"alt":64}`, `BORDA 1360/1361 {"mais":false,"tema":true,"alt":64}`. Sem sobreposição na fronteira, cabeçalho em 64 px.
- Gavetas à mão (teclado) a 375, 800, 1024 e 1280: Enter abre; 14 Tab e 14 Shift+Tab sempre dentro do diálogo; Esc fecha e devolve o foco ao gatilho. Menu em x=0 (esquerda) a 375 e 800; Mais opções em x=736 (1024) e x=992 (1280), à direita, largura 288. Ao navegar pela gaveta o h1 fica com o foco e o mantém após 400 ms (foco único); destino igual à página atual termina em H1 nas quatro larguras.
- Mutante: `lg:max-[1360px]:block` trocado por `lg:max-[1359px]:block` em `NavegacaoGlobal.tsx`: o caso "a 1359 px" falhou (`abrir-mais` Expected visible, Received hidden). Morto; arquivo restaurado, `git status` sem alteração em `web/`.
- Não rodei a suíte inteira nem `pronto` (CI do PR). Chromium apenas.
