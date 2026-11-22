---
contrato: 0
pedido: 111-taticas-estrategicas-e-telas
etapa: E4.1
agente: ux-designer
---

# Gráficos de barras com muitas categorias (pedido 111, E4.1)

Estado: especificação proposta, aguardando validação do dono (R-DECISAO, ver "Decisões para o dono"). Nada aqui está aprovado.
Origem: o dono mostrou o S12 (Volume por sistema, Sustentação) com dezenas de barras horizontais e nomes do eixo sobrepostos, e disse que há vários casos assim.

## Objetivo

Quem lê um painel precisa ver, em um relance, quais categorias (sistema, área, motivo, causa raiz, projeto) concentram o volume, sem rótulo sobreposto e sem perder o total. Hoje o componente `Barras` com `orientacao="horizontal"` desenha todas as categorias numa altura fixa e, com muitas, os rótulos colidem.

## Diagnóstico (lido no código, `web/src`)

- `components/charts/Barras.tsx`: `altura` padrão 260 (linha 98); o eixo de categorias usa `interval={0}` (linha 223), que obriga a desenhar todos os rótulos, mesmo sem espaço vertical. Com mais de cerca de 10 barras em 260 px, os rótulos se sobrepõem. É a causa raiz.
- O rótulo truncado (`truncar`, linha 84) só tem o nome completo no tooltip da barra; o rótulo do eixo em si não tem `title`.
- `GraficoBase.tsx` já traz "Ver como tabela" com todas as linhas (sem corte), então a tabela completa existe; falta o gráfico se comportar.
- Precedentes no projeto, a reaproveitar em vez de inventar outro: `features/apontamento/dezMaiores.ts` (10 maiores, `demais` com soma, altura 40 px por barra, mín. 200, máx. 1200) e `CartaoE7` em `complementares/estrategicas.tsx:320` (10 sistemas no gráfico, "Demais N" só em texto, sem barra). Cada um resolveu de um jeito; este padrão unifica.

## Gráficos afetados (arquivo : métrica)

Categoria nominal e contagem (somável): recebem N maiores + Outros.

| Gráfico                                              | Arquivo                                                     | Métrica                     | Situação hoje                                                              |
| ---------------------------------------------------- | ----------------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------- |
| Chamados por sistema                                 | `features/complementares/sustentacao.tsx:375` (`CartaoS12`) | S12                         | altura 260 fixa, 140 px de rótulo; caso reportado                          |
| Incidentes por sistema                               | `features/complementares/sustentacao.tsx:60`                | O17 (por sistema)           | altura 260 fixa                                                            |
| Incidentes por causa raiz                            | `features/complementares/sustentacao.tsx:49`                | O17 (causa raiz)            | altura 260 fixa                                                            |
| Distribuição dos motivos                             | `features/sustentacao/components/CartaoMotivos.tsx:75`      | motivos da sustentação      | altura 240 fixa, rótulo 200                                                |
| Itens entregues por área/sistema, por tipo           | `features/complementares/fluxo.tsx:409`                     | O14                         | altura 260 fixa                                                            |
| Dias bloqueados por motivo                           | `features/complementares/operacionais.tsx:163`              | O19                         | altura 260 fixa, rótulo 220                                                |
| Demanda de falha por sistema/área, por origem (100%) | `features/tatico/components/CartaoT5.tsx:59`                | T5                          | altura 260 fixa                                                            |
| Capacidade entregue por objetivo estratégico         | `features/estrategico/components/CartaoE2.tsx:55`           | E2                          | verificar número de objetivos (hipótese: poucos)                           |
| Frentes abertas por projeto                          | `features/tatico/components/CartaoT7.tsx:70`                | T7                          | altura cresce sem teto (`projetos.length * 32 + 56`)                       |
| Participação por sistema (100%)                      | `features/complementares/estrategicas.tsx:351`              | E7                          | já corta em 10 sem barra Outros (só texto); alinhar                        |
| Horas apontadas por projeto                          | `features/apontamento/components/CartaoDistribuicao.tsx:67` | distribuição do apontamento | já tem 10 maiores + "ver todos"; manter, alinhar rótulo e altura ao padrão |
| Apontamentos por problema de qualidade               | `features/apontamento/components/CartoesQualidade.tsx:73`   | qualidade do apontamento    | altura 40 px por barra sem teto                                            |

