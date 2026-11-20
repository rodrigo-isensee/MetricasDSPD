---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-ocultar-lembrado
commit: ffa235aff87436763ca90aef98b8afc3a8b9581c
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: K-074 F2, Ocultar lembrado no padrão da pessoa (E2.591)

Intervalo `20efb8ef...b8acc01a` do repositório do front, um commit, `b8acc01` `feat(web): Ocultar do painel fica lembrado no padrão da pessoa (K-074 F2)`, 7 arquivos, +120 −12. Lido só com `git diff`, `git log` e `grep`, contra a linha F2 da seção 3 de `docs/ux/110-k074-k075-fatias.md` (worktree `k443-isencao-link`) e a nota da linha 128 da mesma fatia.

Ferramentas: não rodei `pnpm` (o brief não permite). O repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar, e a PQ do autor não veio no brief.

## O que conferi

- **Escopo.** O commit entrega a parte U1 da F2: o Ocultar do cartão grava no padrão local (`definirSalvos`, via `persistir` em `ProvedorPainelPreferencias.tsx:82`), o Mostrar do marcador e o Desfazer tiram do padrão, e o marcador diz "oculta no seu padrão" (`MarcadorOculto.tsx:5`, por `ocultoNoPadrao` em `PreferenciasPainel.ts:24`). A parte U2 da linha F2 (item "Marcadores de métricas ocultas: mostrar / esconder" nas Preferências) ficou fora, como F2b, por mudar o contrato de preferências (histórico do pedido, 2026-11-20 08:44). Ela precisa de cartão próprio antes de a F2 ser dada por pronta na fatia.
- **Tamanho.** Cerca de 30 linhas de código de produção, dentro do teto de 150.
- **Dado de pessoa.** Nada além do padrão local (`metricas-dspd:preferencias:v1`, só a lista de ids de cartão). A porta `FontePreferencias` não mudou, nada vai para a URL nem para a rede.
- **Ponto de atenção 1, testes que esperavam padrão vazio.** Em `preferencias.test.tsx:279` a asserção `localStorage == null` caiu porque a regra mudou: Ocultar agora grava. A troca deixou o teste mais forte, porque confere o texto "oculta no seu padrão", nega "nesta visita" e confere o conteúdo gravado. No PREF-11 (`e2e/tests/preferencias.spec.ts:114`) a asserção "nada no perfil" também caiu pela regra nova, e a gravação passou a ser coberta pelo `ocultar-lembrado-k074-f2.spec.ts` em duas telas. O PREF-11 ficou, porém, sem conferir que o Desfazer devolve o padrão vazio, e esse é o A3.
- **Ponto de atenção 2, Mostrar da visita.** O Mostrar de "Pede atenção" (`FaixaAtencao.tsx:185`, rótulo "Mostrar O3 nesta visita") e o do popover (`alternar`/`mostrar`) seguem só na visita: o cartão aparece, o marcador some e o padrão segue gravado. Isso não é defeito. O rótulo diz "nesta visita", a regra da fatia separa a caixa Métricas (ajuste da visita) do Ocultar/Mostrar do cartão (padrão), e na próxima visita o marcador volta dizendo "oculta no seu padrão", que é verdade. Há dois Mostrar sem "nesta visita" no rótulo que também só valem para a visita, e esse é o A2. O problema real nessa área é o A1: depois de um Mostrar da visita, o próximo Ocultar de qualquer cartão grava o recorte da visita no padrão.
- **A1, defeito provado por leitura do diff e pelo próprio teste novo.** `persistir` recebe `[...ocultos, id]` (Ocultar), `lista.filter(...)` (Mostrar no lugar) e, no Desfazer, a mesma `lista`. `ocultos`/`lista` são o recorte efetivo da visita (`ocultosNaVisita`, que é `visita[p] ?? salvos(p)`), não o padrão. Com ajuste de visita ativo, o padrão é sobrescrito pelo recorte inteiro. Há dois efeitos:
  1. **Promoção.** O que a caixa Métricas ocultou só na visita vai para o padrão no próximo Ocultar ou Mostrar do cartão. O teste novo consagra isso: em `provedores.test.tsx:144`, depois de `caixa-o3` (visita, `padrao-o3 = false`) e `mostrar-no-lugar-o2`, espera `{ operacional: { ocultar: ['o3'] } }`. Isso contradiz o título do próprio teste ("o ajuste da caixa Métricas segue só na visita") e faz o marcador de O3 passar a dizer "no seu padrão" sem a pessoa ter mandado.
  2. **Perda.** Com o padrão `[o5]`, a pessoa usa "Mostrar todas" (visita `[]`) ou o "Mostrar O5 nesta visita" da faixa e depois oculta O2: o padrão vira `[o2]` e o O5 sai do padrão para sempre, sem aviso. A fatia diz "até ela mandar mostrar", e ela não mandou.

  Correção sugerida: o padrão muda só pelo id em causa (`definirSalvos(painel, [...salvos, id])` no Ocultar, `salvos.filter(x => x !== id)` no Mostrar no lugar e no Desfazer), e o ajuste da visita, se existir, recebe a mesma mudança de um id (`definirNaVisita(painel, lista ± id)`) em vez de ser apagado. O teste da linha 144 passa a esperar `ocultar: []`, com O3 ainda oculto e `padrao-o3 = false`. Falta também um caso de perda: padrão `[o5]`, "Mostrar todas", Ocultar O2, e o esperado é o padrão `[o5, o2]`.
