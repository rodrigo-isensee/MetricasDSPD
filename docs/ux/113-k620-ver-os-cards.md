# Ver os cards no O12 e no O10 (K-620, pedido 113, E18.452)

Autor: ux-designer · 2026-11-27 · estado: **aguardando o usuário** (a especificação não passou por protótipo nem por validação;
ver "Validação").

Fontes lidas: ordem do dono de 24/11 20:06 e correção das 20:07 (pedido 113, bloco Decisões); ADR 0020 (lista de card, nunca de
pessoa); contrato `packages/contratos/src/lista-cards.ts`; rota `GET /api/v1/metricas/{O10|O12}/cards` e biblioteca
`packages/metricas/src/businessmap/lista-cards.ts` (worktree `k620`, mesmo código da develop `172973a01`); `CartaoO10.tsx`,
`CartaoO12.tsx`, `CartaoO2.tsx` e `TabelaDados.tsx` (worktree `front`, só leitura); `docs/architecture/114-tabelas-modernas.md`
(contrato do componente de tabela do pedido 114). Não lido: ADR 0020 inteira (só o que o brief e o contrato citam).

## Objetivo
Quem lê o O12 (Acordos e vencidos) ou o O10 (Envelhecimento do backlog) vê um número ou um histograma e não sabe **quais**
cards estão por trás. O componente único "Ver os cards" abre, no próprio cartão, a lista de cards (nunca de pessoas) que
compõe o número, com o link de cada um no BusinessMap, para a conversa de acompanhamento acontecer em cima do card.

## Personas / contexto de uso
- **Líder de equipe / coordenador (uso operacional, semanal):** lê o O12 e o O10 na aba Operacional, em desktop, e quer
  "quais são os vencidos" e "quais estão mais velhos no backlog" para ir ao card e agir. (Hipótese H1: a persona e a
  frequência vêm do pedido do dono, não de pesquisa; confirmar na validação.)
- **Leitor ocasional (gestor, leigo):** vê o painel no celular (375 px) de vez em quando; precisa que a lista seja legível
  sem rolar a página de lado.

## Fluxo
1. A pessoa vê o cartão (O12 ou O10) com os filtros da tela aplicados e o botão **Ver os cards (N)**, onde N é a contagem do
   próprio cartão.
2. Ativa o botão (clique, Enter ou Espaço). O painel **abre embaixo do conteúdo do cartão, dentro dele**, sem modal e sem
   trocar de página; o botão passa a **Ocultar os cards (N)** com `aria-expanded="true"`.
3. Na primeira abertura o componente busca a lista (carregando → tabela). Fechar e reabrir não busca de novo enquanto os
   filtros e a data de referência forem os mesmos.
4. Na tabela, a pessoa ativa o link do card; o BusinessMap abre **em outra aba**; o painel permanece como estava.
5. Alternativos: lista vazia; erro (tentar de novo); "sem dado real" (motivo); mais cards do que a primeira página (Carregar
   mais); link indisponível (só o identificador); mudança de filtro com o painel aberto (a lista é refeita).

## Alternativas consideradas (ideação resumida)
| # | Alternativa | Prós | Contras |
|---|---|---|---|
| A | **Painel inline no cartão (divulgação), escolhida** | sem foco preso; funciona a 375 px; o número e a lista ficam lado a lado; nenhum componente novo de camada; leitor de tela segue a ordem natural | o cartão fica mais alto quando aberto |
| B | Diálogo modal com a tabela | foco no assunto | exige armadilha de foco e retorno de foco (não há `Dialogo` na biblioteca `ui`); ruim em 375 px; esconde o filtro que define a lista |
| C | Página própria (`/operacional/o12/cards`) | URL compartilhável, espaço total | tira a pessoa do painel; rota nova; perde o contexto do gráfico; o dono pediu "uma opção" no cartão |
Matriz impacto × esforço: A alto/baixo, B alto/médio, C médio/alto. A cobre o pedido com o menor esforço e sem componente novo
de camada. Compartilhar por URL fica fora (não pedido).

## Telas

