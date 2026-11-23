# Revisão de UX: O4 (K-588) e O7 (K-589), pedido 113

Escopo: leitura do código em `CartaoO4.tsx`, `CartaoO7.tsx`, `charts/Barras.tsx`, `charts/tema.ts` e `lib/formatar.ts`. Nada foi renderizado nem medido; todos os itens de acessibilidade abaixo são `lido`, e o QA mede (`@axe`). Cada achado é lido do código, e o comportamento do eixo (O7-1) é inferência do comportamento do Recharts, a confirmar no navegador.

## Veredito

- O4: aprovado, com dois ajustes baixos.
- O7: aprovado com ressalva. O eixo X com muitos meses é o único achado de severidade alta e precisa de ajuste antes de a leitura ser confiável para um leigo.

## O4: empilhado por tipo

Leitura clara para um leigo: sim.

- Abre empilhado (`porTipo` começa `true`), com legenda por tipo, cor e padrão fixos por tipo (`marcaDoTipo`, `ORDEM_TIPOS`), iguais nas demais telas.
- A frase de leitura é montada a partir do resultado ("a vazão ficou entre X e Y itens por semana; a mediana é Z").
- A faixa e a mediana valem para a altura total da pilha (itens da semana), e a legenda as nomeia ("Faixa (mín a máx)", "Mediana"). A leitura combina com a pilha: o topo da barra é o total.
- A opção "Empilhar por tipo" é uma caixa com rótulo visível e alvo de 24 px ou mais (`alvo`, `size-4` dentro de rótulo clicável); o contraste do texto vem do tema.
- Semanas em andamento ficam listradas e explicadas na legenda.

Achados:

- O4-1 (baixo): o rótulo "Empilhar por tipo" não diz o que acontece desmarcado. Sugestão: "Separar por tipo" com a dica "Desmarcado, mostra só o total por semana", ou manter o rótulo e acrescentar o texto de apoio. Heurística: reconhecer em vez de lembrar.
- O4-2 (baixo): com poucos tipos na janela, o par cor e padrão continua correto (a série some, as demais mantêm marca, K-366). Nenhuma ação; registrado para o QA manter o teste de regressão.
- Eixo X do O4: 12 semanas em "dd/mm" cabem sem pular rótulo em meia largura (cerca de 12 rótulos de 5 caracteres). Sem ajuste.

## O7: um gráfico, entrada e saída lado a lado por mês, empilhadas por tipo

### Legenda e cores nas duas barras: batem

Uma série por tipo (`series` vem de `ordenado`), com `marcaDoTipo(t.tipo)`; entrada e saída usam a mesma série, logo a mesma cor e o mesmo padrão nas duas barras, e uma legenda só. As cores e os padrões coincidem com os do O4 e do resto do sistema (cor fixa por tipo). Cor não é o único canal (padrão por tipo). Nada a corrigir.

### Achados

- O7-1 (alto): rótulos do eixo X e leigo. As categorias são `"jun/2026 entrada"` e `"jun/2026 saída"`, 24 rótulos de cerca de 16 caracteres (cerca de 95 px a 12 px) em um cartão de meia largura (`xl:col-span-6`, cerca de 500 px). O eixo usa `interval="preserveStartEnd"` e `minTickGap={8}`: o Recharts pula rótulos que se sobrepõem, e não há garantia de qual ficará. Resultado provável: aparecem só alguns rótulos soltos, alguns "entrada" e outros "saída", e a barra sem rótulo fica sem identificação. Com "(em andamento)" no mês corrente, o rótulo fica ainda maior. O leigo não consegue dizer qual barra é entrada e qual é saída sem o tooltip.
  Correção recomendada, em ordem de preferência:
  1. Eixo em dois níveis: o rótulo de cada barra é só "Ent." e "Saí." (ou as letras E e S, com legenda explícita), e o mês aparece uma vez embaixo, centralizado no par. Pode ser um tick customizado, como o `RotuloEixo` já existente.
  2. Alternativa mais barata: `interval={0}` com rótulos curtos "jun E" e "jun S" e inclinação de 45 graus, com a altura do eixo ampliada.
  3. Se nada disso for feito: no mínimo, o mês aparecer em todo par e o lado nunca ser pulado (um rótulo por par, no meio, mostrando só o mês), mais uma frase fixa acima do gráfico.