Domínio fechado ou ordenado (a ordem é o significado; não se corta nem se agrupa em Outros; só ganham altura automática e rótulo seguro): WIP por coluna (`CartaoO1.tsx:67`, O1), lead time e SLE por prioridade (T1, T2), S1 por prioridade, S4 por nível, O9 três relógios, E1 tempo antes e na execução, T3 fatias, O5 por tipo, E7 histograma de pessoas por faixa (`estrategicas.tsx:469`). Se algum desses passar de 12 linhas na prática (hipótese: colunas do quadro em O1), vale CA-9.

## Personas / contexto de uso

Gestor e líder técnico lendo painéis em notebook, às vezes em celular; leitura rápida de "onde está o volume". Uso semanal.

## Padrão proposto

### O que a pessoa lê no gráfico

1. Nome da categoria no eixo, sem sobreposição (truncado com reticências quando longo).
2. Comprimento da barra e o valor numérico no fim da barra (série única).
3. Uma barra final "Outros (N sistemas)" quando houve agrupamento, com a soma.
4. Uma frase de leitura abaixo ou acima do gráfico que fecha a conta: "Os 10 maiores somam 412 de 530 chamados (78%). Outros: 14 sistemas, 118 chamados."
5. Nome completo ao passar o mouse no rótulo do eixo (`title`) e no tooltip da barra.

### O que a pessoa lê na tabela (Ver como tabela)

Todas as categorias, sem corte e sem Outros, na mesma ordem do gráfico, mais a linha Total. Coluna extra "No gráfico" com o texto "Barra própria" ou "Dentro de Outros" (não depende de cor). A soma das linhas é igual ao Total e ao total do cartão.

### Wireframe (S12, 24 sistemas)

```
Chamados por sistema (soma dos meses)
Os 10 maiores somam 412 de 530 chamados (78%). Outros: 14 sistemas, 118 chamados.

Sistema Folha...     |██████████████████████ 96
Portal do Cli...     |████████████████ 71
...                  |...
Outros (14 sistemas) |███████████ 118      [barra em cor neutra, ordem: sempre a última]
                      0      40      80     120   chamados
[Ver como tabela]
```

Linha com 32 px de altura; 11 linhas ocupam 408 px.

### Regras

- Ordem: valor decrescente; empate pela ordem alfabética pt-BR (estável entre gráfico e tabela). Outros sempre por último, mesmo se maior que as demais.
- Gatilho: até 12 categorias, mostra todas. Com 13 ou mais, mostra as 10 maiores e Outros (soma das demais, no mínimo 3 categorias dentro).
- Altura = linhas x 32 px + 56 px, entre 200 px e 480 px (11 linhas = 408 px). Hoje `altura` é fixa; vira automática no `Barras` horizontal, e quem passar `altura` explícita continua mandando (retrocompatível).
- Rótulo do eixo: continua com truncamento, mas só se desenha rótulo se a linha tiver pelo menos 24 px (nunca `interval={0}` sem espaço). Largura do rótulo: a atual de cada cartão, com limite de 40% da largura do gráfico abaixo de 640 px.
- Outros usa cor neutra da paleta (`serie-7`), com o texto "Outros" no rótulo e o número de categorias; nunca só cor.
- Gráfico empilhado e 100% (O14, T5, E7): Outros soma as contagens de cada série e o percentual é recalculado sobre a soma, nunca média de percentuais.
- Não somáveis (percentual, mediana, razão, taxa por categoria): não existe Outros. Se passar de 12 categorias, mostra as 10 primeiras, com o aviso "Mostrando 10 de N. As demais estão em Ver como tabela."
- Estatística publicada: Outros soma só categorias já publicáveis (regra de menos de 20 itens). Categoria sem estatística publicada continua só na tabela, como "k de n", e o aviso de corte diz quantas são.
- Fontes: o agrupamento nunca cruza BusinessMap e Acelerato; cada gráfico agrupa dentro da sua fonte. Nunca mistura story, frente e projeto.
- Pessoa: o padrão não se aplica a eixo de pessoa, e nenhum gráfico por pessoa é criado. O ranking é por volume de sistema, área, motivo ou projeto, com a frase "Não é um ranking" onde já existe (T5).

