# Pedido 115: desenho dos consertos de cálculo K-656 (meses parciais), K-657 (T4) e K-659 (T2)

Pedido 115, etapa E2.1 (`software-architect`), com a volta E2.4 pelo review E2.3 (`docs/reviews/115-consertos-calculo.md`) e pela decisão do dono P-115-1 = 1b. Só desenho, sem código. Código lido na worktree do back `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-back` (develop `e2216dd4`) e do front `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-front` (develop `039a6ac2`); caminhos do back são relativos à worktree do back, e os `web/...` à do front. Fontes dos defeitos: `docs/qa/115-sustentacao.md` (DEF-1, DEF-3), `docs/qa/115-operacional.md` (D2, D4), `docs/qa/115-tatico.md` (D1, D2, D3, D6, D9).

Afrouxa regra: não neste desenho. A opção 5a da P-115-5 (seção 5) afrouxaria a META85 só no item B1a e só vale se o dono escolher. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda. Mecanismo novo: nenhum (usa `mesesEntre`, `VersaoCriterio`, `marcacoesNoPeriodo` e `MapaCalor`, que já existem).

## Volta do review E2.3 (um achado por linha)

| Achado | O que mudou no desenho | Onde |
|---|---|---|
| A1 | Lotes cortados com lista fechada de arquivos e contagem pela regra do `forge-check classe` (testes e `changelog.d/` fora; docs gerados dentro). O B1a não cabe em 10 arquivos (21 páginas de exemplo regeneradas) e vai ao dono como P-115-5 | §4, §5 |
| A2 | T4 D1 em lote próprio (B3), com a sua versão de critério | §4 B3 |
| A3 | F1 cortado em F1a (textos sem contrato novo), F1b-1 e F1b-2 (marca de mês parcial, por painel) e F1c (3 estados do T4) | §4 |
| A4 | Ordem explícita: F1a e F3 só depois do K-662; F0 (subir versões no front) só depois de B1a e B3 publicados; F1b e F1c só depois do F0 | §4 Ordem |
| A5 | 12 semanas dão 7 baldes no O7 (abr parcial a out em andamento). A frase de `CartaoO7.tsx:39` passa a dizer a janela em datas, e não "N meses" | §1 O7, §4 F1a |
| A6 | Efeito da calibração declarado: 60 dias de selo de calibração no lugar de Dentro/Fora da meta nas 21 métricas do `afeta`, e no T4 | §1 Risco, §2 D1 |
| A7 | `afeta` com a lista fechada: os ids do EI do fluxo são `EI_FL1`, `EI_FL2` e `EI_FL3` (`businessmap/ei.ts:26-28`) | §1 Critério |
| A8 | Citação corrigida: só `core/core.cobertura.test.ts:178` espera o defeito; `core/core.test.ts:219` continua verde | §4 B1a |
| A9 | Aceito: o front deriva o mês parcial de `mes` e `base.janela`; sem campo `parcial` no contrato. B1b e B1c deixam de existir. O porquê, com evidência, abaixo | §1 Contrato |
| A10 | Estado pela soma exata; a frase de cresce e diminui diz a diferença de itens, então razão 1,00 com "cresce" (251 contra 250) fica explicada. Caso no teste do B3 | §2 D1 |
| A11 | O7 com duas tabelas, cada uma numa janela só e dita na tela (D4: "uma só janela por tabela"), sem mudar a F4 | §1 O7, §4 F1a |
| A12 | DEF-3 está no K-658 (quadro: "Sustentação S1 a S6 (DEF-2, DEF-3)") | Fora deste desenho |

## Resumo

| Cartão | Conserto | Mudança de critério (T2.6) | Muda contrato | Pergunta ao dono |
|---|---|---|---|---|
| K-656 | `mesesEntre` passa a devolver o mês como **interseção do mês com o período** (inclui o mês parcial inicial e corta o último no fim do período); o front marca o mês parcial | sim, uma versão para as 21 métricas mensais | não (A9) | **P-115-5** (teto de arquivos do B1a) |
| K-657 (D1) | situação da fila em 3 estados pela soma: cresce, estável, diminui | sim (o rótulo muda na igualdade) | sim, aditivo: `situacaoFila` | não |
| K-657 (D2) | o mínimo de 20 conta itens, não eventos | sim | não na forma; muda o significado de `classes[].n` e a unidade da base | **P-115-2** |
| K-657 (D6) | texto do backlog acompanha o cálculo | não, se a resposta for 3a | não | **P-115-3** |
| K-657 (D9) | meta sem "trimestre" | não, se a resposta for 4a | não | **P-115-4** |
| K-659 (D3) | P-115-1 = 1b: a Fila continua contando no mapa de calor do T2, numa coluna separada com a frase "antes de o relógio começar" | não (número publicado não muda) | não | respondida (1b) |

Fora deste desenho: DEF-3 (S4, % de nível com o n da prioridade e tempo em janela diferente da linha) não é o defeito de mês parcial; está no **K-658** (quadro, linha do K-658: "Sustentação S1 a S6 (DEF-2, DEF-3)"). Se a correção pedir o mínimo por nível, vira pergunta ao dono nesse cartão, como manda o próprio parecer.

## 1. K-656: séries mensais perdem o mês parcial inicial

