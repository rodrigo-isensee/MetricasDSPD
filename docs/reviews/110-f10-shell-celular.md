---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-shell-celular
commit: 21c6c888c4f707e9ab0a38ae85f750fe3e385b93
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: F10a do K-074, cabeçalho de uma linha e gaveta do Menu no celular (E2.669)

O intervalo é `60978d6...b043e3b` do repositório do front, com um commit: `b043e3b` `feat(web): F10a, cabeçalho de uma linha e gaveta do Menu no celular`. São 8 arquivos, +416 −81. Li o diff só com `git diff`, `git log` e `grep`. As referências são a linha F10 da seção 3 de `docs/ux/110-k074-k075-fatias.md` (worktree `k443-isencao-link`, linha 66) e os MOB-CA-9 a 11 de `docs/ux/compatibilidade-mobile-tablet/02-propostas.md` (linhas 257 a 259). O MOB-CA-12, a grade 2x2 do seletor de Visão, fica para a F10b, como o spec declara na linha 4.

## Ferramentas

Não usei `pnpm`. Rodei os binários da raiz direto, só leitura, nos arquivos do diff:

- `prettier --check` nos 8 arquivos: "All matched files use Prettier code style!"
- `eslint` nos 8 arquivos: rc=0.
- `vitest run src/app/shell.test.tsx`: "Test Files 1 passed (1), Tests 22 passed (22)". Entram aí os 6 casos novos da `MenuGaveta`.
- Sonda S1 (abaixo): compilei as classes de quebra com o `tailwindcss` 4.3.5 do projeto, pela API `compile(...).build(...)`.

Não rodei o Playwright, porque ele precisa de build e preview. Ainda não há PR nem CI do head, então a suíte completa fica para o CI do PR.

## O que conferi

- **Cabeçalho de 56 px abaixo de 1024 px (MOB-CA-9).**
  - O tema, Preferências e Ajuda saem do cabeçalho abaixo de 1360 px. O logo cai para `text-base` e a altura mínima fica em 55 px (`min-h-[3.4375rem]`).
  - O e2e mede `header.getBoundingClientRect().height <= 56` a 375x667 e a 800x600, sem rolagem horizontal. Ele também confere que o tema, Preferências e Ajuda ficam ocultos no cabeçalho.
- **Selo curto.** O botão mostra "Fictícios" abaixo de `2xl` (1536 px) e "Dados fictícios" a partir daí. O `aria-label="Dados fictícios"` mantém o nome acessível. O nome acessível contém o texto visível, então o WCAG 2.5.3 continua atendido.
  - O teste unitário cobre o `toHaveAccessibleName`. O e2e cobre o mesmo com `useInnerText`, que lê o texto que aparece de fato.
  - O selo curto também vale entre 1024 e 1535 px. A spec não pede isso, mas não contraria nada, e o comentário do componente registra a escolha.
- **Gaveta com Fechar de 44 px e foco no h1 (MOB-CA-11).**
  - "Fechar" é o primeiro botão do diálogo, antes do `nav`, e tem `min-h-11! min-w-11!`. O teste unitário confere a ordem e as classes. O e2e mede a `boundingBox` com pelo menos 44x44.
  - Ao tocar num destino, a ref `navegou` muda o `onCloseAutoFocus`: o código cancela a volta do Radix ao gatilho e põe o foco no `main h1` 80 ms depois. Esse tempo é posterior aos 50 ms do foco de rota do `AppShell`, e assim o caso do destino igual à página atual também fica coberto. Os testes unitários e o e2e cobrem os dois casos e esperam mais 150 ms para provar que o foco não volta ao Menu.
- **O foco é devolvido ao Menu.** Esc e Fechar não marcam `navegou`. O Radix segue o caminho padrão e devolve o foco ao gatilho. O teste unitário "Esc e Fechar devolvem o foco ao botão Menu" cobre os dois caminhos, e o e2e (`mob-shell-celular.spec.ts:66`) cobre o Fechar no navegador real.
- **O desvio do autor: Mais opções entre 1024 e 1359 px.**
  - A 1280 px os 6 destinos não cabem na mesma linha que o tema, Preferências e Ajuda. Por isso esses três vão para a gaveta "Mais opções", que não lista os destinos (`(mais ? [] : DESTINOS)`), e o `SeletorTema` ganha o `testId` `seletor-tema-mais`.
  - O MOB-CA-10 só exige os destinos em uma linha de até 64 px. O desvio mantém os três itens alcançáveis e não contraria a spec. O UX revisa a forma.
  - A faixa tem um buraco de 1 px na borda (A1, S1). O `max-[1359px]` do Tailwind 4 compila para `(width < 1359px)`, e o `min-[1360px]` compila para `(width >= 1360px)`. Na largura de 1359 px não aparece nem o botão Mais opções nem os itens do cabeçalho: o tema, Preferências e Ajuda ficam sem caminho. A correção é usar `max-[1360px]`, que compila para `(width < 1360px)` e fecha a faixa, e acrescentar 1359 à lista de larguras do e2e (`mob-shell-celular.spec.ts:178`).
