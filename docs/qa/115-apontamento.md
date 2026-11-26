---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
etapa: E1.3
escopo: completo
parecer: com-ressalvas
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 4
bugs_baixos: 4
data: 2026-11-26
---

# Bateria do painel Apontamento (cálculo e texto), só leitura

Bases lidas: back develop `e2216dd47`, front develop `039a6ac`. Nada foi corrigido nem commitado nas worktrees.
Domínio só BusinessMap (o módulo lê só `S.bm`; Acelerato não entra). O painel não tem percentil, histograma nem Monte Carlo: as regras de P50/P85/P95 e de story/frente/projeto não se aplicam; vale o piso de 20 (cláusula o3) e a decisão 4a/18b.

## Método
Base fictícia: o back não tem gerador de mock do Apontamento (`packages/mock` não cita apontamento; o `fixture.ts` do front já traz o resultado pronto, não as linhas). Por isso a base foi gerada à parte (LCG com semente fixa, 204 apontamentos, 3 meses, 5 pessoas + `outra-area` + linha sem pessoa, feriados 07/09, 12/10, 02/11, 15/11, 20/11, dia de 9 h + outras do mesmo dia, pessoa só de fim de semana, pessoa só de feriado, pessoa com 5 apontamentos, linha fora do período). O oráculo foi escrito à parte, com `Date.UTC` e laços simples, sem usar nada da biblioteca, e comparado com `calcularApontamento` (a mesma função que a rota `GET /api/apontamento` chama, `servico.ts:178`). A rota não foi chamada: precisa de PostgreSQL, que a worktree compartilhada não tem; a moldura da rota (`servico.ts`, `repositorio.ts`) foi lida e confere com a biblioteca.
Scripts: `/tmp/claude-1000/qa115-apont/tmp.3Y8ZF8tVHJ/oraculo.test.ts` e `extra.test.ts` (fora das worktrees).

## Cálculo: card por card
| Card | O que foi refeito | Resultado |
|---|---|---|
| AP-KPIS | horas, apontamentos, pessoas ativas (sem `outra-area`), completos k, atípicos, em 3 cenários (sem corte, coleta cortando em 18/11, ocultar atípicos) | confere |
| AP-PROJETO / AP-TIPO / AP-SUBGRUPO | segundos e contagem por id, ordem (mais horas, depois rótulo/id), participação em % sobre o total | confere; 19 apontamentos = `insuficiente` sem pct, 20 = `ok` |
| AP-QUALIDADE (geral) | contagem por flag (cinco flags, `sem-iniciativa` e `valor-atipico` derivadas) | confere |
| AP-CAPACIDADE-PESSOA | dias úteis do intervalo da pessoa (feriados fora), capacidade 8 h/dia, realizado, contagem | confere |
| AP-CAPACIDADE-MENSAL | dias úteis por mês dentro do intervalo de cada pessoa, corte na última coleta ok, realizado do mês | confere |
| AP-DIARIO | soma por pessoa na janela própria; limite estrito (10 h exatas = não atípico, 10 h + 1 s = atípico); faixas na fronteira (4 h = até 4 h; 4 h + 1 s = 4 a 8 h; 8 h = 4 a 8 h; 8 h + 1 s = mais de 8 h) | confere |
| AP-MATRIZ | coberta pelo mesmo conjunto de somas (linha sem pessoa fora) | confere (lida; sem oráculo próprio) |
| AP-ACHADOS | disparo e valores dos cinco códigos lidos no código e nas saídas | confere; ver A3 e A5 |
| Janela padrão | 84 dias (12 semanas) terminando hoje; diário 28 dias | confere (`servico.ts:44`) |

Nenhum número da biblioteca divergiu do oráculo. Os defeitos abaixo são de apresentação, de texto e de regra pendente.

