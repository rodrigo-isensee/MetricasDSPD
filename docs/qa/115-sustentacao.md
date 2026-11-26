---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: develop (somente leitura; front 039a6ac2, back e2216dd4)
commit: e2216dd47
parecer: reprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 2
bugs_medios: 4
bugs_baixos: 3
data: 2026-11-26
---
# Parecer de QA - painel Sustentação (E1.2, pedido 115)

Cobertura: cartões S1 a S7 (cálculo e texto) e a faixa "Pede atenção". Fora desta passada: EI-sust, PV1 e "Mais métricas" (S8 a S12). Somente leitura: nenhum commit, nenhuma mudança nas worktrees. Nenhum teste do repositório foi rodado (o front não tem `node_modules`; o brief pedia só leitura).

## Método do cálculo
Gerador do mock do back (`packages/mock`, semente 20261009, corte 2026-10-09, 6.062 chamados, 3.595 incidentes não excluídos, 3.551 fechados). Script independente (`/tmp/claude-1000/q115s/ind.ts`): calendário próprio (seg a sex, turnos 08:00-12:00 e 13:00-17:48, feriados da lista, fuso -03:00), horas corridas para P1 (os dois prazos) e P2 (1º atendimento), pendência e validação descontadas no mesmo relógio, percentil tipo 7, janela de 12 semanas, mínimo 20. Comparado com `calcularS1..S7` nos 4 períodos (4s, 12s, 6m, 12m): contagens, percentuais, P50/P85/P95 (tolerância 0,011 h). Prazos da matriz conferidos com o briefing: 15 min/4 h, 30 min/8 h úteis, 2 h/2 dias úteis, 4 h/5 dias úteis, 1 dia/10 dias úteis; dia útil 8,8 h. Limite: "a API" foi a biblioteca `packages/metricas` sobre a base do mock; não havia Postgres, então a camada HTTP e o banco não foram exercitados.

## Resultado do cálculo (E1)
| Cartão | Conferido | Resultado |
|---|---|---|
| S1 | n, status, P50/P85/P95 de 1º atendimento e restauração por prioridade (corrido e útil), razão ao alvo | confere nos 4 períodos |
| S2 | k, n e % por prioridade, 1º atendimento e restauração | confere |
| S3 | total, n e % por prioridade, P1+P2 (oculto abaixo de 20), ajustes, por mês | confere por mês; ver DEF-1 para o total do período |
| S4 | n, nível, % e P50/P85/P95 do tempo na etapa | confere (as 10 "diferenças" do script eram `null` lido como 0 em n < 20) |
| S5, S6 | base, contagem por motivo, não informado, taxa de contorno | confere |
| S7 | abertos, ajustes, justificados, encerrados, reclassificados | confere |

Nenhuma mistura Acelerato x BusinessMap encontrada; nenhuma prioridade somada (S1, S2, S4 por prioridade).

## Achados
- A1 (bloqueante) packages/metricas/src/acelerato/s3.ts:27 · período e total não batem em S3, S5, S6 e S7 (DEF-1)
- A2 (bloqueante) web/src/features/sustentacao/components/CartaoS1.tsx:30 · regra 4a (aparecer abaixo de 20 com aviso) não aplicada em S1 a S6 (DEF-2)
- A3 (bloqueante) web/src/features/sustentacao/components/CartaoS4.tsx:86 · S4 mostra % de nível com menos de 20, contra a própria nota; n do tempo difere do n da linha (DEF-3)
- A4 (bloqueante) web/src/features/sustentacao/notas.ts:8 · Como é calculado do S1 diz que só a pendência "esperando o solicitante" sai do relógio; o cálculo desconta toda pendência (DEF-4)
- A5 (bloqueante) web/src/features/sustentacao/components/CartaoS1.tsx:200 · texto "nenhum chamado sai" ao lado de "15 chamados ... de fora do cálculo" (DEF-5)
- A6 (recomendado) web/src/content/catalogo-metricas.ts:308 · pergunta do S7 promete "por quê"; o cartão diz que não lista motivos (DEF-6)
- A7 (recomendado) web/src/features/sustentacao/components/CartaoS7.tsx:73 · singular/plural: "1 chamados" (DEF-7)
- A8 (recomendado) web/src/features/sustentacao/components/CartaoMotivos.tsx:72 · aviso de amostra pequena duplicado em S5 e S6 (DEF-8)
- A9 (recomendado) web/src/features/operacional/atencao.ts:109 · "Pede atenção" do S1 só olha a restauração (DEF-9)