- **Regras invioláveis.** O diff não toca em cálculo, coleta, BM/AC nem credencial.
- **Commit.** Conventional Commits em português, com a fatia citada.

## Delta da volta única (E2.596, head 4485fdf)

Li só o delta: `forge-check parecer delta docs/reviews/110-f2-ocultar-lembrado.md`, intervalo `b8acc01a..4485fdf6`, os 7 arquivos do commit `4485fdf` (+83 −22), todos no domínio. Não rodei `pnpm` (o brief não permite), e o front não tem CI para citar.

- **A1, resolvido na forma pedida.** `persistirId(id, oculto)` (`ProvedorPainelPreferencias.tsx:84`) muda só o id em `salvos`. Quando a visita diverge do padrão (`haAjuste`, linha 88), muda o mesmo id na visita. Ocultar, Mostrar no lugar e Desfazer passam por ele. Promoção: `provedores.test.tsx:145` agora espera `ocultar: []`, `padrao-o3 = false` e 11 visíveis. Perda: o caso novo (`provedores.test.tsx:154`) espera o padrão `['o5', 'o2']`, `padrao-o5 = true` e 11 visíveis. Os dois efeitos do A1 têm teste.
- **A4, sobra do A1, que veio da minha própria sugestão.** O Desfazer não é o inverso do Ocultar quando o id já estava no padrão. Sequência: padrão `[o5]`, "Mostrar O5 nesta visita" na faixa (visita `[]`), Ocultar O5 (o padrão segue `[o5]` e a visita vira `[o5]`), Desfazer. Aí `lista == salvos`, `haAjuste` dá falso, o padrão vira `[]` e a visita volta a `null`. O O5 sai do padrão sem a pessoa mandar, que é o efeito "perda" do A1. Correção: o `Aviso` guarda o padrão e a visita de antes do Ocultar, e o Desfazer os restaura. Manter o id em `salvos` não basta, porque com `haAjuste` falso o O5 volta a se esconder. Teste: padrão `[o5]`, Mostrar O5 na visita, Ocultar O5, Desfazer. Espera o padrão `['o5']` e o O5 visível.
- **A3, resolvido.** O PREF-11 (`e2e/tests/preferencias.spec.ts:130-138`) lê o perfil depois do Desfazer e espera `ocultar ?? []` igual a `[]`. O `?? []` aceitaria um perfil ausente, mas nesse fluxo o Ocultar grava antes, então o teste ainda pega um padrão que não voltou ao vazio.
- **A2, sem mudança.** Segue recomendado e vira cartão depois do merge.
- **Troca de textos: nenhuma asserção enfraquecida.** As trocas em `ocultar-lembrado-k074-f2.spec.ts:22,29`, `preferencias.spec.ts:122`, `preferencias.test.tsx:273,280,326` e `percepcao.test.tsx:548` mudam só a string esperada e mantêm o mesmo matcher: `toHaveText`/`getByText` continuam exatos. O `not.toContainText('nesta visita')` ainda discrimina, porque o texto da visita agora é "só nesta visita". A regex `/\(O3\) · oculta/` casa com o texto novo. O `grep` não acha "no seu padrão" esperado em nenhum teste. A escolha do texto ("fica assim nas próximas visitas" / "só nesta visita") é do UX.