## Achados (defeitos com passos)
- A1 (recomendado) web/src/features/apontamento/components/CartaoDiario.tsx:176 · mapa diário com a API real: a biblioteca devolve uma célula por dia, com 0 s e faixa `zero` (diario.ts, `celulas: dias.map`), mas o front só pinta cinza neutro quando `!c` (linha 176) e escreve `0,0` quando `c` existe (linha 205). Com dado real, fim de semana e feriado sem horas saem com borda tracejada e "0,0", e todo dia útil vazio mostra "0,0"; a legenda promete cinza neutro. O `fixture.ts` (linhas 223-238) omite as células zero, então o teste "fim de semana e feriado ficam neutros" (apontamento.test.tsx:484) passa sem provar a tela real. Severidade média.
- A2 (recomendado) packages/metricas/src/businessmap/apontamento/capacidade.ts:82 · mês em andamento sem marca no caso comum: `parcialAte` só vem quando a última coleta ok é anterior ao fim do período. Período terminando hoje (26/11) com coleta de hoje: nov/2026 sai com capacidade só até 26/11 (136 h para 17 dias úteis), `parcialAte: null`, sem "(até 26/11)", sem "O mês em andamento vale até…" e a barra do mês não vem como em andamento. Com coleta de ontem a marca aparece (`2026-11-25`). Passos: `calcularApontamento` com `periodo.ate=2026-11-26`, `ultimaColetaOk=2026-11-26`. Severidade média.
- A3 (recomendado) web/src/features/apontamento/textos.ts:305 · plural/singular: "1 dias com mais de 10 h apontadas por uma pessoa foram marcados…". O limiar padrão é 1 dia, então o singular é o caso mais provável (saída P3 do oráculo: `dias-atipicos n=1`). Também "1 apontamentos" em textos.ts:263 (frase do achado `nao-classificado-alto`, o percentual é de horas, o n pode ser 1), CartaoMatriz.tsx:48 (coluna "Total da linha") e CartaoKpis.tsx:53 (descrição de acessibilidade do KPI de erros). Existe `fmtApontamentos` (formatar.ts:8) que trata o singular e não é usado nesses pontos. Severidade baixa.
- A4 (recomendado) web/src/features/apontamento/textos.ts:196 · "Como ler" da capacidade mensal diz "soma, por pessoa, dos dias úteis do mês", mas o cálculo usa só os dias úteis do mês que caem dentro do intervalo da pessoa (primeiro ao último apontamento do recorte; capacidade.ts:84-100). Quem entrou ou saiu no mês, ou filtrou por tipo, tem capacidade menor que a do texto (o texto do cartão por pessoa já diz o intervalo). Número e texto divergem. Severidade média.
- A5 (recomendado) web/src/features/apontamento/textos.ts:14,152,165 e componentes (legendas das tabelas) · regra dos 20 itens: as decisões 11a e 18b (23/11, "percentual por pessoa a partir de 1 apontamento com aviso amostra pequena") ainda não estão na develop; o L4b (`908a3f9b`, origin/fix/113-k592-l12-apontamento) não é ancestral de `e2216dd47`. Hoje: `pctComPiso` devolve só `n` abaixo de 20 (comum.ts:44) e os textos dizem "só com 20 apontamentos ou mais" em cerca de 12 lugares (cláusula o3, KPIs, qualidade por pessoa, capacidade, matriz, legendas). O KPI "completos" já é diferente: o back publica `pct` de 1 a 19 (`taxa`, estatistica.ts:78) e o front o esconde ("percentual não publicado", CartaoKpis.tsx:46). Defeito enquanto o L4b não entrar; os textos precisam mudar junto com ele. Severidade média.
- A6 (recomendado) web/src/features/apontamento/textos.ts:158 · "Por isso as barras somam mais de 100%": o gráfico mostra contagens, não percentuais, e a soma passa de 100% só se algum apontamento tiver duas ou mais flags. Frase fixa em cima de dado variável. Severidade baixa.
- A7 (recomendado) web/src/features/apontamento/textos.ts:152 · KPI "pessoas que apontaram" conta só pessoas do time (`doTime`, sem `outra-area`), mas as horas de `outra-area` entram no total ao lado; o texto não diz isso (a nota Outra área só aparece nos blocos por pessoa). Severidade baixa.
- A8 (recomendado) web/src/features/apontamento/components/CartaoAchados.tsx:25 · o atalho do achado de concentração acha o projeto por `rotulo`; dois projetos com o mesmo título levam ao primeiro. Severidade baixa.

Observações sem defeito aberto: (a) sem carga de calendário na referência, `servico.ts` cai em `feriados` vazio e a capacidade sobe sem aviso (cenário de ambiente novo, só registrar); (b) pessoa que apontou só em fim de semana, mas com intervalo cobrindo dias úteis, recebe capacidade por todo o intervalo (regra Q-A4, confere com o texto); (c) a faixa "4 a 8 h" inclui o limite de baixo em "até 4 h" e 8 h em "4 a 8 h": coerente com o código, só ambígua no rótulo.

## Texto: o que foi conferido
Como ler, Como é calculado (critério), título, legenda, unidade, mês em andamento, jargão: "heurística", "dicionário", "flags" (aparece em legenda de tabela, textos.ts: "as flags não são excludentes") é jargão para leigo; o rótulo do cartão diz "problema". Sugestão ao autor: trocar "flags" por "problemas" na legenda. Fora isso, rótulos de flag, faixas, "Sem equipe"/"Sem time", "Fora dos quadros coletados" e "Sem tipo no BusinessMap" estão coerentes entre o texto e o número que o back devolve.

## Obrigação → teste → resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Soma e contagem (KPIs) | oraculo.test.ts, 3 cenários | corte de coleta, ocultar atípicos | passou |
| Piso de 20 | extra.test.ts P6 | 19 vs 20 | passou |
| Dia atípico > 10 h | extra.test.ts P5 | 10 h exatas | passou |
| Faixas do diário | extra.test.ts P7 | 4 h, 8 h e +1 s | passou |
| Capacidade e utilização | oraculo.test.ts | feriado, fim de semana, mês cortado | passou |
| Recorte vazio | extra.test.ts P8 | zero linhas | passou (listas vazias, sem achado) |
| Mês em andamento | extra.test.ts P1 | coleta no último dia | falha de regra (A2) |
| Mapa neutro com API real | leitura + extra.test.ts P2 | célula zero | falha de apresentação (A1) |

Testes escritos por mim ficaram fora do repositório (`/tmp/claude-1000/qa115-apont/...`); se o dono quiser que entrem, viram commit de teste do autor.
