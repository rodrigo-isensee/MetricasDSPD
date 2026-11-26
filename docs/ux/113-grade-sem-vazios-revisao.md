---
pedido: 113-como-ler-para-leigos
---

# Revisão de UX: grade sem espaços em branco (E18.105, K-625)

Revisor: ux-designer. Head revisado: o da branch `fix/113-grade-sem-vazios` na worktree `front-113-grade` (commits 9680140 a 3a088947, conforme o brief). Todos os itens são `lido` (código e testes); nada foi renderizado nem medido, e nenhum teste foi executado por mim (sem shell). Alturas em pixels são estimativas por classe Tailwind (linha com `py-2` e `text-sm` perto de 37 px).

## Veredito

A regra resolve o caso do print (Apontamento, "Horas por subgrupo", 11 linhas, buraco na esquerda), mas **não resolve o pedido do dono para a página inteira**: no próprio Apontamento o cartão vizinho passa a ficar sozinho numa linha, com a metade direita em branco. Um achado bloqueante e quatro recomendados. A parte de acessibilidade da tabela rolável está correta.

## O que a regra acerta

- Tabela longa rola por dentro, com região nomeada ("Tabela de X, role para os lados e para baixo"), `tabindex="0"` e cabeçalho fixo: atende `scrollable-region-focusable` e a WCAG 2.1.1 e 4.1.2 (`RegiaoRolavel.tsx:21-28`, `TabelaDados.tsx:85`). Nenhum dado some do DOM (teste `grade-sem-vazios.test.tsx:23-36`).
- Largura toda por `gridColumn: 1 / -1` mantém a ordem de leitura e de Tab. Descartar masonry por colunas foi a decisão certa.
- Em tela estreita (uma coluna) o `1 / -1` não muda nada: sem regressão no celular.
- O rótulo "e para baixo" só aparece quando a região rola na vertical: o leitor de tela é avisado.

## Os 10 linhas e a altura máxima fazem sentido para um leigo?

- **Corte em 10: aceitável como número, mas o critério está no lugar errado.** Quem entende "até 10 linhas cabem sem rolar" aceita bem. O problema é que a conta usa as linhas *visíveis* (`TabelaDados.tsx:61`), então a largura do cartão muda quando a pessoa clica em Expandir (A2).
- **Altura máxima de 20 rem (`max-h-80`) é baixa demais.** Menos o caption e o cabeçalho (cerca de 70 px), sobram umas 6 linhas à vista. Uma tabela de 10 linhas (sem rolagem, cerca de 440 px) fica *mais alta* que uma de 11 (320 px): a regra "mais linhas, mais rolagem" fica ao contrário perto do corte (A4).
- Rolagem dentro de rolagem é custo real para leigo, sobretudo no toque: aceitável só porque o padrão do projeto para listas já é cortar em 5 com Expandir. Onde há `limite`, a pessoa quase nunca chega à rolagem interna; ela vale para séries e matrizes sem `limite`.

## Achados

- A1 (bloqueante) web/src/features/apontamento/ApontamentoPage.tsx:181 · com 11+ subgrupos o cartão tipo (lg:col-span-6) fica sozinho e subgrupo vai para a linha de baixo: sobra meia linha em branco, o mesmo buraco do print, trocado de lado. Falta regra para o vizinho sozinho (promover junto, reordenar ou grid-auto-flow dense com aviso) e teste do vizinho.
- A2 (recomendado) web/src/components/ui/TabelaDados.tsx:61 · o cartão vira largo pelas linhas visíveis: com limite 5, Expandir (mais de 10) faz o cartão pular para a largura toda, reflui a grade e move o botão sob o dedo. Decida por linhas.length (total) para a largura não mudar ao expandir; teste de Expandir sem troca de coluna.
- A3 (recomendado) web/src/components/ui/CartaoMetrica.tsx:245 · a largura vem de useEffect após a primeira pintura: o cartão nasce na meia coluna e salta para a largura toda (deslocamento de layout a cada carga). Derive a largura no render, pela contagem de linhas que o cartão já recebe, ou reserve o lugar.
- A4 (recomendado) web/src/components/ui/RegiaoRolavel.tsx:25 · max-h-80 mostra cerca de 6 linhas e uma tabela de 11 fica mais baixa que a de 10. Use altura que caiba o corte (cerca de 28rem) limitada à tela, por exemplo max-h-[min(28rem,70vh)], para não prender a rolagem no celular.
- A5 (recomendado) web/src/components/ui/RegiaoRolavel.tsx:25 · a sombra de borda (rolagem-sombra) é só horizontal: nada indica que há mais linhas abaixo, e o cabeçalho fixo some a borda com border-collapse. Acrescente sombra inferior ou a frase "Mostrando 11 linhas, role a tabela", e borda no th fixo.