### Causa (uma só, na biblioteca)
`packages/metricas/src/core/series.ts:56-66` (`mesesEntre`) só lista meses cujo dia 1 está dentro do período (linha 59 pula o mês inicial) e estende o último mês até o dia 31 mesmo depois do fim do período. Os cartões somam os meses e chamam isso de período: `acelerato/s3.ts:27` e `:59` (`base = total` dos meses, enquanto `janela.total`, já certo, não é usado pela tela), `s5.ts:41`, `s6.ts:36`, `s7.ts:46`, `businessmap/o7.ts:21`, `o12.ts:39`, `o15.ts:47`, `o18.ts:49`. Efeitos medidos pelo QA: S3 4s 77 contra 202; S7 202 na manchete e 77 na tabela; O12 12s conta prazos até 31/10 e perde 18 a 31/07; O7 começa em 01/05 com base escrita "10/04".

### Conserto
Na biblioteca (T2.5), não em cada métrica:

```ts
export interface Balde {
  chave: string
  inicioDia: number   // max(dia 1 do mês, início do período)
  fimDia: number      // min(último dia do mês, fim do período)
  emAndamento: boolean // como hoje: último dia do MÊS > hoje
  parcial: boolean     // o balde não cobre o mês inteiro; interno à biblioteca (testes), não vai ao contrato (A9)
}
```

- `mesesEntre(inicioDia, fimDia, hojeDia)` começa no mês de `inicioDia` (sem pular) e corta cada balde no período. Invariante: a soma dos baldes é exatamente o período, sem buraco nem sobra.
- `chave` continua `AAAA-MM` (o front já ordena e rotula por ela).
- Nenhuma métrica muda a lógica: todas já filtram por `b.inicioDia`/`b.fimDia`. Com o corte, a soma dos meses passa a bater com o total do período nas 20 chamadas (o review conferiu: 18 filtram pelo balde, O10 é foto com `Math.min(b.fimDia, ref)`, T11 já começa no dia 1 e termina hoje e não muda).
- S3: `base` continua sendo a soma dos meses, que agora é igual a `janela.total` (o teste exige a igualdade).
- Mês parcial com menos de 20 itens: a regra de amostra pequena (decisão 4a) já se aplica por mês; nada novo.

Por que mudar `mesesEntre` em vez de criar uma função nova só para as 8 métricas citadas: as outras 12 chamadas (`acelerato/ei.ts:87`, `s8.ts:24`, `s12.ts:34`, `businessmap/ei.ts:84`, `o9.ts:31`, `o10.ts:55`, `o11.ts:23`, `o13.ts:14`, `o16.ts:23`, `o24.ts:109`, `o25.ts:73`, `t11.ts:39`) têm o mesmo defeito. Duas funções deixariam o defeito vivo onde ninguém olhou.

### O7 (A5 e A11)
- A janela continua "o maior entre o período e 6 meses" (`o7.ts:18-20`). Com 12 semanas e corte em 09/10/2026, a janela é 10/04/2026 a 09/10/2026, e o conserto dá **7 baldes**: abr (parcial, 10 a 30), mai, jun, jul, ago, set e out (em andamento, 1 a 9). `mesesExibidos = meses.length` (`o7.ts:84`) passa a ser 7, e a frase atual de `web/src/features/operacional/components/CartaoO7.tsx:39` ("cards em N meses") escreveria "em 7 meses" para uma janela de 6 meses. "6 meses" também é falso. Nenhuma contagem de meses serve para leigo com meses parciais nas duas pontas.
- **Texto certo (F1a):** a frase diz a janela em datas, tirada de `base.janela` (que o `o7.ts:79` já preenche com a janela de 6 meses, hoje e depois do B1a): "Entraram 1.632 e saíram N cards de 10/04/2026 a 09/10/2026." O resto da frase (trimestre) não muda. `mesesExibidos` continua no contrato e deixa de ser usado nessa frase. O aviso "Este gráfico mostra no mínimo 6 meses." (`CartaoO7.tsx:51`) continua verdadeiro e fica.
- **Uma janela por tabela (A11, D4):** a tabela "Entrada e saída por tipo no período" mistura duas janelas (Entrou, Saiu e Saldo do período na janela de 6 meses; Saldo acumulado no período escolhido, decisão F4, `o7.ts:25` e `:56-58`). A F4 não muda sem o dono; o que muda é a tela: duas tabelas, cada uma com a sua janela em datas na legenda. Tabela 1, "Entrada e saída por tipo, de 10/04/2026 a 09/10/2026": Tipo, Entrou, Saiu, Saldo, Situação. Tabela 2, "Saldo acumulado no período escolhido, de 18/07/2026 a 09/10/2026": Tipo, Saldo acumulado (a ordem por saldo acumulado decrescente da F4 vale para as duas). Isso cumpre o esperado do D4 ("uma só janela por tabela, dita na tela") ao pé da letra; critério do reteste: cada tabela diz a sua janela e os números batem com o cálculo independente nessa janela. A forma (duas tabelas ou tabela com dois blocos) é do `ux-designer` na revisão de interface.

### É mudança de critério? Sim (T2.6)
O número publicado muda (base e série de S3, S5, S6, S7, O7, O12, O15, O18 e o primeiro ponto das demais séries mensais). Registro único em `core/criterios.ts`, incluído em `VERSOES_DA_BIBLIOTECA`, com a lista fechada do `afeta` (A7):

