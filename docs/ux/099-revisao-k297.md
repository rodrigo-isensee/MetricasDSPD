# Revisão de interface do K-297 (parágrafo do catálogo sem número fixo)

E2.23 · 2026-11-12 · ux-designer · fonte lida: `MetricasDSPD-041/web/src/features/catalogo/CatalogoPage.tsx` (branch fix/k297-catalogo-sem-numero) contra `docs/ux/099-textos-sem-simulado.md` (seção Catálogo, WB-1). Tudo abaixo é `lido` pelo código; nada foi medido (contraste e leitor de tela ficam para o QA, `@axe`).

## Veredito
Aprovado, sem achado bloqueante. Dois itens baixos, opcionais.

## Texto contra a especificação
- Parágrafo (`:26-32`): igual, palavra por palavra, ao "Texto novo" da especificação. Sem número fixo, sem "fictício", sem "45 + 1". Conforme.
- Legenda da tabela (`:69`): "situação dos dados (real ou sem dado real)", como a especificação pede. Conforme.
- Coluna "Dados" (`:77`): título mantido, valor vindo de `l.dados`. Conforme.
- Comentário do topo (`:10`): sem número, na redação sugerida. Conforme.
- Verificação de vocabulário: não há "fict", "mock" nem "simulad" no arquivo. Conforme.

## Leitura junto da contagem-catalogo
- A linha (`:63-65`) mostra "N de M métricas", em `role="status"`, calculada de `linhas.length` e `todas.length`. Como o parágrafo não cita número, não há como os dois divergirem: a contagem passa a ser a única fonte do número. Era o objetivo do K-297.
- O parágrafo (nota de abertura) vem antes dos filtros e a contagem logo depois deles, na mesma linha dos selects. A ordem de leitura (o que é, depois quantas aparecem com este filtro) é lógica.

## Hierarquia do parágrafo
- H1 > parágrafo `text-sm text-texto-2` > filtros e contagem > tabela. Hierarquia coerente com as demais páginas; o parágrafo é secundário, sem competir com o título.
- Uma ação primária por tela: não há botão primário; filtros e links da tabela. Conforme.

## Achados
- Baixo 1 (`lido`): o parágrafo tem quatro frases em um bloco só, em `text-sm`. Funciona, mas a última frase ("A coluna Dados diz ... nenhuma mostra número de exemplo") é a que explica a tabela e poderia ser um segundo parágrafo curto. Opcional; não mexer sem decisão, pois o texto é o validado.
- Baixo 2 (`lido`): "N de M métricas" conta linhas, e a espera invisível tem uma linha por nível (4 linhas de EI), então M é de 65 linhas contra 62 códigos. A palavra "métricas" ficou aproximada. Já é coerente com o parágrafo ("uma linha por nível"); se o dono quiser exatidão, "linhas" em vez de "métricas". Pergunta ao dono só se ele estranhar; não bloqueia.

## Acessibilidade (lido)
- Contraste do `text-texto-2` a 14 px: depende dos tokens; não medido (QA, `@axe`).
- Selects com label visível; `role="status"` anuncia a contagem ao filtrar; links da tabela com texto "Ir ao painel" mais `sr-only` com o código. Conforme.
- A situação dos dados é dada por palavra, sem depender de cor.

Melhoria vista: nenhuma
