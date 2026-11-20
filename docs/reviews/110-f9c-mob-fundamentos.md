---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-fundamentos-c
commit: 438c2c6c09c6e170cbe068f98cebed9ae5e962b8
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: F9c do K-074, aviso de navegador sem suporte a color-mix() e projetos móveis por @movel (E2.672)

Intervalo `60978d68...5478b57` do repositório do front, um commit: `5478b57` `feat(web): F9c, aviso de navegador sem suporte a color-mix() e projetos móveis por @movel`. São 6 arquivos, +94 −13 (código de produção: 25 linhas em `web/index.html`; o resto é teste e config do Playwright), abaixo do teto. Lido só com `git diff`, `git log` e `grep`, contra a linha F9 de `docs/ux/110-k074-k075-fatias.md` (worktree `k443-isencao-link`, linha 65) e os recomendados A1 a A3 do `110-f9b-mob-fundamentos.md`.

## Ferramentas

Sem `pnpm` (o brief não permite) e sem Playwright. O front não tem CI com jobs (`.gitlab-ci.yml` só inclui o pipeline do DevOps; mesma pendência de `110-bl4-e2e-raiz.md`), então não há CI de head para citar. Cito a prova do autor no histórico do pedido (10:46): e2e 53 verdes em `chromium` e `celular-chromium`. O `celular-webkit` não rodou em lugar nenhum: o WebKit não está instalado na estação (`~/.cache/ms-playwright` só tem chromium e ffmpeg).

## O que conferi

- **Aviso por `@supports not`, sem Tailwind nem React (MOB-CA-23).** O `<style>` e o `<div id="aviso-navegador">` estão no `web/index.html` (linhas 18 a 44), antes do `#root`, com `display: none` por padrão e `display: block` só em `@supports not (color: color-mix(in srgb, red, blue))`. Nada depende do bundle: o aviso aparece mesmo se o CSS do app não carregar. Contraste `#3b2f00` sobre `#fff4ce` folgado; fonte de 16 px. O texto em si é assunto do UX (E2.674, A1 bloqueante lá; não repito).
- **O aviso não aparece em navegador com suporte.** O primeiro caso do `mob-aviso-navegador.spec.ts` (linha 7) confere `toBeHidden` com o `h1` do app visível. Sem `grep` no projeto `chromium`, ele roda também no desktop, além dos móveis.
- **O caso sem suporte é honesto.** O `route` troca a condição por uma função inexistente, o que torna o `@supports not` verdadeiro, e afirma `not.toContain(CONDICAO)` no HTML servido; se a condição sumir do `index.html` ou mudar de grafia, o aviso não aparece e o teste fica vermelho, não verde por engano.
- **Projetos móveis.** `celular-chromium` (Pixel 7) fica fora do `CI` e roda sempre; `celular-webkit` (iPhone 14) só com `CI`, ao lado do `webkit` `@smoke` que já existia. Os dois têm `grep: /@movel/` e o `testIgnore` do `semente-alt`. São 18 casos `@movel` em 4 specs (8 no `alvo-toque`, 4 no `altura-nota`, 2 no `aviso`, 4 no `responsivo`), não a suíte inteira: a suíte não roda duas vezes, só esses 18 repetem por projeto. O `celular-webkit` não traz dependência de navegador nova: o WebKit já é exigido pelo projeto `webkit` com `CI`.
- **Recomendados da F9b.** A1 resolvido: `mob-fundamentos-altura-nota.spec.ts:32-45` espera o `scrollY` assentar (dois `requestAnimationFrame` sem mudança) e ser maior que 0 antes de medir. A2 resolvido: os A11Y-13 (`responsivo.spec.ts:207` e `:221`) deixam a janela e a navegação só no `alvosPequenos` e medem o `matchMedia` depois, uma navegação por caso. A3: a própria F9c é o cartão do restante.
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura BM com AC.

Rodada E2.672 (sobre `5478b57`), reprovada: A1 bloqueante (`mouse.wheel` recusado pelo Playwright com `isMobile` no WebKit, `altura-nota.spec.ts:31`), A2 recomendado (`@movel` nos 6 casos sem toque, `alvo-toque.spec.ts:71` e `responsivo.spec.ts:221`), A3 recomendado (ordem do aviso antes do `#root` sem asserção, `mob-aviso-navegador.spec.ts:13`).

## Volta (E2.694), delta `5478b57...978584e`

Lido só o `git show HEAD` (5 arquivos, +32 −13; produção: 12 linhas em `web/index.html`).

