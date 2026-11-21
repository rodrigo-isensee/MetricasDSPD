# Revisão de UX da F13 (K-074): Compartilhar

Branch `feature/mob-compartilhar` (head ed416463), arquivo `web/src/components/ui/CabecalhoPainel.tsx`. Contra a linha F13 de `docs/ux/110-k074-k075-fatias.md` e `MOB-CA-22`. Todos os itens abaixo são `lido` (código e testes); nada foi medido. Só leitura, sem execução.

## Veredito
Aprovada com ressalvas: o fluxo de toque, o cancelamento e o status no botão cumprem a linha F13. Há uma divergência de escopo (A1) e uma falha de recuperação no caso de erro (A2, A3) para corrigir antes do merge.

## O que confere
- URL sem `mock` na folha e no clipboard (linhas 57-59). Cancelar (`AbortError`) não mostra nada (linha 67). Coberto pelos testes MOB-CA-22.
- "Link copiado" no botão por 5 s (linhas 44-48, 104-105), com `role="status"` (linha 123) para leitor de tela. O botão volta ao rótulo anterior sozinho.
- Sem `navigator.share`, o rótulo fica "Copiar link" com " desta visão" só a partir de `sm` (linha 111); o nome acessível completo vem do `sr-only`. Bom.
- Alvo de toque: `Botao` tem `py-1.5` e a classe `alvo`; com `text-xs` a altura depende da classe `alvo` (não medida; QA mede).

## Rótulo
O brief pede "Compartilhar" no toque e "Copiar link desta visão" no resto. O código decide só por `typeof navigator.share === 'function'` (linha 53), sem checar ponteiro de toque. Navegadores de desktop (Chrome, Edge e Safari) também expõem `share`: lá a pessoa veria "Compartilhar" e a folha do sistema, em vez de copiar o link. Os e2e rodam com `hasTouch: true` também em 1280×800, então não pegam isso.

## Status "Link copiado"
- Aparece duas vezes na tela: no botão ("Link copiado") e na região de status abaixo ("Link copiado."), em verde. A linha F13 pede o status no botão; o texto abaixo é redundante para quem enxerga e ocupa `min-h-5` fixo. Deve ficar só para leitor de tela (`sr-only`).
- Segundo toque dentro dos 5 s: `setAviso` com o mesmo texto não reinicia o prazo nem reanuncia (estado igual, o efeito não roda). A pessoa toca de novo e não vê nada novo. Baixo impacto.

## Se a folha falhar
Fluxo atual: falha que não é `AbortError` cai no clipboard sem avisar; se o clipboard também falhar, aparece o campo "Copie o endereço desta visão:" com o endereço selecionado.
- Em Safari/iOS, o clipboard após um `await` de uma folha que falhou costuma perder a ativação do toque e falhar, então o campo é o caminho real nesses aparelhos.
- O campo aparece sem aviso: sem `role`, sem mover o foco e sem explicar que a cópia automática não funcionou. Leitor de tela não percebe que algo surgiu. O `select()` (linha 50) é pouco confiável no iOS para campo `readOnly` (falta `setSelectionRange`), e o teclado virtual pode abrir. No toque, a pessoa precisa de um campo já focado e selecionado, ou de um aviso de que deve segurar o dedo no endereço.
- O campo não tem como ser dispensado: some só num novo sucesso.
- Sem teste para "folha falha e clipboard falha" no e2e F13 (o de unidade cobre só o campo manual, linhas 233-238 do `componentes.test.tsx`).

## Releitura no head e0a5a38 (E2.693)
Tudo `lido` (código e `e2e/tests/compartilhar-f13.spec.ts`); nada medido. Resultado: A1 a A5 resolvidos, sem achado novo. Aprovada.
- A1 resolvido: `podeCompartilhar` exige `navigator.share` e `matchMedia('(pointer: coarse)')` (CabecalhoPainel.tsx:58-61).
- A2 resolvido: aviso `role="status"` "Não foi possível copiar. Copie o endereço abaixo." (linha 136) e foco no campo (linhas 49-55).
- A3 resolvido: `focus()` + `setSelectionRange(0, length)` (linhas 51-54) e botão "Fechar" (linha 146).
- A4 resolvido: região `role="status"` ficou `sr-only` (linha 131); o aviso visível é só o do botão (linha 113).
- A5 resolvido: cenário "folha e clipboard falhando, 375x667 com toque" cobre aviso, campo focado e Fechar (spec linhas 96-119). Não revi se há caso de desktop sem toque a 1280x800 (A1); fica para o QA.
- Resíduo baixo, já citado e não bloqueante: segundo toque nos 5 s não reanuncia.

## Achados (histórico da revisão em ed416463, todos resolvidos acima)
- A1 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:53 · "Compartilhar" aparece em qualquer navegador com `navigator.share`, inclusive desktop; MOB-CA-22 e o brief limitam ao toque. Condicione também a `matchMedia('(pointer: coarse)')` e cubra 1280×800 sem toque no e2e.
- A2 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:76 · Quando a folha e o clipboard falham, o campo manual surge sem anúncio nem foco. Dê `role="status"` ou `alert` com "Não foi possível copiar. Copie o endereço abaixo." e mova o foco ao campo.
- A3 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:50 · `select()` em campo `readOnly` não seleciona no iOS. Use `focus()` e `setSelectionRange(0, valor.length)`; ofereça "Fechar" para dispensar o campo.
- A4 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:123 · "Link copiado." repete o texto do botão na tela. Deixe a região `role="status"` como `sr-only` e mantenha o aviso visível só no botão (linha F13).
- A5 (recomendado) e2e/tests/compartilhar-f13.spec.ts:42 · Falta o cenário "folha falha (não Abort) e clipboard falha": deve mostrar o campo manual com aviso. Sem ele, o caminho de erro do toque não tem teste.