### Botão e painel nos dois cartões
- **Componente:** `VerOsCards` (único; recebe `metrica: 'O10' | 'O12'`, `filtros`, `total` do cartão e o rótulo do conjunto).
  Reaproveita `Botao`, `TabelaDados` (pedido 114: ordenar, seletor de linhas, ordem padrão, `ordemFixa`, estado vazio),
  `EstadoErro`, `EstadoSemDadoReal`, `EsqueletoCartao` e `fmtInteiro`/`fmtData`. Nenhuma biblioteca nova. O hook de dados é um
  `useListaCards(id, filtros, { ativo })`, com chamada só quando o painel abre.
- **Onde fica o botão no O12:** no fim do conteúdo do cartão, **abaixo da lista "Vencidos por mês, k de n"**, alinhado à
  esquerda; rótulo "Ver os cards vencidos (N)", N = `totais.vencidos` do cartão. O painel abre logo abaixo do botão.
- **Onde fica o botão no O10:** no cabeçalho do bloco da visão do time ("Tudo o que está registrado"), **abaixo do
  histograma da visão do time e antes da evolução por tipo**; rótulo "Ver os cards do backlog (N)", N = `time.n`. A lista é
  só da visão do time (decisão do dono, 24/11 20:07). Se o bloco da visão do cliente ainda existir na tela (a retirada é
  item à parte do dono), **ele não ganha botão**.
- **Uma ação primária por seção:** o botão é secundário (mesmo estilo de "Ver os parados" do O2), nunca primário.
- **Sem botão quando N = 0:** o cartão não mostra o botão e escreve uma linha de apoio: "Nenhum acordo vencido neste
  período." (O12) / "Nenhum card no backlog da visão do time." (O10).
- **O10 com menos de 20 itens (H2, a confirmar):** a lista de cards **continua disponível**: é a relação dos itens, não
  estatística; o painel não calcula média, percentil nem percentual (regra dos 20 itens vale para o que o histograma publica).
- **Wireframe (aberto, desktop):**
```
[ Cartão O12 ... gráfico ... lista "k de n" ]
[ Ocultar os cards vencidos (7) ]
┌ Cards vencidos · acordos até 27/11/2026 · 7 cards ────────────────────┐
│ Linhas visíveis [10 v]                        Mostrando 7 de 7         │
│ Card (id, título) | Tipo | Mês | Acordado em | Situação | Atraso (du)  │
│ 48213 Revisar ... ↗| ... | 2026-10 | 14/10/2026 | Aberto, vencido | 31,0 │
└────────────────────────────────────────────────────────────────────────┘
```
- **Wireframe 375 px:** o botão ocupa a largura toda (altura 44 px); o painel é um bloco único com a tabela dentro da região
  rolável do `TabelaDados`; a **primeira coluna (Card) fica fixa à esquerda**, as demais rolam **dentro da tabela**; a página
  não rola na horizontal (`scrollWidth <= innerWidth`). Cabeçalho do painel quebra em linhas (título, contagem, data).

### Colunas e ordenação
**O12 (cards vencidos).** Dados: `cardId, titulo, tipo, link, mesAcordo, dataAcordada, situacao, diasAtrasoUteis`.
| Coluna | Conteúdo | `ordenar` (114) |
|---|---|---|
| Card (primeira, `th scope="row"`) | `cardId` e `titulo`; o título é o texto do link; `cardId` à frente, em texto | `texto` (por título) |
| Tipo | `tipo` | `texto` |
| Mês do acordo | `mesAcordo` como "out/2026" (`fmtMes`) | `data` (valor `mesAcordo`) |
| Acordado em | `dataAcordada` como dd/mm/aaaa | `data` |
| Situação | "Aberto e vencido" · "Entregue com atraso" · "Descartado após o prazo" (texto, não só cor) | `texto` |
| Atraso (dias úteis) | `diasAtrasoUteis` com uma casa decimal quando houver (`fmtDiasUteis`), alinhado à direita | `numero` com `celula(exibir, valor)` (achado A1 do arquiteto) |
- **Ordem padrão:** a do servidor, **atraso decrescente, desempate por `cardId`**; é a ordem de chegada ao componente (114).

**O10 (backlog da visão do time).** Dados: `cardId, titulo, tipo, link, idadeDiasCorridos, idadeDiasUteis, faixa`.
| Coluna | Conteúdo | `ordenar` |
|---|---|---|
| Card (primeira) | igual ao O12 | `texto` |
| Tipo | `tipo` | `texto` |
| Idade (dias corridos) | inteiro, direita | `numero` |
| Idade (dias úteis) | `fmtDiasUteis`, direita | `numero` com `celula()` |
| Faixa de idade | o rótulo do histograma, com o sufixo "dias" ("91-180 dias", "366+ dias") | `numero` por `idadeDiasCorridos` |
- **Ordem padrão:** a do servidor, **idade em dias corridos decrescente, desempate por `cardId`** (a faixa e o histograma do
  O10 estão em dias corridos; o dono também pediu dias úteis, por isso as duas colunas).