- O7-2 (médio): não há texto que explique a regra de leitura. Cor e padrão iguais nas duas barras são decisão do dono, então a diferença é só a posição. Acrescentar acima do gráfico, de forma visível: "Em cada mês, a barra da esquerda é a entrada e a da direita é a saída. Cada cor é um tipo." Também separar visualmente os pares (`barCategoryGap` maior e `barGap` zero entre as duas, ou uma linha de grade vertical fina entre os meses), para o par ler como par.
- O7-3 (médio): a tabela "Entrada e saída por tipo no período" vem antes do gráfico dentro do cartão. Para um leigo, o gráfico vem primeiro e a tabela depois, como detalhe. Sugestão: mover o `Barras` para cima da `TabelaDados`. A frase de leitura do cartão já cobre o resumo.
- O7-4 (médio): termos "Saldo do período", "Saldo acumulado" e "Situação" na tabela não são autoexplicativos. Sugestão: um texto de apoio sob a legenda da tabela ("Saldo = entrou menos saiu; acumulado soma todos os meses mostrados"). Confira com o catálogo se a definição já está em `LeiaJunto`.
- O7-5 (baixo): a tabela equivalente do `Barras` (Ver como tabela) tem as linhas "jun/2026 entrada" e "jun/2026 saída" com uma coluna por tipo. É legível e correta; para o leitor de tela, a linha por lado é boa. Sem ajuste.
- O7-6 (baixo): o aviso "Este gráfico mostra no mínimo 6 meses." usa ícone mais texto, não depende de cor. Sem ajuste.
- O7-7 (baixo): o `title` do `RotuloEixo` não se aplica ao eixo vertical em colunas, então o tooltip é o único apoio ao rótulo pulado. Mais um motivo para o O7-1.

### Eixo com muitos meses: precisa de ajuste?

Sim. Com 6 meses (12 categorias) o problema aparece em largura estreita; com 12 meses, em qualquer largura de meia coluna. Dois níveis (O7-1, opção 1) resolvem para 6 e para 12 meses sem pular nada, porque são 6 ou 12 rótulos de mês de 8 caracteres.

## Heurísticas e WCAG 2.2 AA (lido)

- Visibilidade do status: mês em andamento listrado e anotado (lido).
- Correspondência com o mundo real: "entrada" e "saída" em linguagem de fila, mas a ligação com a barra depende do O7-1.
- Consistência: cor e padrão por tipo iguais ao O4 e ao sistema (lido).
- Não depender só de cor: padrões por tipo (lido). Entrada e saída diferem só por posição e rótulo, o que reforça o O7-1.
- Alvos de toque, foco e teclado: o controle do O4 é uma caixa nativa (lido); o gráfico tem alternativa em tabela (lido). Contraste, medido pelo QA.

## Resumo por severidade

| Sev.  | Id                     | Onde           | Correção                                           |
| ----- | ---------------------- | -------------- | -------------------------------------------------- |
| Alto  | O7-1                   | Eixo X do O7   | Eixo em dois níveis, mês no par e E/S curto        |
| Médio | O7-2                   | Cartão O7      | Frase fixa de leitura e separação visual dos pares |
| Médio | O7-3                   | Cartão O7      | Gráfico antes da tabela                            |
| Médio | O7-4                   | Tabela do O7   | Texto de apoio para saldo e situação               |
| Baixo | O4-1                   | Controle do O4 | Rótulo ou dica do que o desmarcar faz              |
| Baixo | O4-2, O7-5, O7-6, O7-7 | Vários         | Sem ação ou já cobertos                            |
