# F2 do K-074 · Revisão de UX do "Ocultar lembrado" (E2.593)

Data: 2026-11-20. Autor: ux-designer. Branch `feature/ux-ocultar-lembrado` do front, head informado pelo brief: b8acc01 (não confirmei o sha; sem Bash). Só leitura. Tudo abaixo é `lido` (código), nada `medido`.

Arquivos lidos: `web/src/components/ui/MarcadorOculto.tsx`, `components/ui/PreferenciasPainel.ts`, `features/preferencias/ProvedorPainelPreferencias.tsx`, mais `ProvedorPreferencias.tsx` (trecho de `ocultosNaVisita` e `definirSalvos`) e `FaixaAtencao.tsx` (rótulo do Mostrar). Contra: linha F2 e seção 2 (linhas 29 e 30) de `docs/ux/110-k074-k075-fatias.md`.

## Veredito

Aprovado com ressalvas: 1 achado recomendado de alto impacto (A1) e 2 recomendados de texto (A2, A3). Nenhum bloqueante. A F2b pode ficar para depois, com condição (pergunta 4).

## 1. O texto "no seu padrão" e "nesta visita" é claro para quem não programa?

Em parte.
- "nesta visita" (MarcadorOculto.tsx:5) é claro: linguagem do dia a dia, e o botão "Mostrar" ao lado diz o que fazer.
- "no seu padrão" é o termo menos claro. "Padrão" é palavra de configuração; sozinha no marcador ("Idade do trabalho (O2) · oculta no seu padrão") não diz o que acontece na próxima visita, nem onde isso foi gravado. Quem não programa lê "padrão" como "o original do sistema", o oposto do pretendido (a escolha dela). Proposta de microcopy: "oculta · fica assim nas próximas visitas" e, no outro caso, "oculta só nesta visita". Diz o efeito, não o mecanismo, e os dois textos ficam simétricos.
- O marcador é um `h3` com "oculta no seu padrão"; ao navegar por títulos o leitor de tela lê a frase inteira, o que é bom, desde que o texto seja o reformulado.

## 2. A pessoa entende que o Ocultar agora é lembrado?

Só depois do fato, e só se ler o marcador. No momento da ação não há aviso:
- O anúncio e o aviso de Desfazer dizem apenas "O2 oculta. 5 de 6 métricas visíveis." (ProvedorPainelPreferencias.tsx:133-138). Nada sobre "da próxima vez também".
- Quem ocultou "para ver melhor agora" descobre na visita seguinte que a métrica continua escondida. O marcador no lugar mitiga (ela vê onde está e clica Mostrar), por isso não é bloqueante.
- A mudança é de comportamento (antes valia só na visita); é o tipo de mudança que merece uma frase na primeira ocorrência, ou no próprio aviso: "O2 oculta. Fica assim nas próximas visitas. 5 de 6 métricas visíveis."
- O aviso flutuante de 10 s (linha 32 e 70-74) segue no código, embora a F1 previsse o fim dele (WCAG 2.2.1). Não é escopo da F2, e o "Mostrar" do marcador é o caminho equivalente permanente; registro só para o tech lead conferir se a F1 foi para a develop assim de propósito.

## 3. O "Mostrar" da faixa Pede atenção (vale só na visita, padrão segue gravado)

Está certo manter. Motivos: o rótulo já diz "Mostrar {código} nesta visita" (FaixaAtencao.tsx:188), então a promessa é honesta; a pessoa quer ver um alerta agora sem desfazer a escolha de longo prazo; tirar do padrão a um clique de "ver o alerta" apagaria a preferência sem ela pedir (surpresa, e contra "prevenção de erros"). Manter também respeita a regra de que a faixa nunca depende do recorte.

Porém há um defeito de coerência por baixo (A1): o estado da visita é promovido ao padrão em outra ação.

- `ocultar` e `mostrarNoLugar` chamam `persistir(...)` com a lista da visita (`ocultos`/`lista`, que vem de `ocultosNaVisita`), não com a lista gravada (`salvos`) (linhas 139, 144, 189). `persistir` grava essa lista como padrão e zera o ajuste da visita.
- Cenário: O2 está no padrão como oculto. A pessoa usa o "Mostrar O2 nesta visita" da faixa (lista da visita sem O2). Depois oculta O5 no painel. `persistir([...ocultos, O5])` grava O5 sem O2: O2 sai silenciosamente do padrão, que ela nunca mandou mudar. O mesmo vale ao contrário (esconder X pelas caixas do popover "Métricas", só na visita, e depois ocultar Y no painel grava X no padrão).
- Correção de comportamento (não de código de produção): "Ocultar" e "Mostrar" do marcador devem alterar só o item clicado sobre o padrão gravado, isto é, base = `salvos`; o ajuste de visita dos outros itens continua valendo ou, se o time preferir simplicidade, é descartado, mas sem promover itens que a pessoa só mostrou ou escondeu na visita. Escolha a decidir pelo tech lead; o que não pode é mudar o padrão de um cartão que ela não tocou.

## 4. A F2b (item "Marcadores de métricas ocultas" nas Preferências) pode ficar para depois?

Pode, com condições.
- Por que pode: o marcador é pequeno (uma linha de 40 px), a faixa do topo continua dando a contagem, e o caminho de volta (Mostrar no marcador, caixas em Preferências) existe. Sem a opção, a pior consequência é ruído visual para quem oculta muitas métricas, não perda de função nem de dado.
- Condições: (a) U2 foi decisão do dono de 2026-10-13 (opção de desligar); sem a F2b a F2 entrega U1 e só metade de U2, então o Jarvis deve registrar a F2b como cartão próprio com dono e não como "ideia"; (b) o relatório da F2 deve dizer que U2 ficou aberto, para o dono não achar que fechou; (c) até a F2b, o texto do marcador (A2) precisa dizer o efeito, pois é a única explicação disponível.