## Delta da segunda volta (E2.602, head b3fae28)

Li só o delta: `forge-check parecer delta docs/reviews/110-f2-ocultar-lembrado.md`, intervalo `4485fdf6..b3fae282`, o commit `b3fae28` (2 arquivos, +53 −3), os dois no domínio. Não rodei `pnpm` (o brief não permite) e o front não tem CI para citar.

- **A4, resolvido.** O `Aviso` guarda `salvosAntes` e `visitaAntes` (`ProvedorPainelPreferencias.tsx:146-152`, com `null` quando a visita não diverge do padrão), e o `desfazer` (linhas 199-206) restaura os dois sem passar por `persistirId`. Na sequência do A4 (padrão `[o5]`, Mostrar O5 na visita, Ocultar O5, Desfazer), o snapshot é padrão `[o5]` e visita `[]`. O padrão volta a `[o5]` e o O5 fica visível. O teste novo (`provedores.test.tsx:193-230`) faz essa sequência e espera o último `salvar` com `ocultar: ['o5']`, `padrao-o5 = true` e `oculto-o5 = false`. Com o `persistirId(id, false)` antigo no Desfazer, o padrão ficaria `[]` e o teste falharia, então ele discrimina.
- **A1, não reaberto.** O Ocultar e o Mostrar do marcador seguem por `persistirId`, que muda só o id, e só o Desfazer passou a usar o snapshot. O snapshot é o padrão de antes do próprio Ocultar, então o Desfazer em si não leva nada da visita ao padrão (promoção) nem tira nada do padrão (perda).
- **Dois Ocultar seguidos.** O segundo troca o `Aviso`, e o snapshot dele é lido na renderização seguinte ao primeiro (`salvos` e `lista` já têm o primeiro id). O Desfazer desfaz só o segundo, e o primeiro fica oculto e no padrão. É coerente com um aviso só na tela.
- **A5, estado velho restaurado.** O aviso dura 10 s (`MS_AVISO`) e nenhuma outra ação o fecha: só o `desfazer` e o timer chamam `setAviso(null)`. O Desfazer, porém, agora restaura o padrão e a visita inteiros, não só o id. Isso apaga qualquer mudança feita entre o Ocultar e o Desfazer. Sequência: padrão `[o5]`, Ocultar O2 (snapshot padrão `[o5]`, visita `null`), "Mostrar O5" do marcador (`MarcadorOculto.tsx:41`, `mostrarNoLugar`, e o padrão vira `[o2]`), Desfazer. O padrão volta a `[o5]`, e o O5 que a pessoa mandou mostrar no padrão se esconde de novo. O mesmo vale para a caixa Métricas ou o "Mostrar todas" nesse intervalo: a visita volta a `null` e o ajuste se perde. É o efeito "perda" do A1 por outro caminho. Correção (o autor escolhe): (a) fechar o aviso (`setAviso(null)`) em toda outra mudança de preferência do painel (`definir`, `mostrarNoLugar`, `usarMinhas`), para que o snapshot só exista enquanto é o estado atual; ou (b) no Desfazer, comparar o padrão e a visita atuais com o estado logo depois do Ocultar e, se divergirem, desfazer só o id. Teste: padrão `[o5]`, Ocultar O2, Mostrar O5 no marcador. Depois disso o Desfazer não existe mais (a), ou o padrão fica `[]` com O5 visível (b).
- **A6, regra duplicada.** O `haAjuste` está escrito igual nas linhas 91 e 146. Se as duas cópias divergirem, o snapshot e o `persistirId` discordam sobre haver ajuste. Vale uma função só (por exemplo, `divergeDoPadrao(lista, salvos)`).
- **A2, sem mudança.** Segue recomendado.

