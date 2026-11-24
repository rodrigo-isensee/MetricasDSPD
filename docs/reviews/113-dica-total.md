---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-dica-total
commit: b2cbb864585b3df6d321fe5cd59d11a73c6a74e1
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-604, dica com o total nas barras empilhadas (E17.2)

Branch `feature/113-dica-total` do repositório do front, head `3a764f7a` sobre `a46d8477` (develop). O `Revisar-sha` do brief (`b2cbb864`) é do repositório do back; o head revisado aqui é `3a764f7ad39a5e8f9a64e35c0ab85071fdf8396f`. Diff: 8 arquivos, 42 linhas de código (`Barras.tsx` +33, `TooltipTema.tsx` +8 −1, `CartaoO7.tsx` 1 linha) e 4 arquivos de teste. Dentro do teto H1. Sem PR: a suíte inteira fica para o CI; este parecer não afirma CI verde.

## O que foi lido

- `Barras.tsx`: `comTotal = modo === 'empilhado' && unidade !== '%'`; o total é a soma dos valores recebidos por categoria (`totalDe`), sem chamada nova à API. A dica recebe `total(rotulo)`, chaveado pelo mesmo `__rotulo` do eixo (com o sufixo "(em andamento)"), e o mês em andamento entra no texto do total. Cada `Cell` ganha `role="img"` e `aria-label` "total. tipo: valor". A tabela equivalente ganha a coluna `Total (<unidade>)` e, com `agrupar`, a linha de soma também. Fora do agrupado e do percentual: confere.
- `TooltipTema.tsx`: o total entra antes da lista; a lista segue na ordem do `payload`, que é a ordem das `Bar` (a da legenda). Sem `total`, a dica fica como antes.
- `CartaoO7.tsx`: rótulo `<mês> - Entrada` / `<mês> - Saída`. Na tabela do O7 cabe: o rótulo cresce 3 caracteres e a tabela ganha uma coluna (`Total (cards)`); o teste `semanal.test.tsx` confere as células `['3', '3', '6']`.
- Outros gráficos: o `Barras` empilhado tem 15 chamadores (`grep modo="empilhado"`). Contagens (O1, O4, O7, O12, O15, O18, S3 absoluto, fluxo, inícios, Histograma) somam com sentido. S3 em proporção e Motivos usam `%` e ficam fora. O T1 não (A1).

## Detalhe

- A1: a soma de medianas não é a mediana do total, e o brief pede "sem métrica nova". Sugestão: prop explícita no `Barras`, ligada só nos cartões de contagem, em vez de inferir por `modo` e `unidade`; o T1 fica sem total, com teste que prove isso.
- S1 rodou em cópia por `git archive 3a764f7a` numa pasta de `mktemp -d`, 2 workers.

## Achados

- A1 (bloqueante) web/src/components/charts/Barras.tsx:298 · total inferido pelo `modo` alcança o T1 (CartaoT1.tsx:68), que empilha medianas por bloco: a soma vira número de tempo novo fora da biblioteca (T2.5), ao lado de "P85 do total". Total opt-in só nos cartões de contagem (S1).
- A2 (recomendado) web/src/components/charts/TooltipTema.tsx:14 · o comentário de `nota` ficou acima do de `total`; a doc de `nota` perdeu o dono. Mover o bloco de `total` para antes do de `nota`.
- A3 (recomendado) web/src/components/charts/TooltipTema.tsx:28 · a dica repete o rótulo: o título "out/2026 - Entrada (em andamento)" e logo abaixo "out/2026 - Entrada: 5 cards (em andamento, ainda pode mudar)". Decisão de texto do UX (revisa em paralelo); talvez o total substitua o título.
- A4 (recomendado) web/src/components/charts/barras-total.test.tsx:105 · o teste se diz "agrupado, percentual e unidade em % não ganham total", mas só desenha o agrupado; o modo `percentual` não tem caso.

## Sondas

- S1 · `Barras` com as props do T1 (empilhado, dias úteis, blocos 2/3/4/1, "P85 do total: 12") · espera: sem coluna Total · obtido: coluna `Total (dias úteis)` com 10

## Testes

- A suíte do item não foi rodada aqui: a carga de 1 minuto ficou acima de 4 (6 a 8) na maior parte da janela. A sonda S1 rodou com 2 workers numa janela em que a carga leu 3,90 antes e 8,76 no início da execução (a medida subiu entre a espera e a rodada).
- Sem mutantes: o diff não mexe em guarda de controle; a ligação do total (`comTotal`) é o próprio A1.

## Volta

Com A1 corrigido (total opt-in, T1 fora, teste que prova o T1 sem total), revalido só o delta.

## Revalidação 1 (head 81f219ed)