- **A1 da E2.672 resolvido.** `mob-fundamentos-altura-nota.spec.ts:31` rola com `window.scrollBy(0, 400)` no lugar de `page.mouse.wheel`; a espera do `scrollY` assentar continua. Nenhum outro caso `@movel` usa `mouse.*` ou `hover` (os `mouse.wheel` de `responsivo.spec.ts:78,108,132` não têm a marca).
- **A2 da E2.672 resolvido, mas o commit foi além.** Os 6 casos sem toque perderam o `@movel` (`alvo-toque.spec.ts:71`, `responsivo.spec.ts:221`), como pedido. O mesmo commit tirou a marca também dos 4 casos **com** toque (`alvo-toque.spec.ts:49`), o que o review não pediu e o histórico do autor (11:41, "sem @movel nos casos sem toque") não declara: ver A1 abaixo.
- **A3 da E2.672 resolvido.** `mob-aviso-navegador.spec.ts:35-44` afirma `compareDocumentPosition(...) & DOCUMENT_POSITION_FOLLOWING` do aviso para o `#root`, e a linha 33 afirma o `#root` oculto.
- **A1 a A4 do UX no `web/index.html`.** Texto do 5.13 (iOS 16.4, Chrome ou Edge; sem "Safari recente"), `#root { display: none }` dentro do `@supports not` (linhas 36 a 39), comentário com MOB-CA-26, `role="alert"` mantido sem o teste depender dele (o caso passou a `getByTestId`). Nenhum resto de "antigo demais" ou MOB-CA-23 em `e2e/`, `web/src` ou `web/index.html`. O caso com suporte segue afirmando o `h1` visível, então o `#root` oculto não vaza para navegador moderno.
- **Pendência de prova (não é achado do código):** o `celular-webkit` ainda não rodou; o WebKit já aparece em `~/.cache/ms-playwright` (`webkit-2370`) e a rodada está com o assistente (fila970). Na próxima volta cito `CI=1 pnpm exec playwright test --project=celular-webkit` verde sobre o head corrigido.

Rodada E2.694 (sobre `978584e`), reprovada: A1 bloqueante (`@movel` tirado também dos 4 casos com toque, `alvo-toque.spec.ts:49`).

## Volta (E2.702), delta `978584e...222b74d`

Lido só o `git show HEAD` (`222b74d`, 2 arquivos, +2 −2; produção: 1 linha em `web/index.html`).

- **A1 da E2.694 resolvido.** `mob-fundamentos-alvo-toque.spec.ts:49` volta a terminar em `@movel`. Contagem por projeto móvel: 4 no `alvo-toque` (2 tamanhos × 2 rotas, linhas 39 a 49), 2 no `responsivo` (linha 207, 375 e 1280), 2 no `aviso` (linhas 7 e 13), 4 no `altura-nota` (linhas 28, 56 e 65 × 2 alturas) = 12. Os 6 casos sem toque seguem sem a marca.
- **celular-webkit só com CI.** `e2e/playwright.config.ts:135-149`: o `celular-webkit` (iPhone 14, `grep: /@movel/`, `testIgnore` do `semente-alt`) está dentro do `...(CI ? [...] : [])` do ramo sem `E2E_API_URL`, ao lado de `firefox` e `webkit`; com `CI=1` os mesmos 12 casos entram nele. O `celular-chromium` roda sempre.
- **A5 do UX feito em `web/index.html:47`** ("o Chrome, o Edge ou o Firefox"), mas o teste do aviso não acompanhou: ver A1 abaixo.
- **Pendência de prova (não é achado do código):** o `celular-webkit` segue sem rodada em lugar nenhum (QA E2.695: faltam bibliotecas do sistema na estação; o front não tem CI com jobs, mesma pendência de `110-bl4-e2e-raiz.md`). Sem PR nem CI do head para citar.

Rodada E2.702 (sobre `222b74d`), reprovada: A1 bloqueante (`mob-aviso-navegador.spec.ts:31` afirmava `Chrome ou o Edge`, que o texto novo de `web/index.html:47` não contém; sonda S1).

## Volta (E2.706), delta `222b74d...438c2c6`

Lido só o `forge-check parecer delta` (intervalo `222b74d..438c2c6`; no domínio só `e2e/tests/mob-aviso-navegador.spec.ts`, +1 −1).

- **A1 da E2.702 resolvido.** `mob-aviso-navegador.spec.ts:31` afirma `toContainText('o Chrome, o Edge ou o Firefox')`, o trecho de `web/index.html:47` (sonda S2). A asserção de `iOS 16.4` (linha 30) segue valendo contra a linha 46.
- **Sem resto do texto antigo.** `grep -rn` por `Chrome ou o Edge` e `Chrome ou Edge` em `e2e/`, `web/src` e `web/index.html` não acha nada (rc=1); a única ocorrência de `Edge` em `e2e/` e `web/src` é a linha 31 nova.
- **Prova do autor (histórico do pedido):** `mob-aviso-navegador` em `chromium` e `celular-chromium`, 4 de 4. Não rerrodei (sem `pnpm` neste brief).
- **Pendência de prova (não é achado do código):** o `celular-webkit` segue sem rodada (faltam bibliotecas do sistema na estação) e o front não tem CI com jobs para citar; a suíte completa fica para o CI quando houver PR.

## Sondas

- S1 · texto normalizado do `#aviso-navegador` em `web/index.html` de `222b74d` contém `Chrome ou o Edge` · espera: true (para o caso da linha 31 passar) · obtido: false (texto: "atualize o Chrome, o Edge ou o Firefox.")
- S2 · texto normalizado do `#aviso-navegador` em `web/index.html` de `438c2c6` contém `o Chrome, o Edge ou o Firefox` e `iOS 16.4` · espera: true · obtido: true

## Veredito

Aprovado sobre `438c2c6`: o A1 da E2.702 foi resolvido numa linha, sem outra asserção presa ao texto antigo. Pendente fora do código: rodada do `celular-webkit` e CI do front.