## Delta da terceira volta (E2.610, head c4dfddd, K-446)

Li só o delta: `forge-check parecer delta docs/reviews/110-f2-ocultar-lembrado.md`, intervalo `b3fae282..c4dfddd4`, o commit `c4dfddd` (9 arquivos, +147 −84), todos no domínio. Conferi o commit contra a decisão do K-446 (`docs/ux/110-k446-desfazer-e-mostrar.md` da worktree `k446-desfazer`, CA-1 a CA-9). Não rodei `pnpm` (o brief não permite) e o front não tem CI para citar.

- **A5, sumiu com o aviso.** Saíram `MS_AVISO`, o tipo `Aviso`, o estado `aviso`, o efeito do timer, `desfazer` e o bloco `aviso-desfazer` (`ProvedorPainelPreferencias.tsx`). O `grep` por `desfazer`, `aviso-desfazer`, `salvosAntes`, `visitaAntes` e `haAjuste` não acha nada no código de produção de `web/src`. Sem snapshot, não há estado velho a restaurar. O único caminho de volta é o Mostrar do marcador (`mostrarNoLugar`, linha 136), que passa por `persistirId` e muda só o id. A exceção da decisão (cartão no padrão que só aparecia na visita sai também do padrão) é a recomendação do UX, sujeita à validação do usuário, e tem teste (`provedores.test.tsx:191`, que espera `ocultar: []`).
- **A6, resolvido.** `divergeDoPadrao(lista, salvos)` (`ProvedorPainelPreferencias.tsx:32`) é a regra única. Com o snapshot fora, só o `persistirId` o usa (linha 78), e não sobra cópia que possa divergir.
- **A2, resolvido.** `AvisosCriterioOcultas.tsx:32` diz `Mostrar {codigo} nesta visita` (CA-6). O de `NumeroChave.tsx:57` já dizia "nesta visita" (`termos.ts:45`) e agora tem teste de regressão do nome exato (CA-8, `resumo.test.tsx:489`). Os dois Mostrar de visita levam `[@media(any-pointer:coarse)]:min-h-11` e `min-w-11` (CA-9), conferidos por `toHaveClass` nos dois testes. O do marcador também é conferido (`preferencias.test.tsx:334`).
- **PREF-11, mais forte, não mais fraco.** Antes, o teste conferia o Ocultar, o anúncio, o foco no Mostrar, a URL sem `ocultar`, o Desfazer, o foco no título e o padrão vazio. Agora mantém as mesmas asserções, com o Mostrar do marcador no lugar do Desfazer (o único caminho de volta que resta), e ganha duas asserções novas de ausência: `aviso-desfazer` e o botão "Desfazer" com contagem 0 (CA-1). O texto do anúncio é o exato do CA-3, com `toHaveText`. A leitura do padrão no fim (`ocultar ?? []` igual a `[]`) é a mesma do A3. Como o Ocultar grava antes, o teste ainda pega um padrão que não voltou ao vazio.
- **Um teste por CA.** CA-1 a CA-4 estão em `preferencias.test.tsx:320`, que pega a remoção logo após o clique. CA-5 está em `:384`, com relógio falso e 60 s. Sozinho, esse teste não pegaria o aviso antigo (que sumia aos 10 s), mas o CA-1 pega, e o CA-5 garante que o marcador não tem prazo. CA-6, CA-7 e CA-9 estão em `:455`: o padrão gravado fica intacto depois do Mostrar da visita, a nota some e, ao remontar, o marcador volta com "fica assim nas próximas visitas". CA-8 e CA-9 estão em `resumo.test.tsx:472`. Os dois e2e novos (`ocultar-lembrado-k074-f2.spec.ts:72` e `:87`) provam no navegador, com recarga, os dois efeitos do A1. Perda: padrão `[o5]`, Mostrar todas, Ocultar O3, padrão `['o5','o3']` e as duas ocultas depois da recarga. Promoção: O9 escondida só na visita, Ocultar O3, padrão `['o3']` e O9 visível depois da recarga.
- **Fora do pedido, sem efeito.** O "Tentar de novo" do `NumeroChave.tsx:85` também ganhou as classes de 44 px. O CA-9 não pede isso, mas é o mesmo componente e só aumenta o alvo de toque. Fica registrado, sem achado.
- **Observação para o UX, sem achado.** Depois do Mostrar do marcador, a região `role="status"` continua com o texto "O3 oculta...", porque `mostrarNoLugar` não limpa o `anuncio`. Isso vem de antes desta volta: o caminho do marcador já não limpava, e só o `desfazer` limpava. O que é anunciado não muda, mas o texto fica parado na região.
- **Tamanho.** No código de produção, cerca de +20 −50 linhas, dentro do teto.
- **Commit.** Conventional Commits em português, com o K-446 citado.

