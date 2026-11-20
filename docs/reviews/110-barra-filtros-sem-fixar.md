---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-barra-filtros-sem-fixar
commit: 486c4acb114c421894f6c0aa595b9b44c6c6a283
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: barra de filtros sem fixação no front, decisão do dono 048-03 = A (E2.509)

Intervalo `gitlab-front/develop...97b64be4` do repositório do front (merge-base `2390e8a0`, igual à ponta local de `gitlab-front/develop`; o `git fetch` não alcança o remoto pela rede da sessão, então a base é a ref local). Um commit, `97b64be` `fix(web): barra de filtros rola com a página, fixos só cabeçalho e índice (decisão do dono 048-03 = A)`, 6 arquivos, +28 −22. Lido só com `git diff`, `git show` e `git grep`. A referência é a correção original do repositório do back, `d1df428b` (com `1451778d`, o teste de `tokens.css` da volta 3 do QA), lida com `git show`.

Ferramentas: não rodei `pnpm` (o brief não permite). O repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar. A prova `PQ` do autor não veio no brief, e a suíte do item não foi medida por mim.

## O que conferi

- **Decisão 048-03 = A no código.** `web/src/features/filtros/BarraFiltros.tsx:259` sai sem `md:sticky md:top-[var(--h-cabecalho)]`, e a chamada `useAlturaCss(barra, '--h-filtros')` e o import somem. O `ref={barra}` segue em uso pelo foco da folha. O comentário do componente e o do invólucro `contents` foram reescritos para a regra nova. Isso bate com `d1df428b`.
- **Índice.** `web/src/features/operacional/IndiceDeSecoes.tsx:42`: com `fixo`, o top é `md:top-[var(--h-cabecalho)]`, sem `--h-filtros`. A estrutura do front é outra: usa classes, não `style.top`, e não tem `rootMargin` medido. Por isso os trechos de `rootMargin` e de `cobertura.test.tsx` do back não têm onde entrar, e a adaptação está certa.
- **tokens.css.** `--h-filtros: 0rem` sai de `:root`, e o `scroll-padding-top` de 768 px para cima (`web/src/styles/tokens.css:116`) soma só `--h-cabecalho`, `--h-indice` e a folga. O comentário foi ajustado. `git grep h-filtros HEAD` fora de `docs/` acha só as duas negações do teste do índice: nenhum leitor ficou órfão.
- **Testes de componente.** `filtros-componentes.test.tsx` traz o mesmo caso do back (`className` sem `sticky`), e `indice.test.tsx:32` troca a asserção para `md:top-[var(--h-cabecalho)]` e nega `--h-filtros`. Os dois quebram se a correção for revertida, ou seja, se `md:sticky` voltar à barra ou se o `calc(... + var(--h-filtros))` voltar ao índice.
- **e2e `responsivo.spec.ts`.** A asserção nova `posicao != 'sticky'` é a guarda da 048-03 no navegador, e a `bTop >= hBottom - 1` precisa mesmo medir com a página no topo, porque uma barra que rola fica atrás do cabeçalho fixo depois da rolagem. Só que o diff tirou também a rolagem (`mouse.wheel(0, 600)`) e a asserção `scrollY > 0`, que antes vinham antes do passo de foco (linhas 68 a 74). Sem elas, o foco no botão `periodo` acontece com a página no topo, onde a `bTop >= hBottom` já garante que ele está à vista. A verificação de 2.4.11 virou redundante e não exercita mais o caso que a decisão cria: a pessoa rola para baixo e volta à barra por Tab, e o `scroll-padding-top` tem de tirar o botão de trás do cabeçalho fixo. Esse é o A1.
- **Regras invioláveis.** O diff não toca em cálculo, dado de pessoa, credencial nem mistura de BM com AC. Tamanho: cerca de 10 linhas de código, um comportamento.
- **Commit.** Conventional Commits em português, com a decisão citada na mensagem.

## Rodada anterior (head 97b64be4, reprovado)