## Estados

- Carregando, vazio, erro e sem permissão: iguais aos do cartão atual (nada muda).
- Sucesso com até 12 categorias: sem Outros, só altura automática.
- Sucesso com agrupamento: barra Outros, frase de leitura e tabela completa.
- Amostra insuficiente: segue a regra existente; Outros não publica estatística que a categoria sozinha não publicaria.

## Interações

- Passar o mouse ou focar no rótulo: `title` com o nome completo. Foco por teclado no gráfico não existe hoje; a alternativa acessível é a tabela (ADR 0001).
- Passar o mouse na barra Outros: tooltip "Outros: 14 sistemas, 118 chamados. A lista está em Ver como tabela."
- "Ver como tabela": alterna para a tabela completa, como hoje.

## Necessidades de dados

Nenhum contrato novo. O corte e a soma de Outros são feitos na web, com as listas que as telas já recebem (mesmo caminho do `dezMaiores`, soma inteira de contagens já calculadas no servidor; não é tempo, percentil nem previsão). O back-end já devolve a lista completa de cada categoria; deve continuar devolvendo inteira (corte não pode ocorrer no servidor, para o total e a tabela fecharem).

## Microcopy

- Rótulo da barra: "Outros (14 sistemas)"; no singular nunca ocorre (mínimo 3). Substantivo conforme o gráfico: sistemas, áreas, motivos, causas, projetos.
- Frase de leitura: "Os 10 maiores somam {a} de {T} {unidade} ({p}%). Outros: {k} {substantivo}, {b} {unidade}."
- Aviso de corte sem Outros: "Mostrando 10 de {N}. As demais estão em Ver como tabela."
- Tooltip de Outros: "Outros: {k} {substantivo}, {b} {unidade}. A lista está em Ver como tabela."
- Coluna da tabela: "No gráfico"; valores "Barra própria" e "Dentro de Outros". Linha final: "Total".

## Decisões para o dono (R-DECISAO, uma por vez)

1. Quantas barras antes de agrupar. Opções: A) 10 + Outros, gatilho acima de 12 (recomendo: igual a `LIMITE_MAIORES` e E7); B) 8; C) 15. Recomendo A.
2. Teto de altura. Opções: A) 480 px (recomendo, cabe na tela sem rolar a página); B) 720 px; C) 1200 px (hoje no apontamento).
3. Apontamento por projeto e E7 mantêm o formato atual ou migram para este padrão. Recomendo migrar, para a pessoa ver o mesmo comportamento em todos os painéis; o "ver todos" do apontamento (097) continua como atalho.

## Critérios de aceite

