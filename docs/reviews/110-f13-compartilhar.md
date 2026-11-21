---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-compartilhar
commit: e0a5a38e3335cb162081ced6f9960d88a2397fcd
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: F13 do K-074, botão "Compartilhar" com a folha nativa (E2.677)

Intervalo `03cae44...ed41646` do repositório do front. Um commit, `ed41646` `feat(web): F13 botão Compartilhar com a folha nativa no toque (MOB-CA-22)`, 3 arquivos, +162 −5. Li só com `git diff`, `git log` e `grep`. A referência é a linha F13 da seção 3 de `docs/ux/110-k074-k075-fatias.md` (linha 69), lida na worktree `k443-isencao-link`.

Ferramentas: não rodei `pnpm` (o brief não permite). Rodei os binários do repositório, só leitura, sobre os 3 arquivos do diff. `node_modules/.bin/prettier --check` deu "All matched files use Prettier code style!" (rc=0) e `node_modules/.bin/eslint` deu rc=0. Também rodei o teste novo com a cobertura restrita ao componente, com o relatório em `$TMPDIR`: `vitest run src/components/ui/componentes.test.tsx --coverage.include=src/components/ui/CabecalhoPainel.tsx`. Deu 55 testes verdes e cobertura de ramos de 96,29% (26/27), com a linha 67 descoberta. Não rodei o Playwright. Não há PR nem CI do head para citar.

## O que conferi

- **Com `navigator.share`, a folha nativa abre com a URL sem `mock`.** `copiar()` monta a URL a partir de `window.location.href`, apaga `mock` antes de decidir o caminho e passa `{ title: titulo, url }` ao `navigator.share`. O teste unitário e o e2e (`compartilhar-f13.spec.ts:36`) conferem a ausência de `mock`. O e2e também confere que `cadencia` se mantém.
- **Dado de pessoa.** A URL é a da visão atual, sem `mock`: os filtros da tela, os mesmos do "Copiar link" de antes. O `title` é o título do painel. Nada de pessoa entra nem no `title` nem na `url`.
- **`AbortError` não mostra nada.** O `catch` retorna sem `setAviso` e sem `setManual` (`CabecalhoPainel.tsx:67`). O unitário e o e2e provam que não aparece aviso, campo nem `alert`.
- **Outra falha cai no "Copiar link".** Lendo o código, a falha que não é `AbortError` sai do `catch` e segue para `navigator.clipboard.writeText`, com o campo manual como reserva. Nenhum teste prova esse caminho (A1).
- **Sem `navigator.share`, fica o "Copiar link" de hoje.** O rótulo "Copiar link" e o complemento " desta visão" (`sr-only sm:not-sr-only`) continuam iguais. O botão "Compartilhar" não aparece, e o unitário e o e2e conferem isso.
- **"Link copiado" por 5 s.** O texto do botão troca para "Link copiado" enquanto `aviso` está preenchido. O `useEffect` já existente põe um `setTimeout` de 5000 ms e o limpa no retorno (`clearTimeout`), tanto ao desmontar quanto quando `aviso` muda. O timer é limpo. O unitário avança 5100 ms com relógio falso e vê o rótulo voltar.
- **Nada da F7b desfeito.** A F7b (`d05d018...03cae44`) não toca `CabecalhoPainel.tsx`, e o diff da F13 só mexe em `copiar()`, no rótulo do botão e no comentário da prop. `componentes.test.tsx` só ganha o bloco `MOB-CA-22` e o import de `beforeEach`. O `pushState` do bloco novo usa a mesma URL do teste vizinho (linha 152), então não cria estado novo entre testes.
- **Regras invioláveis.** O diff não toca cálculo, credencial nem mistura de BusinessMap com Acelerato.
- **Tamanho.** São cerca de 25 linhas de produção, num comportamento só, dentro do H1.
- **Commit.** Segue Conventional Commits em português e cita o critério.

Na primeira rodada (head `ed41646`, reprovado) os achados eram A1 (bloqueante, falha que não é AbortError sem teste, ramos 26/27) e A2 (recomendado, "Compartilhar" também no mouse do desktop). Os dois estão resolvidos no delta abaixo.

## Delta da volta (E2.691)

Delta lido: `forge-check parecer delta docs/reviews/110-f13-compartilhar.md`, intervalo `ed41646..e0a5a38`, 3 arquivos no domínio (`e2e/tests/compartilhar-f13.spec.ts`, `web/src/components/ui/CabecalhoPainel.tsx`, `web/src/components/ui/componentes.test.tsx`). Revisei só `git show HEAD` (`e0a5a38` `fix(web): F13 Compartilhar só no toque, aviso e foco no campo manual (review A1/A2, UX A1-A5)`, +116 −12).

Ferramentas, sem `pnpm`, binários do repositório sobre os 3 arquivos: `prettier --check` deu "All matched files use Prettier code style!" (rc=0); `eslint` deu rc=0; `vitest run src/components/ui/componentes.test.tsx --coverage.include=src/components/ui/CabecalhoPainel.tsx` deu 58 testes verdes e "Branches : 100% ( 30/30 )", "Statements : 100% ( 33/33 )". Não rodei o Playwright; não há PR nem CI do head para citar, e o e2e fica com o CI do PR.

- **A1 resolvido.** O teste "folha rejeitada por erro que não é AbortError" rejeita `share` com `Error('falhou')`, confere `writeText` com a URL sem `mock`, o rótulo "Link copiado" e o status. Ramos do `CabecalhoPainel` em 100% (30/30), antes 26/27.
- **A2 resolvido.** `podeCompartilhar` exige `navigator.share` e `matchMedia('(pointer: coarse)')` (`CabecalhoPainel.tsx:58-61`). O curto-circuito só chama `matchMedia` quando `share` existe. O unitário "sem toque (mouse)" e o e2e "F13 no mouse, 1280x800 sem toque" provam que no mouse fica "Copiar link"; os unitários restauram `window.matchMedia` no `afterEach`. Os e2e de toque dependem de o Chromium casar `pointer: coarse` com `hasTouch: true`: confirmar no CI do PR.
- **UX A2 a A5.** Aviso "Não foi possível copiar. Copie o endereço abaixo." com `role="status"` junto do campo manual; o campo recebe foco e seleção por `focus()` + `setSelectionRange` (o comentário explica o iOS), com teste de foco e de `selectionStart`/`selectionEnd`; "Fechar" dispensa o campo (unitário e e2e); o status "Link copiado." virou `sr-only`, e o texto visível fica no rótulo do botão. Os dois `role="status"` não têm texto ao mesmo tempo: a falha não chama `setAviso`.
- **Tamanho e commit.** Cerca de 25 linhas de produção a mais, mesmo comportamento; Conventional Commits em português, cita os achados.

## Achados

- A3 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:136 · o `<p role="status">` nasce já com o texto, junto do campo; leitores de tela costumam não anunciar região viva inserida com conteúdo, e o foco vai ao campo. Pôr a mensagem no status `sr-only` existente (linha 131) ou manter o `<p>` montado e vazio. Confirmar com a UX.