## Defeitos (E3)

### DEF-1 (alto) S3, S5, S6, S7: o período escolhido não é o que o cartão soma
- Passos: painel Sustentação, período "4 semanas" (12/09 a 09/10/2026 no mock), cartão S3. Repetir em "12 semanas" e nos cartões S5, S6 e S7.
- Esperado: o número do cartão cobre o período do filtro; o gráfico mensal soma o mesmo número.
- Obtido: `mesesEntre` (core/series.ts) só lista meses cujo dia 1 está no intervalo, então o mês parcial inicial some. Em 4s: S3 base.n = 77 (só 1 a 9/10; o período tem 202); S5 base 73 e evolução soma 20; S6 base 203 e evolução soma 80; S7 "chamados abertos" 202 na manchete e 77 na tabela mensal (encerrados 334 x 126). Em 12s: S3 481 x 575 (18 a 31/07 fora); S5 263 x 212; S6 578 x 465; S7 575 x 481 e 956 x 772. O S3 mostra "77 chamados abertos" sob o rótulo de 4 semanas.
- Evidência: `/tmp/claude-1000/q115s/chk.ts` (saída: `4s S3 base.n 77 janela.total 202`); s3.ts:27 e :59 (base = soma dos meses), s5.ts:41, s6.ts, s7.ts. `resultado.janela.total` existe e a tela não usa.
- Quem corrige: node-backend (mesmo recorte para base e meses, ou mês parcial entra como parcial) e texto.

### DEF-2 (alto) regra 4a (decisão do dono de 23/11) não chega à tela de S1 a S6
- Passos: período 4s, cartão S1, prioridade P1 (n = 4); S2 P1; S3 mês com menos de 20 chamados; S4 P1 (n = 1) e P2; S5 e S6 com menos de 20.
- Esperado: valor mostrado com o aviso "amostra pequena" e a contagem (decisão 4a).
- Obtido: o back já manda `valor`/`pct` e os irmãos `...AmostraPequena`; a tela mostra "—" (S1 `celula`, CartaoS1.tsx:30; barras sem valor), só "k de n" (S2), "— menos de 20 chamados" (S3 tabela; leitura "não é publicada"), "—" (S4 e S5/S6, `m.pct === null`). Nenhum cartão da Sustentação lê os campos `*AmostraPequena`. Os textos Como é calculado (S1 "não mostra esses números"; S2 a S7 com "menos de 20 não mostra") dizem o contrário da decisão.
- Evidência: `grep AmostraPequena` na Sustentação só acha `SeloAmostraPequena` em CartaoMotivos.tsx; S1 P1 vem com `estatistica.status=insuficiente` e `valor`. Relacionado aos cartões K-592 (fase web) e K-616; conferir se cobrem os textos das notas.
- Quem corrige: react-frontend (e redação das notas).

### DEF-3 (médio) S4: % por nível aparece com menos de 20; n do tempo difere do n da linha
- Passos: período 6m, S4, aba P2, linha N3.
- Esperado (nota do S4): "prioridade, ou prioridade x nível, com menos de 20 chamados não mostra percentual nem tempo".
- Obtido: N3 mostra 7 chamados e "7%" (s4.ts:45 usa o n da prioridade, 98). O tempo na etapa sai com "Amostra pequena: 3 itens" ao lado de "7 chamados": o tempo usa a janela de 12 semanas, a linha usa o período, e a tela não diz isso. Em P3 N1 (6m) a linha diz 207 chamados e o tempo vem de 104.
- Evidência: s4.ts:45 e :52-63; CartaoS4.tsx:86 e :93.
- Quem corrige: node-backend ou react-frontend, conforme a regra; se for regra do nível, vira pergunta ao dono (R-DECISAO).

