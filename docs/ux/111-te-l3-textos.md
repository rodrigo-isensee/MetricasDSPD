# 111 - Textos do lote L3 com segmento único (E1.7)

Decisão Q-5 do dono (2026-11-20 10:13): um segmento só, "Todos os projetos", sem Iniciativa e Melhoria, até haver 20 projetos concluídos em 12 semanas. Vale para o E1, a referência P85 do E9 e o EI do FL3. Os textos abaixo substituem os atuais; linguagem simples, sem jargão novo.

Mensagem comum do aviso de retorno: "A separação por tipo (Iniciativa e Melhoria) volta quando houver 20 projetos concluídos de cada tipo em 12 semanas."

## 1. E1, nota (web/src/features/estrategico/notas.ts, E1)

- oQueE: manter "Tempo da aprovação na comissão até a entrega."
- comoSeCalcula (troca a linha 8):
  "Do dia em que o card do projeto é criado até a entrega, em dias úteis, dividido em tempo antes do início e tempo de execução. Hoje todos os projetos entram juntos, sem separar Iniciativa e Melhoria, porque ainda não há projetos concluídos suficientes para separar. Com menos de 20 projetos concluídos nas últimas 12 semanas, não publicamos mediana nem P85. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas."
- comoLer (troca a linha 9; manter a ideia, sem inventar limiar novo): "Se mais da metade do tempo passa antes do início, o gargalo está na priorização, não na execução. O número reúne todos os tipos de projeto, então não diz nada sobre Iniciativa ou Melhoria em separado."
- meta: manter "−25% da mediana ao ano."
- cuidados: manter, trocando o fim por "Poucos projetos por ano tornam a amostra pequena: abaixo de 20 não publicamos mediana nem P85. O tempo do TAP anterior à aprovação está fora do escopo."

## 2. E1, frase de leitura do CartaoE1 (linhas 22-27)

Sem segmento nomeado (não escrever "projetos de Todos os projetos"):
- ok: "A mediana do lead time dos projetos concluídos é {X dias úteis}. {Y%} desse tempo passa antes de o trabalho começar. Todos os tipos de projeto estão juntos."
- insuficiente: "Foram concluídos {n} projetos nas últimas 12 semanas. Abaixo de 20 não publicamos mediana nem P85; cada projeto aparece como ponto. Todos os tipos de projeto estão juntos até haver 20 concluídos de cada tipo."

Observação: usar `textoJanela(janelaPercentis)` como hoje no lugar de "12 semanas" literal.

Título do gráfico de barras (categoria única): rótulo "Todos os projetos" é aceitável, mantém a leitura do gráfico. Descrição da dispersão: "Lead time de cada projeto concluído, todos os tipos, por trimestre".

## 3. E9, referência P85 (web/src/features/complementares/notas.ts:370-379)

- oQueE: manter "Quanto tempo um projeto aprovado espera para começar."
- comoSeCalcula (troca a linha 373):
  "Retrato do dia dos projetos aprovados e ainda não iniciados, com a espera em dias úteis desde a criação do card do projeto (que nasce com a aprovação na comissão), em faixas de 0–30, 31–90, 91–180 e mais de 180. A linha de referência é o P85 do tempo antes do início dos projetos concluídos (E1), todos os tipos juntos. Ela só aparece com 20 projetos concluídos nas últimas 12 semanas; antes disso, o retrato aparece sem a linha."
- comoLer (troca a linha 375): "Cada ponto é um projeto; a forma indica a faixa. Projeto acima da linha de referência já espera mais do que 85% dos projetos concluídos esperaram. Leia junto com o lead time de projetos (E1) e as iniciadas × concluídas (E4)." (a frase sobre "um tipo por vez" sai).
- meta: manter "Sem meta numérica."
- cuidados (troca a linha 378): "O filtro de período não se aplica: é o retrato de hoje. A referência reúne Iniciativa e Melhoria. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas."

Pendência de verificação (não resolvida aqui, só leitura): se o E9 ainda tem seletor de tipo ("Um tipo de projeto por vez") no cartão, ele deve sair pelo mesmo motivo; o tech-lead confere no CartaoE9.

## 4. EI do FL3 (web/src/features/espera-invisivel/notas.ts, hoje `FL3: BASE`)

Criar texto próprio do FL3 (`{ ...BASE, ... }`); FL1, FL2 e SUST ficam como estão.

- oQueE: manter a fração do tempo do cliente fora da gestão do time (BASE).
- comoSeCalcula:
  "(visão do cliente − visão do time) ÷ visão do cliente, sobre as medianas da mesma janela e dos mesmos projetos. Hoje todos os projetos entram juntos, sem separar Iniciativa e Melhoria. Com menos de 20 projetos concluídos nas últimas 12 semanas, nenhuma das duas visões é publicada. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas."
- comoLer: manter o BASE.
- meta: manter "Reduzir; acima de 50% a discussão é de fila."
- cuidados:
  "Só é comparável se os marcos estiverem registrados com disciplina: se o card nascer só quando o trabalho começa, a visão do cliente não existe e o índice dá zero quando deveria ser o mais alto. O número reúne todos os tipos de projeto; não use para comparar Iniciativa com Melhoria."

Frase de leitura do CartaoEI no FL3: com segmento único o prefixo `nome` (hoje "Todos os projetos: ") deve sair. Texto: "O cliente espera {X} (mediana); o time tem o pedido por {Y}. {Z%} do tempo do solicitante acontece fora da nossa gestão. Todos os tipos de projeto estão juntos." Insuficiente: "{n} de 20 projetos mínimos: nenhuma das duas visões é publicada."
Título do cartão: sem o sufixo " · Todos os projetos" (só "Espera invisível").

## 5. Seletores: o que sai

- Seletor "Tipo de projeto (um por vez)" do CartaoE1: **sai**. Com um único item ele não escolhe nada, ocupa espaço e sugere que existe outra opção (Nielsen: design minimalista, correspondência com o real). O cartão renderiza o corpo direto, e a legenda "Pontos... Percentis..." permanece. Remover também o `useParametroLocal('e1', ...)` e o parâmetro de URL (ou ignorá-lo sem erro se alguém abrir link antigo `?e1=iniciativa`).
- Aba "Tipo" do CartaoEI no FL3: **sai** (achado A2 da revisão). `segmentado` deve ser falso quando `segmentoPor` for 'todos'. A aba "Prioridade" da SUST continua como está.
- O aviso de retorno da separação fica **só nos textos da nota** (como é calculado e cuidados), não em um controle visual.
- Quando houver dado para separar, o seletor e a aba voltam por nova demanda, com novo critério registrado com data (T2.6) e marcação nos gráficos.

## 6. Acessibilidade e regras

- Textos sem cor como único sinal; sem nova interação. Itens `lido` pelo código.
- Nenhum texto sugere ranking ou comparação entre tipos; a regra dos 20 e a janela de 12 semanas estão explícitas em cada nota.
- Testes que injetam o contrato antigo (estrategico.test.tsx:47, espera-invisivel.test.tsx:80-85) precisam acompanhar: cobrem a ausência do seletor e da aba.