```ts
export const VERSAO_CRITERIO_MESES_PARCIAIS: VersaoCriterio = {
  id: 'criterio-AAAA-MM-DD-meses-parciais',   // data do merge do PR
  data: 'AAAA-MM-DD',
  descricao: 'Séries mensais passam a cobrir exatamente o período escolhido: o primeiro mês entra mesmo incompleto e o último termina no fim do período; o total do cartão passa a ser o do período. No O12, acordo descartado com prazo depois do fim do período deixa de contar como vencido. Abre 60 dias de calibração nas métricas afetadas.',
  afeta: ['S3', 'S5', 'S6', 'S7', 'S8', 'S12', 'EI_SUST',
          'O7', 'O9', 'O10', 'O11', 'O12', 'O13', 'O15', 'O16', 'O18', 'O24', 'O25',
          'EI_FL1', 'EI_FL2', 'EI_FL3'],
}
```

21 ids: 7 do Acelerato e 14 do BusinessMap. T11 fica fora (número não muda). A data é posterior ao marco zero (`MARCO_ZERO_CRITERIO = 2026-11-19`), então marca os gráficos pelo mecanismo existente (`marcacoesNoPeriodo`). Efeito colateral aceito: `TENDENCIA_SUST` herda a marca do S3 (`ORIGEM_DA_TENDENCIA`) sem mudar de número, porque usa `mesesFechados`; o texto da marca diz o que mudou.

### Contrato: não muda (A9 aceito)
Decisão: o front deriva o mês parcial; o campo `parcial` não entra no contrato. Por quê, com evidência:
- **Custo do repasse:** cada métrica que ganhasse `parcial` na linha mensal mexe em 3 arquivos que contam no teto (a métrica `.ts`, a página gerada `docs/contratos/metricas/<ID>.md` e a fotografia `docs/contratos/snapshots/resultados/<ID>.json`, que o `docs:check` acusa como desatualizada com campo novo, `tools/docs-contratos/src/fotografias.ts:272-276`), mais `schemas.ts` e `docs/api/openapi.json`. Para as 19 chamadas: cerca de 59 arquivos, 7 lotes ou mais. O teto não conta testes nem `changelog.d/`, mas conta docs gerados (`forge-check`, `arquivos_do_item` e `LIVRES`).
- **A derivação é exata em 13 métricas:** nelas `base.janela` é o próprio período dos baldes: S3 (`s3.ts:59`), S5 (`s5.ts:43`), S6 (`s6.ts:43`), S7 (`s7.ts:56`), S8 (`s8.ts:51`), S12 (`s12.ts:83`), O7 (`o7.ts:79`, a janela de 6 meses), O12 (`o12.ts:97`), O13 (`o13.ts:33`), O15 (`o15.ts:49`), O18 (`o18.ts:75`), O24 (`o24.ts:129`), O25 (`o25.ts:88`). Regra do front, uma função só (`web/src/lib/mesParcial.ts`): o mês `AAAA-MM` é parcial quando `janela.inicio` cai depois do dia 1 desse mês ou `janela.fim` cai antes do último dia dele. É a mesma regra do `Balde.parcial`; o teste do front repete os casos do teste 1 do B1a. Não é cálculo de tempo, percentil nem Monte Carlo (T2.5), é o rótulo do mês.
- **As outras 6 não ganham a marca neste pedido, e não perdem nada:** EI_SUST, EI_FL1 a EI_FL3 e O9 usam a janela dos percentis na base (`acelerato/ei.ts:119`, `businessmap/ei.ts:131`, `o9.ts:122`), e as séries delas já não levam nem `emAndamento` (`acelerato/ei.ts:100-105`, `businessmap/ei.ts:96-101`, `o9.ts:91-108`): ficam como hoje, com o número certo. O10, O11 e O16 são fotos (o valor do mês é o estoque no `fimDia`), então o corte no início não muda o sentido do ponto; o fim já sai em andamento quando o período termina hoje. Marca nessas 6, se o UX pedir, é cartão novo.
- Muda o significado (não a forma) de `base.n` no S3, S5, S6, S7, O15 e O18 e de `O12.totais`: passam a ser o período exato. É o que o rótulo já prometia.

### Risco
- O12: o último mês deixa de contar acordos com prazo depois da data de corte. Esses não estavam vencidos, **salvo descartado** (`o12.ts:31`, `vencido` devolve `true` para descartado). O teste 4 do B1a cobre um descartado com prazo futuro: ele sai do mês, e isso está na descrição da versão. "Acordos com prazo à frente" é cartão novo, se o dono quiser.
- Período personalizado que termina no meio do mês: o último balde fica parcial e `emAndamento = false`. O front trata os dois sinais (F1b).
- **Calibração (A6):** cada versão abre 60 dias de calibração para todo id do `afeta` que pertence à fonte (`core/calibracao.ts:46-50`, `DURACAO_CALIBRACAO_DIAS = 60`), separada por fonte (nunca mistura BusinessMap e Acelerato). Efeito na tela: por 60 dias a partir da data da versão, o `StatusMeta` dos cartões das 21 métricas vira o selo de calibração em vez de "Dentro da meta"/"Fora da meta" (`web/src/components/ui/Calibracao.tsx:20`); os números continuam publicados. É o mecanismo decidido pelo dono (Q-7a); a descrição da versão já diz isso. O `afeta` não pode encolher para fugir da calibração: ele lista o que muda de número (T2.6).

## 2. K-657: T4 (demanda x capacidade)