## Achados

- A1 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:139 · "Ocultar" e "Mostrar" do marcador gravam a lista da visita como padrão: itens só mostrados/escondidos na visita (faixa, caixas Métricas) são promovidos ao padrão sem pedido. Basear a gravação em `salvos` e alterar só o item clicado.
- A2 (recomendado) web/src/components/ui/MarcadorOculto.tsx:5 · "oculta no seu padrão" é jargão e pode ser lido como padrão do sistema. Trocar por efeito: "oculta · fica assim nas próximas visitas" e "oculta só nesta visita".
- A3 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:133 · Anúncio e aviso do Ocultar não dizem que ficou lembrado. Acrescentar "Fica assim nas próximas visitas." ao resumo falado e escrito.
- A4 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:32 · O aviso de Desfazer com cronômetro de 10 s e `fixed bottom-4` segue no código, ao contrário da F1 (WCAG 2.2.1). Confirmar com o tech lead se é intencional ou se a F1 não chegou a este head; o "Mostrar" do marcador cobre a recuperação.

## Delta depois da volta única (E2.598)

Data: 2026-11-20. Head revisado: 4485fdf610a1f4f3f6a21336619601d214a60eaf (lido em `.git/refs/heads/feature/ux-ocultar-lembrado`; a worktree aponta para essa branch). Só leitura; tudo `lido`, nada `medido`. A numeração abaixo é a do brief; a desta revisão tem A1 e A3 trocados em relação a ela.

- Marcador (A2 desta revisão): resolvido. `MarcadorOculto.tsx:5-6` e `:35-36` mostram "oculta · fica assim nas próximas visitas" ou "oculta só nesta visita", conforme `ocultoNoPadrao`. Sem jargão "padrão".
- Anúncio e aviso (A3 desta revisão): resolvido. `ProvedorPainelPreferencias.tsx:142-143` terminam com "Fica assim nas próximas visitas." (anúncio falado e aviso escrito). Ordem do resumo difere da sugerida (contagem antes da frase), aceitável.
- Gravação (A1 desta revisão): resolvido. `persistirId` (linhas 84-93) parte de `salvos`, altera só o id clicado e mantém o ajuste da visita (`com(lista)` só se há ajuste). Cenário da revisão (O2 mostrado na visita, depois ocultar O5) agora grava O5 e mantém O2 no padrão. Ocultar, Mostrar do marcador e Desfazer usam a mesma função.
- A4 (aviso Desfazer com cronômetro): segue aberto por decisão, está no cartão K-446.

Nenhum achado novo. Veredito: aprovado, sem ressalvas pendentes além do K-446.

## Delta com o K-446 aplicado (E2.612)

Data: 2026-11-20. Head: c4dfddd, informado pelo brief (sem Bash, não conferi o sha). Só leitura; tudo `lido`, nada `medido`. Contra `110-k446-desfazer-e-mostrar.md` (CA-1 a CA-9).

- Sem aviso Desfazer (CA-1, CA-5): segue a decisão. `ProvedorPainelPreferencias.tsx` não tem mais `MS_AVISO`, estado `aviso`, timer nem bloco `fixed`; busca por `Desfazer` e `aviso-desfazer` em `web/src` só acha os testes que afirmam a ausência (`preferencias.test.tsx:325-326`, `:392-393`). A4 desta revisão: resolvido.
- Marcador como desfazer (CA-2, CA-4): segue. `ocultar` põe o foco em `mostrar` (`:120`), `focar` vai a `[data-marcador-mostrar]` (`:19`); `mostrarNoLugar` usa `persistirId(id, false)` e foco em `[data-cartao-titulo]` (`:136-139`). O marcador não tem prazo.
- Anúncio (CA-3): texto igual ao decidido (`:126-132`). Ressalva no A1 abaixo.
- Rótulos (CA-6, CA-8): segue. `AvisosCriterioOcultas.tsx:32` "Mostrar {codigo} nesta visita"; `NumeroChave.tsx:57` usa `TEXTO_RESUMO.mostrarOculto` = "Mostrar este número nesta visita" (`termos.ts:45`). O Mostrar do marcador continua "Mostrar", com `aria-label` (`MarcadorOculto.tsx:42`).
- Toque (CA-9): classes `[@media(any-pointer:coarse)]:min-h-11` e `min-w-11` nos três botões (`MarcadorOculto.tsx:43`, `AvisosCriterioOcultas.tsx:29`, `NumeroChave.tsx:54`). Há teste das classes (`preferencias.test.tsx:333-336`, `:472-473`). Os 24 px mínimos fora do ponteiro grosseiro dependem da classe `alvo` e do `Botao`, que não li: ficam para a QA medir no navegador.
- Comentários antigos: nenhum que cite o Desfazer em `web/src`.

Veredito: a implementação segue a decisão do K-446. Um achado recomendado novo.

- A1 (recomendado) ProvedorPainelPreferencias.tsx:130 · Ocultar, mostrar e ocultar o mesmo cartão gera o mesmo texto de anúncio; `setAnuncio` com string igual não muda a região `role="status"` e o leitor de tela pode não repetir. Limpar o anúncio em `mostrarNoLugar` (e, se quiser, anunciar o retorno).

## Verificações não feitas

Não executei testes, `pnpm` nem `forge-check` (ferramenta de execução indisponível nesta sessão; só leitura). Contraste, leitor de tela e toque ficam para a QA (`@axe`). Não li o botão "Ocultar" do cartão (fora da lista do brief), então o texto dele sobre ser lembrado não foi avaliado.