Reprovado só pelo A1. A correção da barra, do índice e dos tokens já estava certa e fiel à 048-03 = A e a `d1df428b`.

- A1 (era bloqueante), em `e2e/tests/responsivo.spec.ts:68`: a rolagem e o `scrollY > 0` tinham saído, e o foco em `periodo` passava a ocorrer no topo da página. Resolvido em `486c4acb`.
- A2 (era recomendado), em `web/src/styles/tokens.css:116`: nenhum teste de unidade guardava o `scroll-padding-top` sem `--h-filtros`. Resolvido em `486c4acb`.

## Revalidação (E2.518), delta `97b64be4..486c4acb`

Li só a saída de `forge-check parecer delta docs/reviews/110-barra-filtros-sem-fixar.md`: intervalo `97b64be4..486c4acb`, dois arquivos no domínio, `e2e/tests/responsivo.spec.ts` (+75 −5) e `web/src/styles/tokens.test.ts` (+22). Um commit, `486c4ac` `test(web): e2e da barra com rolagem e foco, e scroll-padding sem --h-filtros (048-03 = A)`, só de teste; o código de produção não mudou. Conferi três seletores fora do diff, com `grep`: `nav[aria-label="Ir para"]` (`IndiceDeSecoes.tsx:41`), o `header` de `AppShell.tsx:100` com `md:sticky md:top-0` e o bloco `@media (min-width: 48rem) { html {` de `tokens.css:114`.

- **A1, resolvido.** O A7 mede a geometria com a página no topo, como antes (`posicao != sticky` e `bTop >= hBottom - 1`, sem mudança). Em seguida rola 600 px, confere `scrollY > 0` por `expect.poll`, foca `periodo` e confere que o botão não fica coberto (`elementFromPoint`). Há uma asserção nova: o topo do foco fica em `fimDosFixos - 1` ou abaixo, sendo `fimDosFixos` o maior `bottom` entre o `header` e o índice com `position: sticky`. No Operacional, só o cabeçalho conta. Assim o caso da 048-03 (rolar e voltar por Tab) fica coberto, e mais estrito do que na versão do back.
- **Testes e2e novos.** `048-03 ... em 1280/375 px` confere que a barra não é sticky e que, depois de rolar 900 px, sai inteira da tela (`bottom <= 0`). A 375 px o contêiner `barra-filtros` continua visível por causa do botão `abrir-filtros` (`md:hidden`), então o `boundingBox()` não volta nulo. No Apontamento a 1280 px, o teste intercepta a rota com a mesma regex e a mesma fixture `base` de `apontamento-qa.spec.ts` e confere que o índice é `sticky` e fica a até 1 px do fim do cabeçalho depois de rolar 1500 px. Isso guarda o `md:top-[var(--h-cabecalho)]` sem `--h-filtros`.
- **A2, resolvido.** Há dois casos novos em `tokens.test.ts`. O primeiro extrai o `scroll-padding-top` do `html` dentro de `@media (min-width: 48rem)` e exige `var(--h-cabecalho)` e `var(--h-indice)`, sem `--h-filtros`. O segundo exige que `--h-filtros` não apareça em `tokens.css`. A regex bate com `tokens.css:114-116`, e as asserções `not.toBeNull` fazem o teste falhar se o bloco sumir. Os dois quebram se `--h-filtros` voltar.
- **Nenhuma asserção ficou mais fraca.** As cinco `-` do diff são a troca de `coberto` pelo objeto `foco` (com a mesma condição, e a asserção agora tem mensagem) e o comentário. Nenhum `expect` saiu.

Ferramentas: não rodei `pnpm` nem Playwright (o brief não permite). O repositório do front não tem CI com jobs, então não há CI de head para citar, e a suíte fica com a PQ do autor e com o QA.

## Parecer

Aprovado no head `486c4acb`. O A1 e o A2 foram resolvidos no delta, e nenhuma asserção ficou mais fraca.