### DEF-4 (médio) S1: texto de pendência não bate com o cálculo
- Esperado: Como é calculado dizer o que sai do relógio.
- Obtido: notas.ts:8 diz "pendente (esperando o solicitante) ou em validação"; `pausaOSla` (totalizadores.ts) e indice.ts:82 descontam toda `Pendente` (fornecedor, área vinculada, janela de mudança também) e as esperas decididas. O briefing também pausa em toda "Pendente" (tabela de etapas, linha "Pendente ... pausa").
- Quem corrige: react-frontend (texto).

### DEF-5 (médio) S1: texto contradiz o número na demonstração
- Passos: S1 com o mock, qualquer período.
- Obtido: "15 chamados abertos depois do atendimento (de fora do cálculo). Hoje essa marca não vem do Acelerato, então nenhum chamado sai do cálculo por esse motivo." Na base real o número é 0 e o texto vale; no mock, não. A redação "abertos depois do atendimento" também é jargão (é o registro posterior ao atendimento). O mesmo parágrafo se repete em S1, S2 e no topo da visão.
- Evidência: CartaoS1.tsx:200-203; notas.ts (S1, S2); VisaoSustentacao.tsx.
- Quem corrige: react-frontend (texto) e node-backend (mock coerente com a coleta real).

### DEF-6 (médio) S7: a pergunta promete motivos; contagem difere do S6 sem aviso
- Obtido: catálogo: "Quantos chamados tiveram a classificação alterada, e por quê?"; as notas dizem que a tela não lista motivos (texto livre). O título "Reclassificação" cobre dois blocos, e só um é reclassificação. "Reclassificado, não é incidente" no S6 conta só incidentes e no S7 todas as naturezas (decisão 15b), sem aviso na tela; leigo vê números diferentes para o mesmo rótulo.
- Quem corrige: react-frontend (pergunta e nota de diferença com o S6).

### DEF-7 (baixo) singular e plural
- "1 chamados" em S1 (CartaoS1.tsx:113), "entraram 1 chamados" (CartaoS3.tsx:32), "1 chamados tiveram ... 1 foram encerrados" e "em 1 chamados" (CartaoS7.tsx:73 e rótulo do bloco), "1 h úteis" (formatar.ts:9; `fmtPrazo` trata o singular, `fmtHU` não). Existe `plural()` em lib/formatar.ts.

### DEF-8 (baixo) aviso duplicado em S5 e S6
- Com menos de 20: o selo "Amostra pequena" (CartaoMotivos.tsx:72) e o parágrafo "Amostra insuficiente ... percentuais não publicados" (:109) aparecem juntos. Mesma classe do O3 (K-637).

### DEF-9 (baixo) "Pede atenção" do S1 só usa a restauração
- atencao.ts:109 usa `restauracao.statusMeta`; a mediana do 1º atendimento acima do alvo não entra, e o texto fala em "prazo combinado" sem dizer que é a restauração.

## Observações (sem achado)
- S3: o mês em andamento mostra P1+P2 publicado na tabela (a nota diz listrado e incompleto); só o gráfico o marca.
- S2: Como é calculado define "dentro ÷ fechados"; o 1º atendimento usa como base os chamados com SLA de 1º atendimento registrado (no mock, igual aos fechados).
- Jargão sem explicação no próprio cartão: colunas "Mediana", "P85", "P95" enquanto a nota fala "tempo típico", "prazo seguro", "limite do normal" (o glossário traduz ao tocar na coluna); "Fornecedor" e "N2" sem explicação (N1 e N3 são explicados no S4).

## Tabela de obrigações
| Obrigação | Teste (esta passada) | Resultado | Fronteira protegida |
|---|---|---|---|
| Horas/dias úteis, expediente 8 h 48 | ind.ts, calendário próprio | passa | n/a |
| P50/P85/P95, janela de 12 semanas | S1 e S4 em 4 períodos | passa | janela, n = 19/20 |
| Abaixo de 20 com aviso (4a) | leitura de S1 a S6 | falha (DEF-2) | n < 20 |
| BusinessMap e Acelerato separados | leitura do código | passa | n/a |
| Prioridade nunca agregada | S1, S2, S4 | passa | n/a |
| Textos x números | leitura de todas as notas | 5 divergências (DEF-2 a DEF-6) | n/a |

## Provas
- PQ-1: este arquivo. Sem vermelho antes do verde e sem mutação: nenhum teste de repositório foi escrito (somente leitura, por ordem do dono).