### D1: "A fila cresce" com razão 1,00
Causa: `businessmap/t4.ts:66`, `filaCresce = mediaV <= mediaC` (igualdade conta como crescer). A leitura (`web/src/features/tatico/components/CartaoT4.tsx:28-29`) cita **medianas** e a regra usa **médias** (Baixa: medianas 1 e 1, médias 1,27 e 0,73).

Regra do texto, sem pergunta: a própria nota define razão 1,0 como "chega tanto quanto sai", e o briefing dá `semanas_para_zerar = backlog ÷ (vazão − chegada)`, que só existe com vazão > chegada. Três estados, pela soma exata das semanas completas (`somaC`, `somaV`, as mesmas da razão):

| Estado | Condição | Semanas para zerar | Frase (A10: cresce e diminui dizem a diferença; `saldo = somaV − somaC`, já no contrato) |
|---|---|---|---|
| `cresce` | somaC > somaV | `null` | "A fila cresce: nas semanas completas chegaram N itens a mais do que saíram." (N = −saldo) |
| `estavel` | somaC = somaV | `null` | "A fila não diminui: chega tanto quanto sai." |
| `diminui` | somaC < somaV | backlog ÷ (médiaV − médiaC) | "Semanas para zerar a fila: N." |

- A10: o estado vem da soma exata, não da razão arredondada (uma faixa em volta de 1,00 seria regra nova, sem base no briefing). Com somaC 251 e somaV 250, a razão aparece 1,00 e o estado é `cresce`; a frase diz "chegou 1 item a mais do que saiu" (singular quando N = 1), e a tela fica coerente. Com somaC = somaV = 0, `razao` é nula, o estado é `estavel` e n = 0 não publica (amostra abaixo do mínimo).
- Contrato: `situacaoFila: z.enum(['cresce','estavel','diminui'])` no valor do T4; `filaCresce` fica, igual a `situacaoFila === 'cresce'` (compatibilidade; sai em cartão próprio depois).
- A leitura passa a citar as **médias** (`chegada.media`, `vazao.media`, já no contrato): "chegam em média X e saem Y por semana". O cálculo (médias) não muda; muda a frase (F1a). A tabela mantém faixa e mediana.
- Achado de passagem: `CartaoT4.tsx:73` escreve "Indefinida (sem chegadas)" quando `razao === null`, mas `razao` é nula quando **não há saídas** (`t4.ts:76`, `somaV === 0`). Texto certo: "Indefinida (sem saídas)" (F1a).
- Critério: sim, versão `criterio-AAAA-MM-DD-t4-situacao-da-fila`, `afeta: ['T4']`: "com chegada igual à saída a fila passa a 'estável', e não mais 'cresce'. Abre 60 dias de calibração no T4." Efeito na tela (A6): por 60 dias o selo da meta 0,9 a 1,0 do T4 vira o de calibração.

### D2: o mínimo de 20 soma chegadas e saídas
Causa: `t4.ts:58`, `n = somaC + somaV`: o mesmo cartão que chegou e saiu conta duas vezes (Baixa, 12s: n = 22 eventos, 17 cartões distintos, 8 saídas; publica razão 1,75 sem aviso). A unidade da base é "chegadas e entregas" (`t4.ts:107`) e a tela escreve "de 20 itens mínimos" sobre esse n.

Isso **é regra de negócio sem resposta única no briefing**: a regra do mínimo diz "mínimo 20 itens **concluídos** na classe" (briefing, seção de cálculo, para distribuições), e o T4 é uma razão de contagens, não uma distribuição. Pergunta ao dono (texto pronto para o Jarvis registrar no pedido):

> PERGUNTA AO DONO: tipo=duas-leituras → "P-115-2: no T4 (chegada contra saída por prioridade), o mínimo de 20 que separa número publicado de amostra pequena conta o quê? 2a) [recomendada] [reversível] itens concluídos na prioridade nas semanas completas (as saídas), como a regra do mínimo do briefing ('20 itens concluídos na classe'); a razão tem a saída no denominador, e com poucas saídas ela pula muito; custo: pequeno. 2b) cartões distintos que chegaram ou saíram nas semanas completas (o mesmo cartão conta uma vez; é como o painel já conta os sem prioridade); custo: pequeno. 2c) fica como está, somando chegadas e saídas (o cartão que chegou e saiu conta duas vezes); custo: nenhum, mas a tela precisa trocar 'itens' por 'chegadas e saídas'."

Exemplo para o dono (base fictícia, Baixa, 12s): 2a dá 8 (amostra pequena), 2b dá 17 (amostra pequena), 2c dá 22 (publica).

Desenho de cada resposta (lote B2, só depois da resposta):
- 2a: `n = somaV`; base com unidade "itens concluídos".
- 2b: `n = cartoesDe(xs)` (a função já existe em `t4.ts:36-42`, hoje só para `semPrioridade`); base "cartões distintos".
- 2c: só texto: unidade da tela "chegadas e saídas"; sem versão de critério.
- 2a ou 2b: versão `criterio-AAAA-MM-DD-t4-minimo-de-itens` (`afeta: ['T4']`). `base.n` passa a somar o novo n por prioridade.

### D6: "Backlog: pedidos que ainda esperam" inclui pedido em andamento
`t4.ts:60-62`: backlog = todo cartão ativo não entregue (Média 186, dos quais 79 já em andamento). O cálculo é coerente com a fórmula: a vazão é **entrega**, então zerar a fila quer dizer entregar tudo o que chegou, inclusive o que está em andamento. Quem diverge é o texto. Como "backlog" pode ser lido como "o que ainda não começou", pergunto:

> PERGUNTA AO DONO: tipo=duas-leituras → "P-115-3: no T4, o backlog que entra em 'semanas para zerar' é o quê? 3a) [recomendada] [reversível] tudo o que chegou e ainda não foi entregue, esperando ou em andamento (é o que o cálculo faz; a vazão é entrega, então só zera quando tudo sai); muda só o texto; custo: pequeno. 3b) só o que ainda não começou (esperando priorização ou compromisso); semanas para zerar fica menor, mas mistura relógios: a vazão continua sendo entrega; custo: médio, com versão de critério."

- 3a: lote F2 troca a nota para "pedidos que chegaram e ainda não foram entregues (esperando ou em andamento)".
- 3b: lote B2 filtra pelo marco de início (`m.inicio === null`) e registra versão de critério.

### D9: meta "no acumulado do trimestre" com período variável
`web/src/content/catalogo-metricas.ts:175-177` diz "Razão entre 0,9 e 1,0 no acumulado do trimestre", mas a razão vale para o período do filtro (4s a 12m). O briefing (que vale em conflito) diz só "Razão entre 0,9 e 1,0"; a proposta original diz "no acumulado trimestral".

> PERGUNTA AO DONO: tipo=duas-leituras → "P-115-4: a meta do T4 (razão entre 0,9 e 1,0) vale para qual janela? 4a) [recomendada] [reversível] para o período escolhido no filtro, como o briefing escreve; a tela tira 'no acumulado do trimestre' e o padrão de 12 semanas fica perto de um trimestre; custo: pequeno. 4b) sempre para as últimas 13 semanas completas, seja qual for o filtro, com o selo dizendo isso; custo: médio, com versão de critério. 4c) o selo só aparece com período de 12 semanas ou mais; custo: pequeno."

O mesmo texto existe no O7 (`catalogo-metricas.ts:83`, "Saída ≥ entrada em cada tipo no acumulado do trimestre"), que de fato usa os 3 últimos meses (`o7.ts:29`, `entradaAcimaDaSaidaNoTrimestre`). Lá o texto está certo; não entra na pergunta. Com o B1a os 3 últimos baldes continuam sendo ago, set e out (o conserto só acrescenta abril no início).

## 3. K-659: T2, a Fila no mapa de calor (P-115-1 = 1b)

Decisão do dono (bloco Decisões do pedido, 2026-11-26 09:31): "a Fila conta no mapa de calor do T2, mas aparece separada com a frase antes de o relógio começar".

- **Cálculo: não muda.** `businessmap/t2.ts:46-54` mede o estouro pelo ciclo (início até entrega) e atribui cada estouro ao maior dos quatro blocos de `blocosDe` (`blocos.ts:16-24`: Fila = entrada até compromisso). "Conta" mantém a Fila entre os quatro; cada estouro continua numa coluna só, e `estouros.total` é a soma das quatro colunas, como hoje. Recalcular a etapa só entre as etapas do relógio seria a 1a, que o dono não escolheu.
- **Contrato: não muda.** `porEtapa` já traz `Fila` com a sua contagem (`schemas.ts:444` e `:464`). Que a Fila fica antes do relógio é texto do domínio, fixo, na tela; não precisa de campo.
- **Versão de critério: não cabe.** Nenhum número publicado muda (T2.6 vale para mudança de critério de cálculo).
- **Tela (lote F3, `react-frontend`):** o `MapaCalor` (`web/src/components/charts/MapaCalor.tsx:13`, hoje sem separação de colunas) ganha uma separação opcional de colunas; o `CartaoT2.tsx:89-97` mostra a Fila separada das três etapas do relógio (Espera, Execução, Homologação), com a frase "antes de o relógio começar" no rótulo da coluna ou do grupo. A nota `comoLer` do T2 (`web/src/features/tatico/notas.ts:22`) diz o mesmo: "A Fila acontece antes de o relógio do prazo começar; ela aparece separada." A forma visual (coluna destacada, grupo ou divisória) é do `ux-designer`; a frase é a do dono.
- O cartão K-659 está no quadro como `[bug back]` com `forge:node-backend`; com a 1b ele é só de front: o Jarvis troca o responsável para `forge:react-frontend`.

## 4. Lotes

Regras do corte: até 10 arquivos que contam por item (META85; testes e `changelog.d/` não contam, docs gerados contam) e um comportamento por item (H1). A lista de cada lote é fechada: arquivo fora dela volta ao arquiteto antes do commit. Nenhum lote toca a regra BusinessMap x Acelerato (cada métrica continua com uma fonte só). Classe pelo review E2.3: todos N (autor, review ∥ QA no mesmo head, CI); os de front também passam pela revisão de UX.