- `CA-1` QUANDO um gráfico de barras horizontais de contagem nominal recebe até 12 categorias O SISTEMA DEVE desenhar todas, cada uma com uma barra e um rótulo próprios, sem barra Outros.
- `CA-2` QUANDO recebe 13 ou mais categorias O SISTEMA DEVE desenhar as 10 de maior valor e uma barra final "Outros (N substantivo)" com a soma das demais, em cor neutra.
- `CA-3` O SISTEMA DEVE manter Outros sempre na última posição, mesmo quando seu valor superar o de qualquer categoria.
- `CA-4` O SISTEMA DEVE ordenar as barras por valor decrescente e, em empate, por ordem alfabética pt-BR, com a mesma ordem no gráfico e na tabela.
- `CA-5` O SISTEMA DEVE calcular a altura do gráfico horizontal como linhas x 32 px + 56 px, entre 200 px e 480 px, quando o cartão não informa altura.
- `CA-6` ENQUANTO o gráfico tiver rótulos no eixo de categorias O SISTEMA DEVE garantir pelo menos 24 px de altura por linha, de modo que nenhum rótulo se sobreponha a outro (verificável em S12 com 24, 40 e 60 sistemas).
- `CA-7` QUANDO o nome da categoria excede a largura do rótulo O SISTEMA DEVE truncar com reticências e expor o nome completo em `title` no rótulo e no tooltip da barra.
- `CA-8` QUANDO a pessoa abre "Ver como tabela" de um gráfico agrupado O SISTEMA DEVE listar todas as categorias, sem Outros e sem corte, com a coluna "No gráfico" e a linha "Total", cuja soma é igual ao total do cartão.
- `CA-9` SE a categoria tem ordem de processo ou domínio fechado (coluna do quadro, prioridade, nível, relógio, natureza) ENTÃO O SISTEMA DEVE manter todas as categorias na ordem original, sem Outros, e aplicar só altura automática com teto de 720 px e rolagem vertical interna rotulada acima disso.
- `CA-10` O SISTEMA DEVE exibir, em gráfico agrupado, a frase "Os 10 maiores somam {a} de {T} {unidade} ({p}%). Outros: {k} {substantivo}, {b} {unidade}.", com a + b = T.
- `CA-11` SE a métrica por categoria não é soma (percentual, mediana, razão, taxa) ENTÃO O SISTEMA DEVE mostrar as 10 primeiras sem barra Outros e exibir "Mostrando 10 de {N}. As demais estão em Ver como tabela."
- `CA-12` QUANDO o gráfico é empilhado ou 100% (O14, T5, E7) O SISTEMA DEVE calcular Outros somando as contagens de cada série e recalcular o percentual sobre a soma, nunca a média dos percentuais.
- `CA-13` SE uma categoria tem menos de 20 itens e não publica estatística ENTÃO O SISTEMA DEVE deixá-la fora de Outros, mantê-la na tabela como "k de n" e informar quantas ficaram de fora.
- `CA-14` O SISTEMA DEVE agrupar categorias só dentro de uma mesma fonte (BusinessMap ou Acelerato) e de um mesmo nível (story, frente ou projeto).
- `CA-15` O SISTEMA DEVE aplicar o padrão só a categorias de sistema, área, motivo, causa raiz ou projeto, e nunca criar eixo, ranking ou Outros por pessoa.
- `CA-16` O SISTEMA DEVE identificar Outros pelo texto do rótulo e pelo valor, sem depender só de cor (contraste de 3:1 mínimo da barra contra o fundo).
- `CA-17` QUANDO o cartão informa `altura` explícita O SISTEMA DEVE respeitá-la, de forma que os gráficos fora da lista de afetados continuem idênticos.
- `CA-18` O SISTEMA DEVE listar o valor numérico no fim de cada barra em gráfico de série única com agrupamento ou até 12 categorias.
- `CA-19` QUANDO a largura do gráfico é menor que 640 px O SISTEMA DEVE limitar a largura do rótulo a 40% do gráfico, mantendo a barra com pelo menos 120 px de comprimento útil.

## Avaliação de acessibilidade (lido, não medido)

- Gráfico segue sendo `figure` com tabela equivalente como alternativa textual principal (ADR 0001): lido.
- `title` em rótulo SVG não é acessível por teclado nem leitor de tela; a tabela completa cobre: lido.
- Contraste da barra Outros e alvo de 24 px por linha: lido; o QA mede (`@axe`).

## Fora do escopo

Mudar contrato de API, criar visão de pessoa, gráfico de rolagem infinita, ou mexer em gráficos de colunas verticais e histogramas.