- **A11Y-14 a 1440 px não enfraquece o teste.**
  - O projeto `chromium` usa o `Desktop Chrome`, de 1280x720. Com a F10a, 1280 cai na faixa da gaveta Mais opções e o `seletor-tema` do cabeçalho fica oculto. O teste antigo, sem mudança, falharia.
  - A 1440 px o teste faz as mesmas asserções de antes: aplica `data-theme`, recarrega, confere que o tema persistiu e que o valor do `select` continua o escolhido, e volta ao claro. Só a largura muda, e nenhuma asserção saiu.
  - O caminho do tema pela gaveta está coberto no `mob-shell-celular.spec.ts`: a 375 e a 800 pela gaveta do Menu, e a 1280 pela Mais opções. O `shell.test.tsx` também cobre. Os dois caminhos usam o mesmo `useTema`, então a persistência provada a 1440 vale para eles.
  - O "Sistema antes da pintura" não depende de largura e ficou como estava.
- **cabecalho-fonte-200 abre a gaveta.** A 375 px com fonte a 200%, o teste deixava de exigir o tema no cabeçalho, como pede o MOB-CA-9. Agora ele clica em Menu e exige o `seletor-tema-gaveta` visível. Continua provando que o tema é alcançável, e o "nada é escondido" fica de pé.
- **Seletores que já existiam.** O `e2e/pages/Cabecalho.ts:16` e o `app.test.tsx:113` usam o `seletor-tema`. O `app.test.tsx` roda no jsdom, sem media query, e passa. O `Cabecalho.seletorTema` não aparece em nenhum spec.
- **Escopo.** O diff entrega a parte de MOB-CA-9 a 11 da linha F10. O MOB-CA-12, a grade 2x2, é declarado como F10b.
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura de BM com AC.
- **Tamanho.** São +137 linhas de produção, fora os testes (`NavegacaoGlobal` +108 −66, a maior parte deslocamento do JSX, `AppShell` +12, `SeletorTema` +13, `AvisoDadosFicticios` +4). Fica dentro do H1. É um comportamento só: o shell abaixo de 1360 px.
- **Commit.** Segue Conventional Commits em português e traz os testes junto do código.

### Achados da primeira leitura (b043e3b)

- A1, bloqueante, em `NavegacaoGlobal.tsx:72`: `lg:max-[1359px]:block` compilava para `(width < 1359px)` (S1). A 1359 px o tema, Preferências e Ajuda ficavam sem caminho. Resolvido no 32917fb (abaixo).
- A2, recomendado, em `NavegacaoGlobal.tsx:95`: o foco no h1 dependia de 80 ms > 50 ms, com o seletor copiado e o timer sem limpeza. Resolvido no 32917fb (abaixo).

## Revalidação no head 32917fb (E2.697)

Li só o delta que o `forge-check parecer delta` aponta, com git só leitura e sem `pnpm`. O intervalo é `b043e3b..32917fb`: um commit, 4 arquivos, +33 −21. São eles `e2e/tests/mob-shell-celular.spec.ts`, `web/src/app/AppShell.tsx`, `web/src/app/NavegacaoGlobal.tsx` e `web/src/app/focoDeRota.ts`, que é novo.

### Ferramentas no delta
- `prettier --check` nos 4 arquivos: "All matched files use Prettier code style!"
- `eslint` nos 4 arquivos: rc=0.
- `vitest run --root web src/app/shell.test.tsx`: "Test Files 1 passed (1), Tests 22 passed (22)".
- Sonda S2 (abaixo), com o `tailwindcss` do projeto.
- Não rodei o Playwright, porque ele precisa de build e preview. Ainda não há PR, então o e2e e a suíte completa ficam para o CI do PR.

### A1: resolvido
- `NavegacaoGlobal.tsx:75` agora usa `hidden lg:max-[1360px]:block`, que compila para `(width >= 64rem)` e `(width < 1360px)` (S2). O cabeçalho segue com `min-[1360px]` (`AppShell.tsx:112`, 117 e 123), que compila para `(width >= 1360px)`.
- As três faixas ficam contíguas e sem sobreposição:
  - abaixo de 1024 px, o Menu (`lg:hidden`), com Preferências, Ajuda e o tema;
  - de 1024 a 1359 px, o Mais, com os mesmos três itens;
  - a partir de 1360 px, o cabeçalho.