## Acessibilidade (WCAG 2.2 AA, todos `lido`)

- 2.1.1 Teclado e 2.4.7 Foco visível: região com `tabindex="0"` e `:focus-visible` global (`tokens.css:144`). Atende.
- 4.1.2 Nome e função: `role="region"` com `aria-label` descritivo. Atende.
- 1.4.10 Reflow: rolagem em duas dimensões de tabela é exceção prevista. Atende.
- 2.4.11 Foco não obscurecido: o cabeçalho fixo cobre a primeira linha só enquanto se rola; o foco fica na região, não em célula. Sem achado.
- 2.5.8 Alvos: o botão Expandir mantém `.alvo`. Sem mudança.
- 2.3.3 Movimento: não há animação nova.
- Contraste do cabeçalho fixo (`bg-superficie-2`) não foi medido: `lido`; o QA mede com `@axe`.

## Heurísticas

Visibilidade do status (A5), consistência (A2: mesmo botão, layout diferente), prevenção de erros (A1), design minimalista (largura toda só quando precisa: certo).

## Revalidação (E18.129, head 4fb4a894, tudo `lido`; nada executado nem renderizado)

Os cinco achados anteriores estão resolvidos no código:

- A1 resolvido: `useGradeSemVazios.ts:13-45` promove o vizinho do cartão largo à largura toda (`data-par-largo`, `tokens.css:244-249`, só a partir de 1024 px), em `useLayoutEffect` e `MutationObserver`, na ordem de leitura. `Secao.tsx:17,35` aplica em toda grade. Teste do vizinho em `grade-par-largo.test.tsx:88-98` (promove só o par e desfaz).
- A2 resolvido: a decisão é pelo total de linhas (`TabelaDados.tsx:62`, `CartaoLargo.tsx:16-18`); teste de Expandir sem troca de largura em `grade-par-largo.test.tsx:38-51`.
- A3 resolvido: o registro roda em `useLayoutEffect` (antes da pintura), sem salto de layout.
- A4 resolvido: `max-h-[min(28rem,70vh)]` em `RegiaoRolavel.tsx:25`, com teste em `grade-sem-vazios.test.tsx:31`.
- A5 resolvido: sombra inferior (`tokens.css:227-242`) com a região `data-vertical`; o rótulo já diz "e para baixo". Não revalidei a borda do cabeçalho fixo (precisa de olho).

**O pedido do dono (sem buracos brancos) está atendido para o leigo nos casos do print e do Apontamento** (grade de dois cartões de meia coluna, onde ficou o buraco). Resta uma lacuna fora do caso reportado (A6, recomendado): o hook só pareia cartões `lg:col-span-6`. Há cartões com col-span 3, 4, 8 e 12 em 29 arquivos (operacionais, táticas, sustentação, visão geral). Se um cartão largo cair numa linha de 4+4+4 ou 8+4, o resto da linha pode ficar em branco, e um cartão de meia coluna que sobra sozinho no fim da corrida (número ímpar) também. Não é regressão (já era assim) e não aparece nos painéis do print; vale só confirmar no olho nos painéis operacional e tático.

### Achados (revalidação)

- A6 (recomendado) web/src/components/ui/useGradeSemVazios.ts:3 · só pareia `lg:col-span-6`; linhas com outros vãos (4+4+4, 8+4) e o cartão ímpar sozinho no fim podem manter buraco quando há cartão largo na linha. Conferir no olho os painéis operacional e tático antes do dono; ampliar a regra só se aparecer.

Acessibilidade: sem mudança nem achado novo (foco, nome da região e alvos como na seção anterior); contraste e leitor de tela seguem `lido`, o QA mede.

## Prova

PQ-1: a worktree existe (todos os arquivos acima foram lidos nela). PQ-2 (`forge-check docs`): quem roda é o Jarvis. Sem PR: a suíte inteira fica com o CI; este parecer não afirma CI verde.