**Proibido nas duas tabelas:** qualquer coluna de pessoa, responsável, solicitante, área solicitante ou responsabilidade do
atraso (o contrato é `.strict()` e não traz); sem barra de comparação (`BarraCelula`), sem posição (nº 1, 2, 3) e sem
destaque de primeira ou última linha, para a lista não virar ranking de entrega. O título do card é o único texto livre,
já publicado no O2 e no Bloqueados.

### Limite de linhas e "Carregar mais"
- O componente pede `pageSize=200` (o máximo da rota) e `page=1`. O seletor "Linhas visíveis" do 114 (5, 10 padrão, 25, 50,
  Todas) atua sobre as linhas carregadas.
- Se `itensMeta.total` > linhas carregadas (O10 pode ter milhares): aviso "Mostrando os 200 cards mais antigos de {total}" e o
  botão **Carregar mais 200**, que pede a página seguinte e **acrescenta** as linhas. Enquanto faltar carregar, **a ordenação
  por título de coluna fica desligada** (`ordemFixa`, ordem do servidor), para não ordenar só um pedaço e parecer o todo;
  quando `total` = carregadas, a ordenação do 114 liga.
- Todos os dois ficam sem a coluna de "posição".

### Link do card no BusinessMap
- `link` não nulo: o título (primeira coluna) é um `<a href={link}>` com `target="_blank"` e `rel="noopener noreferrer"`;
  nome acessível "Abrir o card {cardId} no BusinessMap (abre em outra aba)", e um ícone externo `aria-hidden`.
  O front **só pinta o `href` que veio do contrato** e não monta URL (o servidor monta, `link-card.ts`).
- `link` nulo (endereço do BusinessMap não configurado, ou id sem dígitos): mostra `{cardId} {título}` como texto e, uma vez
  só abaixo da tabela, "Sem link: o endereço do BusinessMap não está configurado." (linha de apoio, não erro).

### Estados do painel
| Estado | Comportamento |
|---|---|
| carregando | `EsqueletoCartao` no painel, `aria-busy="true"`, texto de status "Carregando os cards…" (`role="status"`) |
| vazio | tabela do 114 com o texto "Nenhum card nesta seleção." (só ocorre se a lista vier vazia mesmo com N > 0, por mudança de dado entre as chamadas) |
| erro | `EstadoErro` no painel: "Não foi possível carregar os cards. Tente de novo." com o botão **Tentar de novo**; o resto do cartão segue |
| sem dado real | `EstadoSemDadoReal` com o `motivo` do contrato; sem tabela, sem número |
| sucesso | tabela; cabeçalho "Cards vencidos · {N} cards" / "Cards do backlog · {N} cards", mais "Posição em {dd/mm/aaaa}" com `dataReferencia` |
| sem permissão | não existe: a API é a mesma dos cartões; falha de acesso cai em erro |
- O total do painel é o de `itensMeta.total` da lista; se for diferente do N do botão (dado mudou), vale o da lista, sem erro.

### Interações
- Botão: alterna painel; foco **permanece no botão** (padrão de divulgação, sem mover o foco).
- Mudar filtro/período com o painel aberto: o painel continua aberto e a lista é refeita (carregando → tabela); o anúncio
  informa a nova contagem. Voltar ao padrão do 114 (10 linhas, ordem padrão) a cada refeita.
- Fechar: apenas esconde; reabrir com os mesmos filtros não repete a chamada.
- Esc não é necessário (não é modal).

## Necessidades de dados
- `GET /api/v1/metricas/O12/cards` e `/O10/cards`, query = a mesma do cartão (equipe, setor, tipo, sistema, período, data de
  referência) mais `page` e `pageSize` (máx. 200); resposta `listaCardsO12 | listaCardsO10 | semDadoReal`, com `itens`,
  `dataReferencia` e `itensMeta {page, pageSize, total}`. Sem gravação. Cabeçalho `ETag` aproveitado pelo navegador.