- Assim, nenhuma largura de 1024 a 1440 px fica sem caminho para o tema, Preferências e Ajuda.
- O e2e ganhou a largura 1359 (`mob-shell-celular.spec.ts:178`) e um ramo `else` que exige o `abrir-mais` visível abaixo de 1360 px. O teste agora cobre a borda que faltava.

### A2: resolvido
- O `web/src/app/focoDeRota.ts` reúne o seletor `main h1[data-foco-rota], main h1` e o atraso de 50 ms em `focarTituloDaRota()`. A função devolve o cancelamento do timer.
- O `AppShell` devolve esse cancelamento no `useEffect`. A gaveta guarda-o em `cancelarFoco`, cancela o timer anterior antes de agendar outro e limpa ao desmontar (`NavegacaoGlobal.tsx:68-69`).
- O acoplamento por tempo (80 ms > 50 ms) saiu. Os dois chamadores leem o DOM só quando o timer dispara, e o último a disparar foca o h1 da página atual. Quando o destino é a página atual, só a gaveta agenda o foco. A ordem não importa, como diz o comentário do módulo. Os testes unitários do foco no h1 e do foco que não volta ao Menu seguem verdes.
- Falta um teste do cancelamento ao desmontar. Como é uma linha de limpeza, não abri achado.

### O que entrou pelos A1 e A2 do UX
- **Mais sem hambúrguer.** O gatilho mostra o texto "Mais" e mantém o `aria-label="Mais opções"`. O nome acessível contém o texto visível, então o WCAG 2.5.3 continua atendido. Os testes seguem usando o seletor `abrir-mais`.
- **Gaveta pela direita.**
  - O `Dialog.Content` passou a usar `right-0 border-l` sem condição, e isso vale também para o Menu abaixo de 1024 px.
  - A spec diz "Lado esquerdo" para a gaveta compacta e média (`docs/ux/compatibilidade-mobile-tablet/02-propostas.md:96`), e o gatilho do Menu fica à esquerda (`AppShell.tsx:99-100`).
  - O UX registrou a regressão como A3, recomendado, na reverificação (`docs/ux/110-f10-shell-celular-revisao.md`).
  - Sigo o achado e a gravidade que o UX deu, porque a forma é dele. O desvio não quebra o caminho nem a acessibilidade, e a correção é uma condição por `mais`.
  - O A3 abaixo é o mesmo achado do UX, não um segundo.

### Escopo, tamanho e commit
- **Tamanho.** O delta de produção soma +21 −19 em 2 arquivos, mais as 19 linhas do `focoDeRota.ts`. Fica dentro do H1, e o commit corrige só os achados da volta.
- **Commit.** O `32917fb` (`fix(web): volta da F10a, Mais opções até 1360 px, foco único no h1 e gaveta pela direita`) segue Conventional Commits em português e traz o e2e junto do código.
- **Regras invioláveis.** O delta não toca cálculo, dado de pessoa nem credencial.

## Revalidação no head b111521 (E2.713)

Delta lido pelo `forge-check parecer delta`: intervalo `32917fb..b111521`, um commit (`fix(web): Menu abaixo de 1024 px volta a abrir pela esquerda (F10a)`), 2 arquivos no domínio, `web/src/app/NavegacaoGlobal.tsx` (+1 −1) e `web/src/app/shell.test.tsx` (+17). Git só leitura, sem `pnpm`.

### Ferramentas no delta
- `prettier --check` nos 2 arquivos: "All matched files use Prettier code style!"
- `eslint` nos 2 arquivos: rc=0.
- `vitest run --root web src/app/shell.test.tsx`: "Test Files 1 passed (1), Tests 23 passed (23)", com o caso novo.
- Sem PR ainda: o e2e e a suíte completa ficam para o CI do PR.

### A3: resolvido
- `NavegacaoGlobal.tsx:91` usa `mais ? 'right-0 border-l' : 'left-0 border-r'`: o Menu (abaixo de 1024 px, gatilho à esquerda) abre pela esquerda, como pede `02-propostas.md:96`, e o Mais opções (1024 a 1359 px) segue pela direita. A borda acompanha o lado, e `border-borda-controle` ficou fora da condição.
- As quatro classes aparecem literais no fonte, então o Tailwind as gera sem safelist.
- O teste novo (`shell.test.tsx:245`) abre as duas gavetas e exige `left-0 border-r` sem `right-0` nem `border-l` no Menu, e o inverso no Mais. O mutante natural, a classe sem condição do head anterior, deixa o Menu com `right-0` e reprova o teste.
- O QA mediu o Menu em x=0 e o Mais pela direita no navegador.
- **Tamanho e commit.** +1 −1 de produção; Conventional Commits em português, teste junto do código.