Delta lido: `git diff 5758e9a 81f219e` (do commit deste parecer ao head), 15 arquivos, código em `Barras.tsx` (+11 −1), `TooltipTema.tsx` (+31 −5), `Histograma.tsx` e 11 chamadores com uma linha cada; testes em `barras-total.test.tsx`, `sustentacao.test.tsx` e `tatico.test.tsx`. `forge-check parecer delta docs/reviews/113-dica-total.md` não serve aqui: responde `commit "b2cbb864…" não existe`, porque o `commit` do frontmatter é o carimbo do back.

- A1 resolvido: `somaTotal` (padrão `false`) entra na guarda `comTotal` (Barras.tsx:304). Ligado em O1 (2 gráficos), O4 só por tipo, O7, O11 backlog, O12, O14 entregues por origem, O15, O18, O19 bloqueio por motivo, O24 inícios, S3 só no absoluto e Histograma empilhado. T1, Motivos e `CartaoMetrica` não passam a prop. Cada ligado soma contagem de verdade (itens, cards, acordos, bugs, chamados, inícios). O O19 soma dias úteis por motivo, que é soma e não percentil: cada linha tem uma série só, e a linha "Outros" soma dias de motivos. Os testes do T1 sem total (gráfico, tabela e dica) passam e matam o mutante M1.
- A2 resolvido: a doc de `total` fica antes da de `nota`, e cada uma tem a sua.
- A3 resolvido: com total, o cabeçalho sai e o total é a única linha em negrito (teste `.font-semibold` com 1).
- A4 segue aberto (recomendado): o teste 182 ainda não desenha o modo `percentual`.
- Novo bloqueante A5: a unidade por linha vale para todo valor numérico do `payload`, e a linha sobreposta (`linha`) também está nele. O O18 mostra "Bugs por card: 0,50 cards" e o O12, "% vencidos: 12% acordos" (sonda S2).

## Achados da revalidação 1

- A5 (bloqueante) web/src/components/charts/TooltipTema.tsx:78 · a unidade das barras vai também na linha sobreposta: no O18 sai "Bugs por card: 0,50 cards" e no O12, "% vencidos: <n>% acordos". Com unidade errada, o número fica errado. Sugestão: só acrescentar a unidade quando `p.dataKey` está em `cores` (as séries empilhadas), ou passar a unidade por chave. Precisa de teste com `linha`.
- A4 (recomendado) web/src/components/charts/barras-total.test.tsx:182 · continua sem caso para o modo `percentual`.

## Sondas da revalidação 1

- S2 · `Barras` empilhado com `somaTotal`, unidade "cards", `linha` densidade com `formatar` 0,00 e dica aberta sobre out/2026 · espera: `Bugs por card: 0,50` · obtido: `Bugs por card: 0,50 cards`

## Testes da revalidação 1

Rodados numa cópia feita com `git archive 81f219e` numa pasta de `mktemp -d`, com 2 workers:

- `barras-total.test.tsx`, `sustentacao.test.tsx` e `tatico.test.tsx`: 3 arquivos, 63 testes verdes.
- Mutante M1: sem `somaTotal &&` em Barras.tsx:304. Morto: 3 falhas, os 2 testes do T1 em `barras-total` e o A1/A2/A3 do `tatico.test.tsx`.
- Suíte inteira: fica para o CI do PR. Ainda não há PR.

## Volta 2

Com A5 corrigido e um teste da dica com `linha`, revalido só o delta.

## Revalidação 2 (head e101c4ff)

Delta lido: `git diff 81f219e e101c4f -- web/`, 2 arquivos. `forge-check parecer delta` segue respondendo `commit "b2cbb864…" não existe` (o carimbo é do back).

- A5 resolvido: em TooltipTema.tsx:78 a unidade só entra quando `p.dataKey` está em `cores`. O `Barras` passa `unidade` e `cores` juntos, só com `comTotal`, e `cores` vem de `cfg` (as séries empilhadas). A chave da linha sobreposta fica fora: O18 `densidade` contra `semBug`/`comBug`; O12 `pct` contra as séries de acordos. Assim saem "Bugs por card: 0,50" e "% vencidos: 12%", sem a unidade das barras.
- Teste novo em barras-total.test.tsx:101: as linhas da dica com a linha sobreposta são `Melhoria: 100 cards`, `Incidente: 32 cards`, `Bugs por card: 0,50`. O teste do ponteiro agora confere a coluna em andamento e a fechada (`set/2026 - Entrada: 132 cards`).
- A4 segue aberto (recomendado, vira cartão depois do merge): sem caso para o modo `percentual`.

## Testes da revalidação 2

Rodados numa cópia feita com `git archive e101c4f` numa pasta de `mktemp -d`, com 2 workers:

- `barras-total.test.tsx`: 16 testes verdes.
- Mutante M2: sem `cores?.[String(p.dataKey)] &&` em TooltipTema.tsx:78. Morto: 1 falha, o teste novo da linha sobreposta.
- Suíte inteira: fica para o CI do PR.

## Parecer

Aprovado no head `e101c4ff`. Sem bloqueante aberto; A4 é recomendado.
