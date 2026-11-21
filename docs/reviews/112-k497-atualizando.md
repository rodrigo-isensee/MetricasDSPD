---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k497-atualizando
commit: 96867ae1a3e6f713e4629e8d401ae23490ce96ef
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-497, recomendados do K-450 no painel (E1.130)

Diff lido: `dfcc8cd...bdcaf3a` (5 arquivos, +41 −4; cerca de 20 linhas de código fora testes, dentro do teto H1). Sem PR para a branch: a suíte inteira, o pronto e o e2e ficam para o CI do PR; este parecer não afirma CI verde. Rodei o vitest das pastas tocadas com 2 workers: `npx vitest run --maxWorkers=2 src/components/ui src/features/coleta` → 15 arquivos, 240/240 verdes. O e2e foi lido, não rodado.

## O que o brief pede conferir

- **Texto novo sem duplicar o anúncio:** o `Atualizando...` entra dentro do bloco `atualizando-barra-*`, que segue `aria-hidden="true"` (CartaoMetrica.tsx:418-428). O estado continua anunciado só pelo `anuncio-painel` ("Atualizando painel") e pelo `aria-busy` do cartão; o teste confere os dois e o texto novo. A constante `TEXTO_ATUALIZANDO` (CartaoMetrica.tsx:140) é a mesma do cartão recolhido (:155). O trilho mantém `motion-reduce:animate-none`, com teste.
- **Rótulo com 1, 2 e 3 ou mais:** com 1 item o grupo não chama `rotuloGrupoAvisos` (ContextoPainel.tsx:188 mostra a faixa direta; a reserva só usa o rótulo com `reserva.length >= 2`, :173). Com 2, `a e b` como antes (teste K-450); com 3 ou mais, `a, b e c`, com e sem palavra comum (teste K-497). Correto.
- **Asserção do e2e:** `__segurados.length > 0` logo depois de a barra aparecer, com mensagem que aponta a causa (o `esperar` do mock deixou de passar o resolve nativo). Se o mock mudar e a resposta não for retida, a barra ainda pode surgir entre 150 e 400 ms, e a asserção falha com a mensagem clara em vez de um tempo esgotado no `toBeVisible` pós-axe. O e2e também afirma o texto na barra.

## Mutantes (cópia por `git archive bdcaf3a` em pasta temporária; a worktree não foi tocada)

- `itens.length > 99` no lugar de `> 2` em ContextoPainel.tsx:143 → cai "K-497: com três ou mais resumos o rótulo sai a, b e c" (1 falha, 10 verdes).
- sem o `<span>{TEXTO_ATUALIZANDO}</span>` em CartaoMetrica.tsx:427 → cai "atualizando: o painel anuncia e a barra de atualização só aparece se passar de 150 ms" (1 falha, 61 verdes).

## Checklist (leitura)

Escopo igual aos dois recomendados do K-450 (review A2) e ao texto pedido pela UX, sem extra. Sem regra inviolável tocada (só apresentação). Nomes claros, sem duplicação do texto. A troca de `absolute inset-x-0 top-0` por bloco no fluxo desloca o corpo uns 20 px só em atualização lenta: decisão visual declarada pelo autor, fica com a revisão da UX (E1.132). `forge-check docs` na worktree: rc=0 (aviso "base ilegível; estrito só no forge-check pr").

## Revalidação (E1.134): delta `bdcaf3a..96867ae`

Lido só o delta de código do commit `96867ae` (3 arquivos, +71 −11; cerca de 14 linhas de código fora testes). O outro commit do intervalo, `6d46482`, só traz os pareceres. O A1 da primeira rodada (comentários) está resolvido: CartaoMetrica.tsx:226-227 e o cabeçalho do e2e (:5-6) agora descrevem o selo na linha dos selos e o trilho de 2 px fora do fluxo.

- **Selo:** o `Atualizando...` saiu do corpo e virou `<span aria-hidden="true">` na linha `selos-*` (CartaoMetrica.tsx:321-329), só com o cartão aberto e `demora`. Usa a mesma constante `TEXTO_ATUALIZANDO` (:140). O anúncio continua só no `anuncio-painel` e no `aria-busy`.
- **Trilho:** voltou a `absolute inset-x-0 top-0 h-0.5` com `motion-reduce:animate-none` (:427-431), dentro de `div.relative` (:426), o mesmo pai de antes do bdcaf3a.
- **Testes:** o unitário confere o selo dentro de `selos-O3`, os dois `aria-hidden` e o `absolute` do trilho. O e2e novo, com `reducedMotion: 'reduce'`, compara a altura do primeiro cartão antes e durante a atualização, com a mesma retenção e a mesma mensagem de causa do e2e do K-450. Li o e2e sem rodar; ele fica para o CI do PR.
- **Nada mais mudou:** fora esses três arquivos, o delta só tem os pareceres.

Rodado: `npx vitest run --maxWorkers=2 src/components/ui/componentes.test.tsx` → 62/62 verdes. Mutante (cópia por `git archive 96867ae` em pasta temporária): trilho de volta ao fluxo (`mt-1 h-0.5` no lugar de `absolute inset-x-0 top-0 h-0.5`) → cai "atualizando: o painel anuncia e a barra de atualização só aparece se passar de 150 ms" (1 falha, 61 verdes). `forge-check docs` na worktree: rc=0.

Resultado: **aprovado** no head `96867ae`. A aprovação final depende do CI do PR todo verde, e2e incluso.

## Achados

- A1 (recomendado) web/src/components/ui/CartaoMetrica.tsx:226 · O comentário ainda diz "barra fina no topo do corpo"; agora é trilho mais o texto Atualizando... no fluxo, abaixo do topo. O mesmo vale para o cabeçalho de e2e/tests/atualizando-contraste-k450.spec.ts:5. Resolvido em 96867ae.
- A2 (recomendado) web/src/components/ui/CartaoMetrica.tsx:303 · A linha dos selos é `flex-wrap`: num cartão estreito ou com muitos selos, o selo novo pode quebrar a linha e empurrar o corpo, contra o comentário de :226. O e2e mede só o primeiro cartão; vale um caso com mais selos ou largura menor.
- A3 (recomendado) e2e/tests/atualizando-contraste-k450.spec.ts:25 · O `addInitScript` que segura o `setTimeout` do mock repete quase igual o de :70; extrair um auxiliar no arquivo evita que os dois divirjam.
