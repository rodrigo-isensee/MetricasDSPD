---
pedido: 113-como-ler-para-leigos
---

# Revisão de UX: O20 com etapas marcáveis (E18.149)

Revisado na worktree `front-113-cfd` (branch `feature/113-cfd-etapas`, só leitura): `web/src/components/charts/AreaEmpilhada.tsx`, `LegendaMarcavel.tsx`, `useEtapasVisiveis.ts`, `unidades.ts`, `features/complementares/operacionais.tsx:267-281` e os testes `graficos.test.tsx:272-423`. Todos os itens são `lido` (pelo código e pelos testes); nada foi `medido`: sem terminal nesta rodada, não rodei navegador, leitor de tela nem axe (o QA mede).

Limitação: o arquivo `docs/ux/113-ei-fl1-e-cfd.md` (Parte 2, itens 2.2 a 2.5) não existe nesta worktree nem no repositório principal. Conferi cada ponto pela lista do brief (legenda "Etapas no gráfico", status fora do legend, dica da última caixa, rótulo do eixo, nota sob o gráfico, microcopy). O que a Parte 2 disser além disso não foi conferido.

CI: não há PR para a branch consultável por mim (sem shell para `gh pr checks`); a linha `- ci:` não é gravada. O parecer fica "aprovado com recomendados, aguardando o CI do head".

## O que bate com a Parte 2 (lido)

- Legenda "Etapas no gráfico": `fieldset` com `legend` e uma caixa de seleção por faixa, com amostra de cor e padrão (`Amostra`) e nome; cor e padrão vêm da posição na lista completa, então esconder não reatribui nada (`AreaEmpilhada.tsx:86`, teste de cor/padrão que volta).
- Status "N de M etapas visíveis" fica fora do `legend` (dentro do `fieldset`, acima da lista): escolha do autor, aceita; o nome acessível do grupo continua só "Etapas no gráfico" (teste `getByRole('group', { name })`).
- Dica da última caixa: a última marcada fica `aria-disabled` (focável), com `aria-describedby` apontando a dica visível "Pelo menos uma etapa precisa ficar no gráfico." e clique sem efeito; o hook também nunca deixa esconder todas (`useEtapasVisiveis.ts:36`). A dica aparece só quando é a última, sem ruído antes.
- Rótulo do eixo: com filtro, "itens (soma das etapas visíveis)" (`AreaEmpilhada.tsx:160-165`), unidade em palavras; sem filtro, o rótulo normal. A escala se ajusta (teste: topo cai de 110 para menos de 20).
- Nota sob o gráfico só com faixa escondida (`filtrando`), com `data-testid`; some ao marcar de novo (teste). O texto explica o que a altura da faixa significa.
- Tabela equivalente e modo tabela mantêm todas as etapas, sem a legenda marcável (teste). Escolha só na aba (`sessionStorage`), nada em `localStorage`; chave desconhecida ignorada; etapa nova nasce visível.
- Teclado: Tab alcança a caixa, Espaço alterna e o foco permanece nela (teste). Alvos de `min-h-6` (24 px, WCAG 2.2 SC 2.5.8 no limite). Não depende só de cor (padrão + texto). Marcação de mudança de critério (T2.6) segue no gráfico filtrado.
- Microcopy em português do Brasil, voz direta, botão com verbo ("Mostrar todas").

## Achados

- A1 (recomendado) web/src/components/charts/LegendaMarcavel.tsx:35 · "Mostrar todas" fica `disabled` no mesmo clique (`visiveis === total`) e o foco do teclado se perde (WCAG 2.4.3). Corrigir: `aria-disabled` em vez de `disabled`, ou mover o foco à primeira caixa após o clique. Teste de foco ausente.
- A2 (recomendado) web/src/features/complementares/operacionais.tsx:273 · a chave de armazenamento é única para "coluna" e "papel da coluna"; o hook grava só as chaves do agrupamento atual (`useEtapasVisiveis.ts:29,38`), então alternar uma caixa apaga a escolha do outro agrupamento. Usar chave por agrupamento (ou manter as desconhecidas ao gravar).
- A3 (recomendado) web/src/components/charts/LegendaMarcavel.tsx:26 · o anúncio "Mostrando 2 de 3 etapas." não diz qual etapa mudou; o leitor de tela não sabe o que foi escondido. Sugestão: "Backlog escondida. Mostrando 2 de 3 etapas.". O QA confirma com leitor real.
- A4 (recomendado) web/src/components/charts/AreaEmpilhada.tsx:160 · o rótulo longo do eixo Y ("itens (soma das etapas visíveis)", cerca de 190 px a 12 px) pode ser cortado em altura 260 px ou em 320 px de largura (eixo de 64 px). Não medi; o QA mede em 320 px e 768 px e, se cortar, encurta para "itens (só as visíveis)".

## Para o QA medir

- Leitor de tela: marcar/desmarcar anuncia o estado; a última caixa lê a dica; "Mostrar todas" e a ordem de foco depois dele (A1).
- `@axe` no O20 com e sem etapa escondida; contraste do `text-texto-2` da nota e da dica nos temas claro e escuro.
- Rótulo do eixo e nota a 320 px (A4); alternar agrupamento com etapas escondidas (A2).

## Veredito

Sem bloqueante. O O20 cumpre o que o brief lista da Parte 2; quatro recomendados viram cartão. Aprovado do ponto de vista de UX, sujeito ao CI do head verde e à medição do QA.