## Revalidação no head 21c6c88 (pedido 111, E2.14)

O `forge-check parecer delta` aponta o intervalo `b111521..21c6c88` e avisa que o merge de `852d3f0` "conta inteiro", porque procura `origin/develop`. Neste repositório o remoto é `gitlab-front`, e `852d3f0` é a ponta de `gitlab-front/develop` (`git rev-parse`). O que o merge trouxe é a develop do front, já revisada nos pareceres dela. Por isso li dois commits: o merge `53a868a` e o `21c6c88`. Git só leitura, sem `pnpm`.

### Merge da develop (53a868a)
- `git show --cc 53a868a` sai vazio. Nenhum trecho do resultado difere dos dois pais ao mesmo tempo, então a resolução não escreveu código novo.
- `git diff 852d3f0 53a868a` lista só os 12 arquivos da F10a (shell, gaveta, specs e documentos dela). Os specs da F9c e os outros da develop (`mob-aviso-navegador`, `mob-fundamentos-*`, `complementares`, `responsivo` e outros) ficaram iguais à develop.
- `mob-shell-celular.spec.ts`, `cabecalho-fonte-200.spec.ts`, `NavegacaoGlobal.tsx` e `AppShell.tsx` ficaram iguais ao lado da F10a (`f0da5dd`). O `shell.spec.ts` é a versão da develop, com a F6a, mais as 2 linhas da F10a (A11Y-14 a 1440 px), já revisadas acima.

### Rodapé e spec (21c6c88)
- **Rodapé.** `Rodape.tsx:19` passa de `flex gap-4` para `flex flex-wrap gap-x-4 gap-y-1`. A F6a acrescentou o terceiro link (Catálogo de métricas, `Rodape.tsx:26`). Com fonte a 200% em 375 px, os três links numa linha sem quebra estouravam a largura. O `div` pai já tinha `flex-wrap`. Agora a linha interna também quebra, e o espaço horizontal de antes fica igual. A mudança é de +1 −1, só de estilo.
- **SNO-001 não foi afrouxado.** `cabecalho-fonte-200.spec.ts` não mudou nos dois commits. Ele segue exigindo `scrollWidth` da página e do cabeçalho `<= clientWidth` (linhas 24 e 25) nas quatro rotas. Foi esse teste que pegou o estouro do rodapé, e o mutante natural (`flex` sem `flex-wrap`, o head anterior) o deixa vermelho.
- **Catálogo fora do menu segue a F6a.** O `cf1c36a` (F6a) tirou `/metricas` de `rotas.ts`, e o catálogo virou seção da Ajuda (`/ajuda#catalogo`). O spec agora espera os 5 destinos (`mob-shell-celular.spec.ts:115-121`), e nenhuma outra asserção saiu: altura até 64 px, nada de rolagem, Menu oculto e todos os itens na mesma linha. O Catálogo continua alcançável pelo rodapé e pela Ajuda, que o `complementares.spec.ts:118` cobre.
- **Ferramentas.** `prettier --check` nos 2 arquivos: "All matched files use Prettier code style!". `eslint` nos 2 arquivos: rc=0. Não rodei o Playwright, porque ele precisa de build e preview. Não há MR com CI do head, então o e2e e a suíte completa ficam para o CI.
- **Commit.** Os dois commits seguem Conventional Commits em português. O `21c6c88` traz o ajuste de spec junto do código. As regras invioláveis não são tocadas: não há cálculo, dado de pessoa nem credencial.

## Sondas

- S1 · tailwindcss 4.3.5 `build(['lg:max-[1359px]:block','min-[1360px]:block'])` · espera: `(width < 1360px)` e `(width >= 1360px)` · obtido: `(width < 1359px)` e `(width >= 1360px)`; nada cobre de 1359 a 1360 px (b043e3b)
- S2 · tailwindcss do projeto `build(['lg:max-[1360px]:block','min-[1360px]:block','lg:hidden'])` · espera: `(width >= 64rem)` com `(width < 1360px)` e `(width >= 1360px)` · obtido: `(width >= 64rem)` com `(width < 1360px)` e `(width >= 1360px)` (32917fb)