Parecer: **aprovado** no head `c4dfddd`. A5, A6 e A2 resolvidos, sem achado aberto.

## Delta da quarta volta (E2.708, head ffa235a, cobertura do MarcadorOculto)

Li só o delta: `forge-check parecer delta docs/reviews/110-f2-ocultar-lembrado.md`, intervalo `c4dfddd4..ffa235af`, dois arquivos no domínio: `web/src/features/percepcao/percepcao.test.tsx` (`dd4ba3f` e `507a145`, a formatação) e `web/src/components/ui/MarcadorOculto.test.tsx` (`ffa235a`, novo, 50 linhas). Nenhuma linha de produção mudou. Não rodei `pnpm` (o brief não permite) e o front não tem CI para citar.

- **Cobertura das linhas 6 e 36 do `MarcadorOculto.tsx`.** Linha 6 (`noPadrao ? ... : ...`): o teste da linha 35 do arquivo novo passa `true` e o da linha 44 passa `false`. Linha 36 (`prefs?.ocultoNoPadrao(...) ?? false`): com provedor, o `?.` chama a função (linhas 35 e 44); sem provedor (linha 51), `usePreferenciasPainel` devolve o `null` do `createContext` (`PreferenciasPainel.ts:38`), o `?.` dá `undefined` e o `??` cai no `false`. Os quatro lados saem só deste arquivo. O teste da linha 51 também passa pelo lado nulo do `prefs?.mostrarNoLugar` da linha 41, e o da linha 59 pelo lado com provedor, com `toHaveBeenCalledWith('pv1')`.
- **Afirmam o texto mostrado.** O nome acessível do `h3` é o texto do título, e as regex conferem o texto inteiro de cada ramo ("· oculta · fica assim nas próximas visitas" e "· oculta só nesta visita"). Trocar os dois ramos da linha 6 faz os dois testes falharem.
- **Não dependem de outra tela.** O arquivo monta só o `MarcadorOculto`, com um provedor falso do contexto, sem painel, rota nem `ProvedorPainelPreferencias`.
- **Teste sem asserção final.** O da linha 51 clica no Mostrar sem provedor e não afirma nada depois. Se o `?.` da linha 41 sair, o `TypeError` no handler sai como erro não tratado e o vitest reprova a execução. O teste discrimina, mas pelo efeito colateral, não por um `expect`. Fica registrado, sem achado.
- **`percepcao.test.tsx:548`.** O `getByText` exato passa a esperar o anúncio inteiro do CA-3, igual ao texto de produção (`ProvedorPainelPreferencias.tsx:131`). A asserção ficou mais forte. O `507a145` só quebra a linha.
- **Commits.** Conventional Commits em português, com a etapa citada.

Parecer: **aprovado** no head `ffa235a`. As linhas 6 e 36 do `MarcadorOculto.tsx` têm os dois lados cobertos pelo teste próprio. O A7 é recomendado e vira cartão depois do merge.

## Achados

- A7 (recomendado) web/src/components/ui/MarcadorOculto.test.tsx:26 · `as unknown as PreferenciasPainel` é escape de tipo sem comentário. Escreva um comentário dizendo que o falso só implementa o que o marcador lê, ou monte o falso completo do tipo.
