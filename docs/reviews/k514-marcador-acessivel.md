---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k514-marcador-acessivel
commit: ca16da8d2effbfe9650844ba4f1d1b319a49de19
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-514, parte K-510 da especificação 112-k508-k510 no front (E1.126)

Intervalo `ca18f58d..66b1aa7` do repositório do front (1 commit, `66b1aa7` `fix(web): anúncio que nomeia o botão, foco depois de Mostrar e alvo de 44 px na seção (K-514)`, 8 arquivos, +223 −24, cerca de 85 linhas de código fora de teste: dentro do teto H1). O `Revisar-sha` do brief (`5142dc61`) é do repositório do core; o `commit` acima é o head revisado do front. Especificação lida em `docs/ux/112-k508-k510.md` (worktree `k508-k510-ux`), CA-6 a CA-16.

Ferramentas: o brief dispensa o `pronto` e o pg; não há PR, então a suíte inteira fica para o CI do PR e este parecer não afirma CI verde. Rodado por mim no head, com 2 workers: `vitest run src/features/preferencias src/features/operacional/resumo src/features/percepcao`, 10 arquivos, 247 de 247 verdes. `forge-check docs` nesta worktree: rc=0 (aviso "base ilegível").

## O que conferi

- **Anúncio depois da renderização, sem duplicar a região viva.** Há uma só região `role="status"` (`ProvedorPainelPreferencias.tsx:262`). No modo marcador, `ocultar` não escreve o anúncio; grava `anuncio: base` no `foco.current`, e o efeito sobre `[ocultos]` (`:85-92`) foca e só então chama `setAnuncio` uma vez, com o nome lido do DOM já renderizado (`nomeDoBotaoParaVoltar`, `:46-50`). No modo `esconder` o anúncio continua síncrono, porque não depende do DOM. O nome vem do `textContent` do botão da seção (CA-9 exato, provado em `preferencias.test.tsx` K510-CA-6 com `Use ${botao.textContent} para voltar.`).
- **Alternar, popover e mostrar-todas não movem o foco.** O popover (`BotaoMetricas.tsx:44`) chama `alternar`, que usa o `mostrar` interno (`:217`), não o `mostrarNestaVisita`; `mostrarTodas` (`:218`) só chama `definir`. Nenhum dos dois grava `foco.current`. Provado para a caixa em `provedores.test.tsx` (K510-CA-13, o foco fica na caixa). `mostrarNestaVisita` (`:178`) só grava foco se o cartão estava oculto, então clique repetido não deixa foco pendente para a próxima mudança.
- **Destinos do foco (CA-10 a CA-13).** `visita`: título do cartão, depois `[data-numero-cartao]` no `dt` do `NumeroChave` (seletor próprio, como pediu o A2 do review E1.123), depois `h1`. `secao`: primeiro título restaurado, depois o cabeçalho guardado antes da renderização (`:211`, conferido com `isConnected`), depois `h1`. O seletor `[data-secao-cartoes="${ids.join(' ')}"]` usa o mesmo `cartoes.join(' ')` que `SecaoPainel.tsx:32` grava, então casa sempre.
- **44 px na seção (CA-14, CA-15).** `SecaoPainel.tsx:31-35` acrescenta as classes de ponteiro grosseiro; o `Botao` já traz `alvo` (`Botao.tsx:29`), que dá 24 px fino e 44 px grosseiro. As classes novas repetem o que `.alvo` faz (mesma leitura do review do K-477), mas o CA-14 as pede pelo nome; o teste afirma as duas e `alvo`.
- **FaixaAtencao.** O "Mostrar {codigo} nesta visita" da faixa (`FaixaAtencao.tsx:206`) chama `prefs.mostrar` e passa a mover o foco ao título do cartão. É aceitável e melhor que antes: o botão some da faixa quando o cartão volta, e sem destino o foco cairia no `body` (o mesmo motivo do CA-11 e do CA-13). Falta teste próprio: A1.
- **Mutante numa cópia.** `git archive 66b1aa7` numa pasta temporária, com `focar` sem o fallback `[data-numero-cartao]` no ramo `visita`: `resumo.test.tsx` (K-446 CA-8 e CA-9, que carrega o K510-CA-10) falha em `expect(rotulo).toHaveFocus()` (`:500`). Morto.
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura de BusinessMap com Acelerato.

## Revalidação (E1.143, head ca16da8)

Delta lido: `git diff 66b1aa7 ca16da8` (o head que aprovei no E1.126 contra o head novo). Fora os pareceres (`docs/qa/112-k514-marcador-acessivel.md` e este arquivo, do commit `ff35108`), o único arquivo mudado é `web/src/features/preferencias/provedores.test.tsx`, +7 linhas: o caso `K-514: Mostrar nesta visita de um cartão que já está visível não move o foco` (`:446-451`). Nada de produção mudou; a volta veio da cobertura de ramos (99,98%) do lote, e o caso cobre o ramo falso do `if (ocultos.has(id))` de `mostrarNestaVisita` (`ProvedorPainelPreferencias.tsx:179`).

- **O teste afirma algo.** `git archive ca16da8` numa pasta temporária, `vitest run --cache=false` só de `provedores.test.tsx`. Canário sem mutante: 18 de 18 verdes. Mutante com o `if` removido (`foco.current = { tipo: 'visita', id }` incondicional): 1 falha, exatamente o caso novo (`17 passed`, `1 failed`), em `toHaveFocus()` sobre `mostrar-o2`. Morto.
- O A1 segue recomendado, sem mudança: a volta não tocou a `FaixaAtencao`.

## Achados

- A1 (recomendado) web/src/components/ui/FaixaAtencao.tsx:206 · O Mostrar nesta visita da faixa passou a mover o foco ao título do cartão (comportamento correto, o botão some), sem teste: um caso com a faixa e o cartão na tela que afirme o foco no título depois do clique prende a regra.
