---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k477-k481-toque-cobertura
commit: e093676862f49b3e1182ffc7199d13b4e1c73db2
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-477 (toque medido) e K-481 (cobertura lista o descoberto) (E2.29)

Intervalo `fa17a6a6..e0936768` do repositório do front (1 commit, `e093676` `fix(web): toque medido no e2e, classes sem efeito fora e cobertura lista o descoberto (K-477, K-481)`, 4 arquivos, +25 −8). Lido com `git diff` e `git log`. O `Revisar-sha` do brief (`0278ca86`) é do repositório do core; o `commit` acima é o head revisado do front.

Ferramentas citadas, sem refazer: o brief dispensa o `pronto` e o e2e nesta rodada (a fila do assistente usa a máquina). Não há PR para a branch: a suíte inteira fica para o CI do PR, e este parecer não afirma CI verde. Rodado por mim no head: `vitest run src/features/preferencias/preferencias.test.tsx`, 54 de 54 verdes.

## O que conferi

- **A tela não muda (K-477).** `web/src/components/ui/MarcadorOculto.tsx:43` perde `[@media(any-pointer:coarse)]:min-h-11` e `min-w-11`, mas mantém `alvo`. Em `web/src/styles/tokens.css:139-147`, `.alvo` está fora de `@layer` (depois do `@import 'tailwindcss'`), com 2.75rem (44 px) em `(any-pointer: coarse)`; regra sem camada vence as utilidades do Tailwind, que estão em camada. As classes retiradas pediam o mesmo valor (2.75rem), logo eram redundantes: o botão Mostrar segue com 44 px no toque e 24 px fora dele.
- **O teste do K-446 segue provando a regra.** `preferencias.test.tsx:369` passa a afirmar `alvo`. No jsdom a media query não se avalia, então a prova é em cadeia: o botão tem `alvo` (este teste) e `.alvo` dá 44 px em `any-pointer: coarse` (`tokens.test.ts:87`, MOB-CA-1). O comentário explica a troca.
- **E2E com toque (CT-17).** `e2e/tests/apontamento-qa.spec.ts:649-664` semeia `registroIncompleto` com o projeto da própria resposta fictícia, e `:677-679` inclui o botão "Ver quais cards" do aviso (`ID_AVISO_INCOMPLETO`, `textos.ts:341` e `:374`) nos alvos medidos com `hasTouch` (`:625`). O botão (`AvisoRegistroIncompleto.tsx:30`) usa `alvo`, então a medida de altura ≥ 44 confere a F9a na tela real. Não rodei o e2e (brief).
- **Cobertura (K-481).** `web/vite.config.ts:82` acrescenta `['text', { skipFull: true }]` aos reporters: lista no terminal só os arquivos com algo descoberto. `thresholds` segue 100/100/100/100 e `include` não mudou: o limite é o mesmo.
- **Outros `min-h-11` no código.** `AvisosCriterioOcultas.tsx:29` e `NumeroChave.tsx:54` e `:85` não têm `alvo`; ali as classes têm efeito e ficam, como o diff fez.
- **Regras invioláveis e tamanho.** O diff não toca cálculo, dado de pessoa, credencial nem mistura de BM com AC. Duas linhas de código fora de teste, sem guarda nova (nada a declarar em mutante).
