# Revisão de UX da F1a do K-074 (E2.524)

Branch revisada: `feature/ux-ocultar-no-lugar`, head 6893892c, worktree `front-f1a`. Contra: `docs/ux/110-k074-k075-fatias.md` (F1, linha 57; obsoleto, linha 126). Só leitura do código; nada executado. Itens de acessibilidade marcados `lido` (pelo código); nenhum `medido`.

## Veredito
Aprovada com 3 ressalvas recomendadas, nenhuma bloqueante. O marcador cumpre o que a F1a promete: fica no lugar, tem a explicação na própria linha, o botão Mostrar e o foco de ida e volta.

## Delta no head 2ebe86aa (E2.535)
Conferido só por leitura (`lido`; nada executado, nenhum `medido`) em MarcadorOculto.tsx e ProvedorPainelPreferencias.tsx.
- A1 resolvido: o botão Mostrar ganhou `[@media(any-pointer:coarse)]:min-h-11` e `min-w-11` (MarcadorOculto.tsx:41); em toque o alvo é 44 px, igual à linha. Sem toque segue `.alvo` (24 px, passa 2.5.8 AA); o `min-h-10` que sugeri para o ponteiro fino não foi aplicado e não é exigido.
- A2 resolvido no essencial: o anúncio agora termina em "Mostrar" (Provedor:127), o controle que existe no lugar do cartão, e não mais em "Desfazer". Resta o aviso flutuante de 10 s, que é da F1b.
- A3 resolvido: o marcador tem `tabIndex={-1}` (MarcadorOculto.tsx:27) e o título virou `h3` com "Título (código) · oculta nesta visita" (linhas 33-35). AppShell.tsx:49-50 acha o `div` pelo id, não encontra `[data-cartao-titulo]` e foca o próprio marcador, que agora recebe foco; a navegação por títulos volta a listar a métrica oculta. Não coloquei `role="group"`: o `h3` basta.
- Foco ao ocultar o último da seção: previsível. `ocultar` grava `tipo: 'mostrar'`; o efeito em `[ocultos]` roda depois da renderização, o marcador não existe (SecaoPainel.tsx:25-34 troca os cartões por "Todas as métricas desta seção estão ocultas"), então `focar` cai em `[data-secao-cartoes~="<id>"]` (Provedor:26), que é o botão "Mostrar métricas da seção" (SecaoPainel.tsx:31; `Botao` repassa o atributo, Botao.tsx:23,33). Se o painel inteiro fica oculto, a seção some e o foco vai ao h1 (Provedor:27). Em nenhum caso o foco se perde.

## Qual texto vale
Vale "Nome (código) · oculta nesta visita" (linha 126 da fatia). O texto curto "oculta" da linha 57 é o resumo da tabela. A linha 126 é a decisão específica, diz o escopo (só nesta visita) e deixa o marcador autoexplicativo sem depender da faixa do topo. O código já o guarda numa constante (`COMPLEMENTO_OCULTA`, MarcadorOculto.tsx:4), que a F2 troca por "no seu padrão". Nada a mudar.

## O que confere
- Posição e altura: `min-h-10` (40 px) e `any-pointer:coarse` com `min-h-11` (44 px) na linha (MarcadorOculto.tsx:17). `lido`.
- Mantém o `id` do cartão (linha 15): o link `#o5` segue chegando ao lugar.
- Foco ao ocultar: `ocultar` registra `tipo: 'mostrar'` e o efeito em `[ocultos]` foca `[data-marcador-mostrar]` dentro do `id` (ProvedorPainelPreferencias.tsx:113, 18-26); sem marcador cai no h1, nunca se perde. `lido`.
- Foco ao mostrar: `mostrarNoLugar` foca `[data-cartao-titulo]`, o h3 com `tabIndex={-1}` (CartaoMetrica.tsx:245). `lido`.
- Rótulo acessível "Mostrar O2: Título" contém o texto visível "Mostrar" no início: passa 2.5.3 (rótulo no nome). `lido`.
- Não depende só de cor: borda tracejada, texto "oculta nesta visita" e botão com texto. Quebra de linha com `flex-wrap` e `overflow-wrap:anywhere`: sem rolagem horizontal a 320 px. `lido`.
- O que o leitor de tela anuncia: ao ocultar, a região `role=status aria-live=polite` diz "O2 oculta. N de M métricas visíveis. Desfazer" (Provedor:119-123); em seguida o foco cai no botão "Mostrar O2: Título"; ao navegar, lê "Título (O2) · oculta nesta visita". Ao mostrar, o foco vai ao título do cartão e o leitor lê o título.

## Achados (da revisão original; A1 a A3 resolvidos no head 2ebe86aa, ver o delta acima)
- A1 (recomendado) MarcadorOculto.tsx:22 · O botão Mostrar usa `.alvo`: 24 px acima de 768 px de largura e 44 px só por largura (tokens.css:135-143), enquanto a linha usa `any-pointer:coarse`. Em iPad ou notebook com toque, a linha tem 44 px e o botão 24. Passa 2.5.8 AA, mas o "alvo de 40/44" é da linha, não do botão. Dar `min-h-10` e `[@media(any-pointer:coarse)]:min-h-11` ao botão. A F9 troca `.alvo` por ponteiro; isto não a substitui.
- A2 (recomendado) ProvedorPainelPreferencias.tsx:123 · O anúncio termina em "Desfazer", mas o controle no lugar do cartão é "Mostrar"; o "Desfazer" é o aviso flutuante de 10 s (linhas 65-69, 182-190), que a F1 manda extinguir (WCAG 2.2.1). Quando o aviso cai, o anúncio ficou mentindo. Trocar por "O2 oculta nesta visita. Use Mostrar no lugar do cartão." junto com a retirada do aviso, ou confirmar com o tech lead em qual corte (F1b) isso sai.
- A3 (recomendado) MarcadorOculto.tsx:14 · O marcador é um `div` sem `tabIndex={-1}`, sem papel e sem título de seção. Chegada por link (`#o5`) em cartão oculto: AppShell.tsx:49-50 chama `focus()` no próprio `div`, que não recebe foco, e o foco se perde, contra o previsto na fatia (foca o marcador com a explicação). Além disso, a navegação por títulos do leitor de tela deixa de listar a métrica oculta. Dar `tabIndex={-1}` e `role="group"` com `aria-label` (ou foco no botão Mostrar em AppShell). Se a chegada por link é de outro corte, registrar que fica aberta.

## Fora da F1a, só para o registro (não é achado)
O botão "Ocultar" do cartão segue como texto sublinhado, sem ícone e fora do fim da linha (CartaoMetrica.tsx:265-275); a faixa do topo e o "N de M visíveis" não foram lidos aqui. Se a F1a não os cobre, devem estar na F1b com o fim do aviso.

## Contraste e leitor de tela
`text-acento` do botão sobre `bg-superficie-2` e a borda tracejada `border-borda-controle` (3:1 para UI): `lido`, sem medição; o QA mede com `@axe`. Leitor de tela real: `lido`, não ouvido.
