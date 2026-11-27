# Revisão de UX, pedido 114, L1 (linhas visíveis), head 352f959a (front)

Método: leitura do código (`lido`) contra o protótipo `docs/ux/prototipos/114-tabelas/index.html` e a especificação `docs/ux/114-tabelas-modernas.md`. Nada medido (sem ferramenta rodada). Retorno do dono ao protótipo: aguardando o usuário.

## Conforme
- Rótulo "Linhas visíveis" e opções 5, 10, 25, 50, "Todas (N)" iguais ao protótipo.
- Rodapé "Mostrando N de T <unidade>" com `min(N,T)`; some com 5 linhas ou menos e com `limite`, `linhasVisiveis` ou `ordemFixa` (CA-2, CA-13). Abre em 10 (CA-3), sem persistir.
- `label` visível ligado ao `select`; rodapé ligado à tabela por `aria-describedby`; alvo `.alvo` (24 px, 44 px no toque) (lido).
- Barra quebra linha (`flex-wrap`), sem rolagem horizontal da página a 375 px (lido).

## Achados
- A1 (recomendado) SeletorLinhas.tsx:35 · Posição: o protótipo põe o seletor na barra acima da tabela (ao lado do título do cartão); o código o põe abaixo, junto do rodapé. Alinhar ao protótipo aprovado ou registrar a mudança e pedir confirmação do dono.
- A2 (recomendado) SeletorLinhas.tsx:36 · Mudar a escolha não é anunciada: o protótipo tem região `aria-live` ("Mostrando N linhas"); o `<p>` do rodapé não tem `role="status"`. Leitor de tela não percebe o efeito (Nielsen: visibilidade do status; `lido`).
- A3 (recomendado) SeletorLinhas.tsx:43 · O protótipo liga o seletor à região com `aria-controls`; no código falta (a região não tem id). Baixa severidade.
- A4 (recomendado) TabelaDados.tsx:80 · Com 10 (padrão) a altura é `min(28rem,70vh)`; com 5, 25 e 50 é por linhas. Em tela baixa (celular deitado, 375 px de altura) "10" pode mostrar menos linhas que o número escolhido, e quase igual a "5". Usar `alturaParaLinhas(10)` também no padrão ou limitar todos pelo mesmo teto.

Severidade: nenhum crítico ou alto; A1 a A4 médio/baixo. Pendente para E2: sufixo "· ordem padrão" do rodapé (protótipo), fora do L1.