- Nada novo para o back. **Pendência para a validação:** nenhuma; o contrato já traz tudo que as colunas pedem.

## Microcopy
- Botões: "Ver os cards vencidos (N)" · "Ver os cards do backlog (N)" · "Ocultar os cards vencidos (N)" · "Ocultar os cards do
  backlog (N)" · "Tentar de novo" · "Carregar mais 200".
- Títulos do painel: "Cards vencidos" · "Cards do backlog da visão do time".
- Apoio: "Estes são os cards que formam o número do cartão, com os mesmos filtros da tela." · "Mostrando {k} de {total}" ·
  "Mostrando os 200 cards mais antigos de {total}".
- Erro: "Não foi possível carregar os cards. Tente de novo." Sem culpa do usuário.
- Anúncios (`aria-live="polite"`): "{N} cards carregados." · "Carregando os cards." · "Não foi possível carregar os cards."
- Situação do O12: "Aberto e vencido" · "Entregue com atraso" · "Descartado após o prazo".

## Acessibilidade (WCAG 2.2 AA) · tudo `lido` (código e contrato), nada `medido`; o QA mede com `@axe`
- Botão com `aria-expanded` e `aria-controls` apontando para o painel; painel `role="region"` com `aria-labelledby` no título (lido).
- Tabela: `caption` = legenda, `th scope="col"`/`row`, ordenação com `aria-sort` e anúncio do 114 (lido).
- Link: nome acessível diz o destino e "abre em outra aba"; não depende de cor (sublinhado) (lido).
- Situação e faixa sempre em texto; não há coluna só de cor (lido).
- Alvos: botão e "Carregar mais" com altura mínima de 44 px; links de linha com alvo ≥ 24 px (lido).
- Foco visível e ordem lógica: botão → painel (seletor de linhas, cabeçalhos, links) → próximo conteúdo (lido).
- `prefers-reduced-motion`: sem animação de abertura (lido).
- Contraste: tokens do tema, texto 4.5:1 (lido; sem medição).