### Ordem (A4)
1. **B1a** (`node-backend`): começa depois da resposta da P-115-5 (§5). Publica `@metricas-dspd/metricas` com versão menor nova.
2. **B3** (`node-backend`): depois do B1a, no mesmo agente (mesmo `criterios.ts`, diretriz 33). Publica `@metricas-dspd/metricas` e `@metricas-dspd/contratos` com versão menor nova. Não depende da P-115-5 no cálculo; se a resposta demorar, o B3 pode vir antes do B1a, e então é o B1a que vem depois dele.
3. **F1a** (`react-frontend`): só depois do K-662 mesclado (o agente tem 1 cartão em andamento, e o K-662 mexe em `web/package.json`). Não depende do back: usa só campos que já existem (`base.janela`, `chegada.media`, `vazao.media`).
4. **F3** (`react-frontend`, T2): depois do F1a, no mesmo agente (mesmo `tatico/notas.ts`). Não depende do back.
5. **F0** (`react-frontend`): só depois de B1a e B3 mesclados e publicados: sobe o front para as versões novas de `contratos` e `metricas`/mock.
6. **F1b-1**, depois **F1b-2** e **F1c** (`react-frontend`): só depois do F0, um de cada vez (limite de 1 cartão por agente).
7. **B2** e **F2**: só depois das respostas P-115-2, 3 e 4.
8. **QA** de cada lote no mesmo head do review; reteste da bateria no fim (abaixo).

### B1a (node-backend): meses parciais na biblioteca (K-656)
- Comportamento: `mesesEntre` corta os baldes no período, e a versão de critério registra isso.
- Arquivos que contam (25): `packages/metricas/src/core/series.ts`, `packages/metricas/src/core/criterios.ts`, `docs/tecnica/biblioteca-de-calculo.md` (lista das versões), `packages/metricas/package.json` (versão), e as 21 páginas regeneradas por `pnpm run docs:gerar`, porque o exemplo de resposta de cada uma vem da base fictícia e passa a mostrar o primeiro mês parcial: `docs/contratos/metricas/{S3,S5,S6,S7,S8,S12,EI_SUST,O7,O9,O10,O11,O12,O13,O15,O16,O18,O24,O25,EI_FL1,EI_FL2,EI_FL3}.md`. As fotografias de schema não mudam (o `Balde` é interno).
- Não contam: `packages/metricas/src/core/series.meses-parciais.test.ts` (novo), `packages/metricas/src/meses-parciais.metricas.test.ts` (novo), `packages/metricas/src/core/core.cobertura.test.ts`, `changelog.d/fix-115-meses-parciais.md`.
- **Passa do teto e não tem corte:** a mudança de uma função compartilhada regenera os 21 exemplos de uma vez, e o `docs:check` reprova o PR que não os traz. Vai ao dono como P-115-5 (§5).
- Teto de linhas: cerca de 50 de produção escritas à mão (series ~15, criterios ~25, docs ~10) e 300 de teste.
- Testes (vermelho antes do verde, contra o código atual):
  1. `core/series`: `mesesEntre(12/09/2026, 09/10/2026, 09/10/2026)` devolve `[2026-09 {12..30, parcial}, 2026-10 {1..9, parcial, emAndamento}]`; período começando no dia 1 não marca o primeiro como parcial; personalizado terminando em 15/08 com hoje 09/10: último balde `{1..15, parcial, !emAndamento}`; O7 12s: 7 baldes, de 2026-04 (10..30, parcial) a 2026-10 (em andamento); propriedade: para inícios e fins aleatórios, a soma dos dias dos baldes é igual aos dias do período e não há sobreposição.
  2. Invariante por métrica na base fictícia (semente 20261009, corte 2026-10-09), nos períodos 4s, 12s, 6m, 12m e um personalizado que termina no meio do mês: soma dos meses = total do período em S3 (`base.n == janela.total`), S5, S6, S7 (ajustes e reclassificação), O7 (entrou e saiu), O12 (acordos e vencidos), O15, O18 e nas outras 11 séries.
  3. Valores do cálculo independente do QA (oráculo externo): S3 4s 202 e 12s 575; S5 4s base 73 com evolução somando 73; S7 4s 202 abertos e 334 encerrados, 12s 575 e 956; O12 12s 202 acordos e 30 vencidos; O15 4s 84 e 12s 164; O18 4s 265 e 12s 549; O7 12s entradas contando de 10/04 (1.632 cards criados) e `mesesExibidos = 7`.
  4. O12: descartado com prazo depois do corte não entra em nenhum mês.
  5. T2.6: com `hoje` depois da data da versão, `criterios.serie` e `criterios.janela` de S3, O12 e EI_FL1 trazem o id novo; com período que termina antes da data, não trazem (padrão de `o18-qa-113-o18-regras.test.ts:84-86`); `janelasCalibracao` do BusinessMap traz os 14 ids do fluxo e a do Acelerato os 7 da sustentação, sem misturar.
  6. Ajustar só `core/core.cobertura.test.ts:178` (`mes[0] = 2026-02`), que espera o defeito (A8). `core/core.test.ts:219` continua verde com a regra nova e não muda.
- Oráculo: `pnpm --filter @metricas-dspd/metricas test` verde; teste 3 vermelho no `e2216dd4` (prova de que pega o defeito); `pnpm run docs:check` verde; depois, `pnpm run pronto`.

