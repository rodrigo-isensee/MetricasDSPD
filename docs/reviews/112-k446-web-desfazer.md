---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k446-web-desfazer
commit: 2f4b52d69c1c1cc6c1473e13703041620b0d2320
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-446 (decisão 2) e K-504 no web do back (E1.102)

**Veredito: aprovado** no head `2f4b52d` (revalidação abaixo). Na primeira rodada, em `8530026`, foi reprovado por um bloqueante (A1), já resolvido.

Escopo: `dc0ccf1` (K-446 decisão 2) e `8530026` (K-504) sobre a base `da6fc4b`. São 12 arquivos, com 264 linhas a mais e 96 a menos. Fonte da especificação: `docs/ux/110-k446-desfazer-e-mostrar.md` (CA-1 a CA-9). Referência do front: commits `3ef89a8` e `c580e9e` em `front-k465`, só leitura.

## Ferramentas (citadas)

- Vitest das pastas tocadas, com 2 workers (`npx vitest run --maxWorkers=2` em `MarcadorOculto.test.tsx`, `features/preferencias`, `features/percepcao` e `features/operacional/resumo`), no head `8530026`: **10 arquivos e 198 testes passaram**.
- O pronto, o pg e o E2E não rodaram aqui, como o brief manda. A suíte inteira, com o E2E (PREF-11 reescrito), fica para o CI do PR.

## Porta contra o front (`c580e9e`)

Comparei arquivo a arquivo com `diff` entre `c580e9e` e o head:

- `MarcadorOculto.test.tsx`: idêntico.
- `ProvedorPainelPreferencias.tsx`, `SecaoPainel.tsx` e `AvisosCriterioOcultas.tsx`: diferem só nos caminhos de import (barril `@/components/ui` no back). A lógica é igual: `persistirId`, `divergeDoPadrao`, foco `mostrar`/`id` e queda para `data-secao-cartoes` e depois para o `h1`.
- `PreferenciasPainel.ts`: difere só nos comentários. Os do back estão mais certos ("grava no padrão", "leva o foco ao Mostrar do marcador"), e o comentário do front ainda diz "próximo título".
- `MarcadorOculto.tsx`: **diverge** no botão Mostrar, que perdeu as classes de toque grosso (A1).
- `NumeroChave.tsx`: o back tem outra base de código. Ali o rótulo já era "Mostrar {codigo} nesta visita", e o front usa `TEXTO_RESUMO`. A porta acrescenta só as classes do CA-9, que é o pedido da decisão 2. O `resumo.test.tsx:461` já trava o rótulo com "nesta visita" (é o CA-8 adaptado ao texto do back).

## Pontos do brief

- **Preferência só na chave existente, sem dado de pessoa:** sim. Ocultar e Mostrar gravam por `definirSalvos(painel, ids)` (`ProvedorPreferencias.tsx:115`), que já existia. O que se grava são ids de cartão. Não entra chave nova, nada vai para a URL (o PREF-11 afirma isso) e não se grava nenhum dado de pessoa.
- **Nenhum timer sobrou:** `MS_AVISO`, `Aviso`, o estado `aviso`, o `setTimeout`, `desfazer` e o bloco `fixed bottom-4` saíram. O `grep` por `MS_AVISO|aviso-desfazer|setTimeout|Desfazer` fora dos testes em `features/preferencias`, `MarcadorOculto.tsx` e `PreferenciasPainel.ts` não acha nada. O CA-5 é provado por comportamento: relógio falso, 60 s, e o marcador e o Mostrar continuam na tela.
- **E2E só no PREF-11:** sim. O diff de `e2e/` é só o PREF-11 de `preferencias.spec.ts`. O `ocultar-lembrado-k074-f2.spec.ts` do front não foi portado, e isso está fora deste item.
- **Testes:** CA-1 a CA-5 e CA-7 estão cobertos em `preferencias.test.tsx`. CA-4 é coberto sem mexer nos outros ocultos (`o9` fica). O caso "não promover ao padrão o que só a visita escondeu" está em `provedores.test.tsx`. CA-6 também está coberto. Não vi teste do foco quando o último cartão da seção é ocultado (cai em `data-secao-cartoes`). O front também não o tem, então não é achado deste item.
- A exceção do A2 (o Mostrar do marcador tira do padrão o que já estava salvo) é decisão de produto pendente de validação do usuário, como está na especificação. O código segue a recomendação da UX.

## Achados

- A1 (bloqueante) web/src/components/ui/MarcadorOculto.tsx:43 · O botão Mostrar do marcador ficou só com `alvo` (44 px só abaixo de 768 px). O CA-9 pede 44x44 com ponteiro grosseiro em qualquer largura nos três Mostrar, e o front tem `[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11` desde `3ef89a8`. Recoloque as duas classes.

## Revalidação (E1.116, volta única)

Delta lido: `forge-check parecer delta`, intervalo `8530026..2f4b52d`. No domínio entram `FaixaAtencao.tsx`, `MarcadorOculto.tsx`, `MarcadorOculto.test.tsx` e `preferencias.test.tsx`. Os pareceres de QA e UX que estão no intervalo ficam fora do domínio. O que já li em `8530026` e não está no delta não reli.

- **A1 resolvido:** `MarcadorOculto.tsx:43` voltou a ter `[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11`, igual ao front. O Mostrar nesta visita da `FaixaAtencao.tsx:180` ganhou as mesmas classes, e o de `AvisosCriterioOcultas.tsx:28` já as tinha. Agora os três Mostrar do CA-9 estão alinhados.
- **Testes novos:** `MarcadorOculto.test.tsx` e os dois casos de `preferencias.test.tsx` conferem as duas classes nos três Mostrar. O caso novo de foco (ocultar o último cartão visível da seção leva o foco a "Mostrar métricas da seção") cobre a lacuna que eu tinha anotado sem achado.
- **Mutantes (rodados aqui, o autor não os rodou):** restaurei cada arquivo com `git show HEAD:<caminho>`.
  - Tirar as classes de `MarcadorOculto.tsx:43` derruba o teste CA-9 do `MarcadorOculto.test.tsx` (1 falha, 4 passam).
  - Tirar as classes de `FaixaAtencao.tsx:180` derruba o teste de "Pede atenção" em `preferencias.test.tsx` (1 falha, 40 passam).
  - Trocar o seletor `data-secao-cartoes` em `ProvedorPainelPreferencias.tsx:22` derruba o teste novo de foco.
  - Os três mutantes morreram.
- **Vitest das pastas tocadas**, com 2 workers (`MarcadorOculto.test.tsx` e `features/preferencias`), no head `2f4b52d`: **4 arquivos e 62 testes passaram**.
- O pronto, o pg e o E2E não rodaram aqui, como o brief manda. A suíte inteira fica para o CI do PR.
