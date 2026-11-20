---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-fundamentos-b
commit: bed393087531e86b2301c1a8d8171a1fab46eda2
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: F9b do K-074, nada fixo com altura menor que 600 px e nota da amostra insuficiente sob a tabela (E2.641)

Intervalo `e99decc...bed3930` do repositório do front, com dois commits: `ccff1d9` `feat(web): F9b, nada fixo com altura menor que 600 px e nota da amostra insuficiente sob a tabela` e `bed3930` `test(e2e): A11Y-13 mede 44 px com toque e 24 px sem toque (any-pointer: coarse)`. São 11 arquivos, +254 −44. Li só com `git diff`, `git log` e `grep`. A referência é a linha F9 da seção 3 de `docs/ux/110-k074-k075-fatias.md` (worktree `k443-isencao-link`, linha 65) e a decisão D-1 do mesmo documento (linha 120).

## Ferramentas

Não usei `pnpm` (o brief não permite). Rodei os binários do repositório direto, só leitura, nos 11 arquivos do diff:

- `prettier --check`: "All matched files use Prettier code style!"
- `eslint`: rc=0. O único aviso é que o `tokens.css` está fora da configuração.
- `vitest run` nos 3 testes unitários do diff (`nota-amostra-tabela.test.tsx`, `indice.test.tsx`, `tokens.test.ts`): "Test Files 3 passed (3), Tests 15 passed (15)".

Não rodei o Playwright, porque ele precisa de build e preview. Cito a prova do autor no histórico do pedido: 4/4 no spec novo e 507 no vitest em `ccff1d9`, e 21 verdes no `responsivo.spec` em `bed3930`. Ainda não há PR nem CI do head, então a suíte completa fica para o CI do PR.

## O que conferi

- **Nada fixo com altura menor que 600 px (MOB-CA-5).** A variante `fixavel` (`tokens.css:6`) é `(min-width: 48rem) and (min-height: 37.5rem)`. A largura mínima é a mesma do `md:` que saiu, e a altura de 600 px é a que a linha F9 pede. A variante só substitui `md:sticky` e `md:top-*` no cabeçalho (`AppShell.tsx:102`) e no índice (`IndiceDeSecoes.tsx:42`). Um `grep` confirma que não sobrou nenhum `md:sticky` em `web/src`. A barra de filtros continua sem fixação (048-03). O celular deitado, por exemplo 844x390, deixa de fixar o cabeçalho, coerente com a D-1 = a.
- **O scroll-padding acompanha a mesma condição.** O `@media` do `scroll-padding-top` (`tokens.css:117`) usa a mesma consulta da variante. Assim a página não reserva espaço para um cabeçalho que já não está fixo. O `tokens.test.ts` lê o bloco com a consulta nova e falha se ela voltar a ser só por largura.
- **A troca do `title` não perde informação para o leitor de tela (MOB-CA-26).**
  - Antes, a célula tinha `<abbr title="Menos de 20 itens: a estatística não é publicada">`. Um `title` em `abbr` é lido de forma irregular pelos leitores de tela e não aparece no toque nem no teclado.
  - Agora a célula diz "amostra insuficiente" em texto e mantém o "—" com `aria-hidden`. A explicação virou um `<p>` visível sob a tabela, com o mesmo conteúdo ("com menos de 20 itens a estatística não é publicada"). O 20 vem de `MINIMO_AMOSTRA` dos contratos, não de um literal.
  - A nota entra no `aria-describedby` da `<table>` (`TabelaDados.tsx:57` a `69`), somada ao `descritoPor` e ao texto do corte, sem substituí-los. O leitor de tela anuncia a explicação ao entrar na tabela, e ela também aparece na leitura linear, logo depois da tabela. A informação não se perde e passa a valer também no toque.
  - O teste unitário prova o caminho: confere a descrição acessível da tabela (`toHaveAccessibleDescription`), a posição da nota depois da tabela, a ausência de `[title]` e de `abbr`, uma única nota para várias células e nenhuma nota sem célula insuficiente. O e2e confere o `aria-describedby~=` com o id da nota e roda o axe sem bloqueantes, a 1024x500 e a 1024x800.
- **Registro das células.** O `usePedirNota` registra a célula no contexto da tabela por `useEffect` e desfaz o registro ao desmontar. Por isso a nota acompanha as linhas visíveis do corte e aparece ao expandir. O `Set` de ids aguenta o duplo efeito do StrictMode. Todos os 10 usos de `CelulaInsuficiente` (`CartaoO3`, `sustentacao`, `CartoesCapacidade`, `CartoesQualidade` e `CartaoDistribuicao`) ficam dentro de uma `TabelaDados`. Nenhum cai no caminho `registro === null`, que não mostraria nota.
- **F9a e F9b juntas deixam o `responsivo.spec` verde.** Pela leitura:
  - O A11Y-13 antigo exigia 44 px a 375 px sem toque. Com a F9a, os 44 px passaram a valer só com toque, e por isso ele quebrou. O teste novo mede 44 px com `hasTouch` e 24 px sem toque, a 375 e a 1280. Antes de medir, ele confere que `matchMedia('(any-pointer: coarse)')` dá o valor esperado, o que prova que o critério medido é o do ponteiro.
  - Os controles do cabeçalho e da barra a 1280 com toque têm `.alvo`: a navegação `lg:` (`NavegacaoGlobal.tsx:34`), Preferências e Ajuda (`md:inline-flex`), `Botao` e os gatilhos de `FiltroMulti`. Por isso devem chegar a 44 px.
  - Os outros testes do spec que esperam `sticky` (A7, 048-03 no Apontamento) usam alturas de 700 e 800 com largura de pelo menos 1024. Ficam dentro de `fixavel` e não mudam.
  - Isso bate com os 21 verdes que o autor relatou em `bed3930`.
- **Escopo.** O diff faz o que o brief lista, nem mais, nem menos. Da linha F9 ainda faltam o aviso de navegador sem suporte (`@supports (color-mix(...))`) e os projetos móveis do Playwright por `@movel`. Eles não estão nem na F9a nem na F9b (A3).
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura de BM com AC. A regra de 20 itens só ganha uma explicação visível.
- **Tamanho.** São cerca de 75 linhas de produção (`NotaAmostraTabela.tsx` com 44, `TabelaDados` +12 −3, `AmostraInsuficiente` +7 −5, CSS +5 −2 e duas classes). Dentro do H1. São dois comportamentos pequenos, os dois previstos na mesma linha F9 e já fatiados pelo UX.
- **Commits.** Seguem Conventional Commits em português, com o teste separado da mudança de produção.

## Achados

- A1 (recomendado) e2e/tests/mob-fundamentos-altura-nota.spec.ts:31 · `page.mouse.wheel` não espera a rolagem terminar, e o `getBoundingClientRect().bottom` lido logo depois pode vir de antes da rolagem (intermitente). Use `expect.poll` sobre `scrollY` antes de medir, como fazem o A7 e o 048-03 do `responsivo.spec`.
- A2 (recomendado) e2e/tests/responsivo.spec.ts:208 · os testes A11Y-13 chamam `setViewportSize` e `painel.ir` e depois `alvosPequenos`, que repete as duas chamadas (linhas 182 e 183). São duas navegações por caso no CI. Meça o `matchMedia` dentro do helper ou tire a navegação dele.
- A3 (recomendado) docs/ux/110-k074-k075-fatias.md:65 · o aviso `@supports (color-mix(...))` e os projetos `@movel` da linha F9 não estão na F9a nem na F9b, e não achei cartão para o restante. Registre a F9c (ou o corte) no quadro antes de dar a F9 por feita.