### B3 (node-backend): situação da fila do T4 (K-657 D1)
- Comportamento: 3 estados da fila pela soma exata, com a versão de critério do T4.
- Arquivos que contam (9): `packages/metricas/src/businessmap/t4.ts`, `packages/metricas/src/core/criterios.ts`, `packages/contratos/src/schemas.ts` (`situacaoFila`), `docs/api/openapi.json`, `docs/contratos/metricas/T4.md`, `docs/contratos/snapshots/resultados/T4.json`, `docs/tecnica/biblioteca-de-calculo.md`, `packages/metricas/package.json`, `packages/contratos/package.json`.
- Não contam: `packages/metricas/src/businessmap/t4.situacao-fila.test.ts` (novo), `changelog.d/fix-115-t4-situacao-da-fila.md`.
- Teto: 40 linhas de produção e 100 de teste.
- Testes: somaC = somaV dá `estavel`, `filaCresce = false`, `semanasParaZerar = null`; somaC < somaV dá `diminui` com semanas = backlog ÷ (médiaV − médiaC); somaC > somaV dá `cresce`; **A10:** somaC 251 e somaV 250 dá `cresce`, `razao = 1` (exibida 1,00) e `saldo = -1`; somaC = somaV = 0 dá `estavel` e `razao = null`; base fictícia 12s, Crítica (razão 1,00): `estavel`; versão do T4 nas marcações com `hoje` depois da data e fora delas antes.
- Oráculo: `pnpm --filter @metricas-dspd/metricas test` e `pnpm --filter @metricas-dspd/contratos test` verdes; teste do `estavel` vermelho no `e2216dd4`; `pnpm run docs:check` verde; `pnpm run pronto`.

### F1a (react-frontend): textos sem contrato novo (O7 e T4)
- Comportamento: os textos do O7 e do T4 dizem o que o cálculo atual faz.
- Arquivos que contam (4): `web/src/features/operacional/components/CartaoO7.tsx`, `web/src/features/tatico/components/CartaoT4.tsx`, `web/src/features/operacional/notas.ts` (O7), `web/src/features/tatico/notas.ts` (T4).
- Conteúdo: O7, frase em datas a partir de `base.janela` (A5) e duas tabelas, cada uma com a sua janela em datas na legenda (A11, §1 O7); T4, leitura com médias ("chegam em média X e saem Y por semana") e "Indefinida (sem saídas)". O estado da fila não muda aqui (é o F1c).
- Teto: 60 linhas de produção e 80 de teste.
- Testes: O7 com `base.janela` 2026-04-10 a 2026-10-09 escreve "de 10/04/2026 a 09/10/2026" e não escreve "meses" na frase; cada tabela do O7 diz a sua janela; T4 com `razao = null` escreve "sem saídas"; leitura do T4 cita as médias.
- Oráculo: vitest da web verde; `pnpm run pronto`.

### F3 (react-frontend): Fila separada no mapa de calor do T2 (K-659, P-115-1 = 1b)
- Comportamento: a Fila aparece separada das etapas do relógio, com a frase do dono.
- Arquivos que contam (3): `web/src/components/charts/MapaCalor.tsx` (separação opcional de colunas), `web/src/features/tatico/components/CartaoT2.tsx`, `web/src/features/tatico/notas.ts` (T2 `comoLer`).
- Teto: 50 linhas de produção e 80 de teste.
- Testes: o mapa do T2 mostra a coluna Fila separada e a frase "antes de o relógio começar"; as contagens das quatro colunas são as da API sem alteração (Média 12s na base fictícia: Fila 129, Espera 22, Execução 10, Homologação 0); `MapaCalor` sem a opção nova renderiza como hoje.
- Oráculo: vitest da web verde; E2E do painel Tático com a base fictícia em 12s mostra a frase e o 129 na Fila da Média; `pnpm run pronto`.

### F0 (react-frontend): front nas versões novas
- Comportamento: o front consome as versões de `contratos` e `metricas`/mock publicadas por B1a e B3.
- Arquivos que contam (2): `web/package.json`, `pnpm-lock.yaml`.
- Oráculo: vitest da web e E2E verdes contra as versões novas; os testes que fixavam os números antigos do mock (S3 4s 77, O7 começando em maio) passam a falhar e são ajustados no próprio F0 aos valores do teste 3 do B1a (testes não contam no teto).

### F1b-1 (react-frontend): marca de mês parcial, componentes comuns e Sustentação
- Comportamento: o mês parcial aparece marcado nas séries mensais da Sustentação.
- Arquivos que contam (8): `web/src/lib/mesParcial.ts` (novo; a regra do §1 Contrato), `web/src/components/charts/Barras.tsx`, `web/src/components/charts/SerieLinhas.tsx`, `web/src/components/charts/LegendaEmAndamento.tsx`, `web/src/features/sustentacao/components/CartaoS3.tsx`, `web/src/features/sustentacao/components/CartaoMotivos.tsx` (S5 e S6), `web/src/features/sustentacao/components/CartaoS7.tsx`, `web/src/features/complementares/sustentacao.tsx` (S8 e S12).
- Regra de tela: `emAndamento` continua "em andamento"; parcial sem `emAndamento` mostra o mês com a marca "parcial" e o recorte no rótulo ("set, de 12 a 30"); parcial e em andamento mostra só "em andamento" (sem marca dupla). O S3 lê `base` (agora igual ao período).
- Teto: 90 linhas de produção e 120 de teste.
- Testes: `mesParcial` com os casos do teste 1 do B1a; renderização com mês parcial mostra a marca e o recorte; com `emAndamento` não duplica a marca.
- Oráculo: vitest da web verde; E2E do painel Sustentação com a base fictícia em 4s: o S3 mostra 202 e setembro com a marca parcial.