## Critérios de aceite
Alvo: `react-frontend`; o `qa-engineer` converte cada `CA-n` em teste (`CA-n` no nome).
- `CA-1` QUANDO o cartão O12 tem `totais.vencidos` > 0 O SISTEMA DEVE mostrar, abaixo da lista "Vencidos por mês", o botão "Ver os cards vencidos (N)" com N igual a `totais.vencidos`.
- `CA-2` QUANDO o cartão O10 tem `time.n` > 0 O SISTEMA DEVE mostrar o botão "Ver os cards do backlog (N)" com N igual a `time.n`, no bloco da visão do time, e nenhum botão no bloco da visão do cliente.
- `CA-3` SE a contagem do cartão é 0 ENTÃO O SISTEMA DEVE ocultar o botão e escrever a linha de apoio do estado vazio do cartão, sem chamar a API de lista.
- `CA-4` ENQUANTO o painel nunca foi aberto O SISTEMA DEVE NÃO chamar `GET /metricas/{O10|O12}/cards`.
- `CA-5` QUANDO a pessoa ativa o botão (clique, Enter ou Espaço) O SISTEMA DEVE abrir o painel dentro do cartão, mudar o rótulo para "Ocultar os cards …", definir `aria-expanded="true"` e manter o foco no botão.
- `CA-6` QUANDO o painel abre pela primeira vez O SISTEMA DEVE chamar a API com os mesmos filtros e a mesma data de referência do cartão, `page=1` e `pageSize=200`, e mostrar o estado "Carregando os cards…" com `aria-busy="true"` até a resposta.
- `CA-7` QUANDO a pessoa oculta e reabre o painel sem mudar filtro ou data O SISTEMA DEVE NÃO repetir a chamada.
- `CA-8` QUANDO a resposta do O12 chega O SISTEMA DEVE mostrar as colunas Card, Tipo, Mês do acordo, Acordado em, Situação e Atraso (dias úteis), na ordem recebida (atraso decrescente, desempate por `cardId`).
- `CA-9` QUANDO a resposta do O10 chega O SISTEMA DEVE mostrar as colunas Card, Tipo, Idade (dias corridos), Idade (dias úteis) e Faixa de idade, na ordem recebida (idade em dias corridos decrescente, desempate por `cardId`).
- `CA-10` O SISTEMA DEVE NÃO exibir, em nenhuma das duas tabelas, nome, responsável, solicitante, área solicitante, responsabilidade do atraso, posição ordinal, barra de comparação nem destaque de primeira ou última linha.
- `CA-11` QUANDO `link` não é nulo O SISTEMA DEVE renderizar o título como `<a>` com o `href` recebido, `target="_blank"`, `rel="noopener noreferrer"` e nome acessível "Abrir o card {cardId} no BusinessMap (abre em outra aba)".
- `CA-12` QUANDO `link` é nulo O SISTEMA DEVE mostrar `{cardId} {título}` como texto, sem `<a>`, e a linha "Sem link: o endereço do BusinessMap não está configurado." uma única vez.
- `CA-13` QUANDO `situacao` é `aberto-vencido`, `entregue-com-atraso` ou `descartado-apos-prazo` O SISTEMA DEVE mostrar, respectivamente, "Aberto e vencido", "Entregue com atraso" e "Descartado após o prazo", em texto.
- `CA-14` ENQUANTO `itensMeta.total` é maior que as linhas carregadas O SISTEMA DEVE mostrar "Mostrando os 200 cards mais antigos de {total}", o botão "Carregar mais 200" e **nenhum** botão de ordenação nos cabeçalhos.
- `CA-15` QUANDO a pessoa ativa "Carregar mais 200" O SISTEMA DEVE pedir `page` + 1, acrescentar as linhas às já mostradas e, ao completar `total`, habilitar a ordenação por cabeçalho do componente de tabela do pedido 114.
- `CA-16` ENQUANTO todas as linhas estão carregadas O SISTEMA DEVE permitir ordenar por qualquer coluna declarada com `ordenar`, com `aria-sort` no cabeçalho ativo, e a coluna numérica formatada DEVE ordenar pelo valor (não pelo texto "31,5").
- `CA-17` QUANDO a resposta é `{ estado: 'sem-dado-real', motivo }` O SISTEMA DEVE mostrar o `motivo` no `EstadoSemDadoReal` e nenhuma tabela nem número.
- `CA-18` SE a chamada falha ENTÃO O SISTEMA DEVE mostrar "Não foi possível carregar os cards. Tente de novo." com o botão "Tentar de novo", manter o restante do cartão e, ao ativar o botão, repetir a chamada.
- `CA-19` SE a lista vem vazia ENTÃO O SISTEMA DEVE mostrar "Nenhum card nesta seleção." dentro do painel.
- `CA-20` QUANDO o filtro, o período ou a data de referência muda com o painel aberto O SISTEMA DEVE refazer a chamada com os novos valores, manter o painel aberto e anunciar "{N} cards carregados." em `aria-live="polite"`.
- `CA-21` O SISTEMA DEVE NÃO calcular nem exibir média, percentil ou percentual dentro do painel (a lista é de itens; as estatísticas continuam só no cartão).
- `CA-22` ONDE a viewport tem 375 px de largura O SISTEMA DEVE mostrar o botão com largura total e altura mínima de 44 px, manter a primeira coluna fixa e não gerar rolagem horizontal da página (`document.scrollingElement.scrollWidth <= innerWidth`).
- `CA-23` O SISTEMA DEVE ligar o botão ao painel por `aria-controls`, com o painel como `role="region"` rotulado por seu título.
- `CA-24` O SISTEMA DEVE NÃO conter no componente nem nas chamadas campo que não esteja no contrato `listaCardsO10`/`listaCardsO12` (a resposta é `.strict()`; o front lê só os campos do contrato).

## Validação
Esta é a especificação (E18.452). **Não houve protótipo HTML nem validação do usuário.** Estado: **aguardando o usuário**. Para
validar, o usuário confirma (frase literal, com data, via Jarvis):
1. Painel inline no cartão (alternativa A) em vez de modal ou página própria (R-DECISAO: recomendada A).
2. Que o O10 mostra a lista com menos de 20 itens (H2) e não só com 20 ou mais.
3. Que "Carregar mais" desliga a ordenação por coluna até carregar tudo (proposta do UX para não ordenar só um pedaço).
4. Que a retirada do bloco da visão do cliente no O10 (decisão de 24/11 20:07) é item à parte (a especificação só põe botão na visão do time).
Hipóteses sem confirmação do usuário: H1 (persona e frequência) e H2 (lista com n menor que 20).