### F1b-2 (react-frontend): marca de mês parcial no Operacional
- Comportamento: o mesmo do F1b-1, nas séries mensais do Operacional.
- Arquivos que contam (6): `web/src/features/operacional/components/CartaoO7.tsx`, `CartaoO12.tsx`, `CartaoO15.tsx`, `CartaoO18.tsx` (mesma pasta), `web/src/features/complementares/operacionais.tsx` (O24 e O25), `web/src/features/complementares/fluxo.tsx` (O13; O11 e O16 são fotos e ficam sem a marca, §1 Contrato).
- Teto: 60 linhas de produção e 80 de teste.
- Oráculo: vitest da web verde; E2E do painel Operacional com a base fictícia em 12s: o O7 mostra 7 grupos de meses, abril marcado parcial e outubro em andamento, e a frase em datas.

### F1c (react-frontend): 3 estados do T4 na tela
- Comportamento: a tela usa `situacaoFila`.
- Arquivos que contam (2): `web/src/features/tatico/components/CartaoT4.tsx`, `web/src/features/tatico/notas.ts`.
- Conteúdo: leitura e coluna "Semanas para zerar" com a frase de cada estado (§2 D1), com N = −saldo e singular para 1.
- Teto: 30 linhas de produção e 60 de teste.
- Testes: `situacaoFila = 'estavel'` não escreve "A fila cresce"; `cresce` com saldo −1 escreve "chegou 1 item a mais do que saiu".
- Oráculo: vitest da web verde; E2E do painel Tático em 4s: o T4 Crítica (razão 1,00) mostra "A fila não diminui".

### B2 (node-backend): mínimo do T4 e backlog (depois de P-115-2 e P-115-3)
- Arquivos que contam (até 7): `packages/metricas/src/businessmap/t4.ts`, `packages/metricas/src/core/criterios.ts`, `docs/tecnica/biblioteca-de-calculo.md`, `docs/contratos/metricas/T4.md` (exemplo), `packages/metricas/package.json`; com 3b, também nada de contrato (o backlog já é número).
- Teto: 30 linhas de produção e 80 de teste.
- Testes: Baixa, 12s, base fictícia: 2a dá n = 8 e `insuficiente`; 2b dá n = 17 e `insuficiente`; `base.n` é a soma do novo n; versão de critério nas marcações (se 2a, 2b ou 3b). Se 3b: Média, 12s, backlog = 107 (só os ainda não iniciados, do parecer).
- Oráculo: `pnpm --filter @metricas-dspd/metricas test`; teste do n vermelho no `e2216dd4`.
- Se as respostas forem 2c e 3a: B2 não existe.

### F2 (react-frontend): textos do T4 (depois de P-115-2, 3 e 4)
- Arquivos que contam (3): `web/src/features/tatico/components/CartaoT4.tsx` (unidade do mínimo: "de 20 itens concluídos", "de 20 cartões" ou "de 20 chegadas e saídas"), `web/src/features/tatico/notas.ts` (backlog, P-115-3), `web/src/content/catalogo-metricas.ts` (meta, P-115-4).
- Teto: 25 linhas de produção e 40 de teste. Classe N por este projeto (todo desenvolvimento passa pelo QA), mais UX.
- Oráculo: teste de texto do T4 e `grep -n "acumulado do trimestre" web/src/content/catalogo-metricas.ts` só com a linha do O7 (se 4a).

### QA (qa-engineer)
Cada lote: parecer no mesmo head do review. No fim (depois de F1b-2, F1c e F3; e de novo depois de B2 e F2): repetir a bateria de DEF-1, D2, D4 (cálculo independente já existente nos pareceres) e de D1, D2, D3, D6, D9 contra a develop; o critério de pronto é o número da tela igual ao do script independente nos 4 períodos. D4: cada tabela do O7 diz a sua janela e bate com o cálculo nessa janela (§1 O7). D3: as quatro contagens do T2 iguais às de hoje, com a Fila separada e a frase.

## 5. Decisões em aberto
- **P-115-5 (nova), teto de arquivos do B1a.** Texto pronto para o Jarvis registrar no pedido:

> PERGUNTA AO DONO: tipo=duas-leituras → "P-115-5: o conserto dos meses parciais (K-656, lote B1a) muda uma função da biblioteca e 4 arquivos escritos à mão, mas regenera sozinho o exemplo de 21 páginas de contrato (docs/contratos/metricas, geradas por pnpm run docs:gerar); com elas o item tem 25 arquivos, e o teto é 10 (META85). Como seguir? 5a) [recomendada] [reversível] o B1a vai inteiro, com exceção registrada só para este item: as páginas geradas entre as marcas gerado:inicio e gerado:fim não contam no teto; os 4 arquivos à mão contam; afrouxa a META85 neste item; custo: pequeno. 5b) mantém o teto: cria uma função nova ao lado da antiga e migra 4 métricas por lote, em 6 lotes; durante a série o mesmo painel mostra métricas na regra velha e na nova, e cada lote tem a sua versão de critério (6 marcas nos gráficos), ou a promoção para homolog fica parada até o último; custo: alto. 5c) adia o K-656: S3, S7, O7, O12 e as demais seguem publicando o total errado (S3 4 semanas: 77 contra 202); custo: nenhum agora, defeito alto em produção."

  Afrouxa: 5a sim, META85 (só no B1a); 5b e 5c não. Reabre se (para 5a): outro item tiver docs gerados como única causa de passar do teto, sinal de que a regra precisa mudar na fábrica.
- P-115-2, P-115-3, P-115-4 (§2), para o Jarvis registrar no pedido e levar ao dono. B1a, B3, F1a, F3, F0, F1b e F1c não dependem delas.
- P-115-1: respondida (1b), desenhada no §3.
- DEF-3 (S4) fica fora deste desenho, no K-658.
