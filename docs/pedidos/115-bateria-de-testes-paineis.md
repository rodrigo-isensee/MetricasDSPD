# Pedido 115: bateria de testes nos painéis Operacional, Sustentação, Apontamento e Tático

- **Modo:** verificar (QA exploratório e por cálculo independente; correções viram cartões)
- **Objetivo:** achar erros de cálculo, de texto e de apresentação nas métricas dos painéis Operacional, Sustentação, Apontamento e Tático.
- **Clareza:** 2 confirmado; 1 técnico; 0 suposição; 0 perguntas
- **Depende de:** nada; roda sobre a develop atual do front (039a6ac2) e do back (e2216dd4), com a base fictícia.

ORDEM DO DONO (2026-11-26 08:06): "precisotambem de uma bateria de testes nas metricas operacionais, sustentacao e apontamento e taticas. Buscando erros de calculos, texto etc..."

## Escopo
- E1. Erros de cálculo: cada número dos cards conferido contra um cálculo independente a partir da base de origem (regras do briefing seção de cálculo: horas e dias úteis, P50/P85/P95 em 12 semanas, amostra pequena) · `confirmado`
- E2. Erros de texto: Como ler, Como é calculado, títulos, legendas, dicas, unidades, plural e singular, jargão para leigo · `confirmado`
- E3. Defeitos com passos e evidência; cada um vira cartão de correção agrupado por painel e severidade · `técnico`

## Fora do escopo
- Corrigir o código nesta etapa (as correções vêm depois, por cartão).
- Painel Estratégico e Visão geral (não pedidos).

## Critério de pronto
- Um parecer por painel em docs/qa/115-<painel>.md com o que foi conferido, o que passou e os defeitos com passos, esperado e obtido.

## Etapas
- E1.1 (qa-engineer): bateria do painel Operacional (cálculo e texto).
- E1.2 (qa-engineer): bateria do painel Sustentação (cálculo e texto).
- E1.3 (qa-engineer): bateria do painel Apontamento (cálculo e texto).
- E1.4 (qa-engineer): bateria do painel Tático (cálculo e texto).

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 08:03): Dono 26/11 08:06 na sessão; cartão K-653 → "precisotambem de uma bateria de testes nas metricas operacionais, sustentacao e apontamento e taticas. Buscando erros de calculos, texto etc..." · cartão: E1
PERGUNTA AO DONO (2026-11-26 08:37): tipo=duas-leituras → "P-115-1: no mapa de calor do T2 (onde os itens estouram o prazo), a etapa Fila, que fica antes de o relógio do prazo começar, deve contar? 1a) [recomendada] [reversível] não conta: o mapa mostra só as etapas depois do início do relógio, igual ao prazo; custo: pequeno. 1b) conta, mas a Fila aparece separada com a frase antes do relógio começar; custo: pequeno. 1c) fica como está (hoje 129 de 161 estouros da prioridade Média caem na Fila); custo: nenhum."

## Histórico
- 2026-11-26 08:06: pedido aberto pela ordem do dono; cartão K-653; E1.1 a E1.4 (qa-engineer) a disparar em paralelo.
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-1.md ea62257ac1a6b1368ec231f96823f0ff8e3fc13bb447ac7cce2ea4ef4dbf2fc2
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-2.md bb443647c61734cc9dd2140589e58b0d1e1a2158e7b5f58d873986d228ace1d5
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-3.md 914b337bbb976f645cb5bb2c1ef812570c865cb7d8997844276d6d3616e63cb5
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-4.md 30fe3108d31d9f322e06dff17943218d63d7306cae793ae0165f9eb8bdc0d1bb
- 2026-11-26 08:05: Worktrees de leitura qa-115-front (develop 039a6ac2) e qa-115-back (develop e2216dd4) criadas. E1.1 Operacional, E1.2 Sustentação, E1.3 Apontamento e E1.4 Tático disparados em paralelo (qa-engineer).
- 2026-11-26 08:27: E1.3 Apontamento entregue (docs/qa/115-apontamento.md): cálculo sem divergência (oráculo independente em 3 cenários); 8 defeitos recomendados, sem bloqueante: A1 médio mapa diário pinta 0,0 em fim de semana e dia vazio com dado real (fixture omite células zero); A2 médio mês em andamento sem marca quando a coleta é do dia; A4 médio Como ler da capacidade diz dias úteis do mês; A5 médio textos ainda dizem só com 20 ou mais (L4b fora da develop); A3 plural (1 dias, 1 apontamentos); A6 texto das barras somam mais de 100%; A7 KPI pessoas exclui outra-area; A8 atalho de concentração pelo rótulo. Melhoria vista: sem gerador de base fictícia do Apontamento no back. Cartões ao fim das 4 frentes, por painel.
- 2026-11-26 08:27: E1.2 Sustentação entregue (docs/qa/115-sustentacao.md), reprovado: S1 a S7 conferem com cálculo independente nos 4 períodos; 2 altos: DEF-1 S3, S5, S6 e S7 perdem o mês parcial inicial e não somam o período (s3.ts:27 e :59; 4s: base 77 contra 202); DEF-2 regra 4a (valor abaixo de 20 com aviso) não chega à tela de S1 a S6 (K-592 web, K-616). Médios: DEF-3 S4 com % abaixo de 20 e janelas diferentes sem aviso; DEF-4 nota do S1 sobre pendência; DEF-5 frase contraditória de fora do cálculo; DEF-6 S7 promete por quê. Baixos: plural e 1 h úteis, aviso duplicado em S5 e S6, Pede atenção do S1. Melhoria vista: o brief manda flock e o hook barra (vai à retrospectiva).
- 2026-11-26 08:37: E1.4 Tático entregue (docs/qa/115-tatico.md): T1, T2, T3, T4, T5, T7 e T9 sem diferença no cálculo independente; 14 defeitos, 4 altos: D1 T4 diz A fila cresce com razão 1,00; D2 mínimo de 20 do T4 soma chegadas e saídas (Baixa publica com 17 cards); D3 mapa de calor do T2 culpa a Fila, antes do relógio do SLE (regra de negócio, pergunta ao dono); D4 regra 4a não chegou a T1 a T5. Médios D5 a D11 (D10 semestre anterior do T5 é regra de negócio, pergunta ao dono); baixos D12 a D14. Melhoria vista: flock do brief barrado pelo hook (retrospectiva).
- 2026-11-26 08:46: Cartões dos achados (3 de 4 frentes): Pronto para fazer K-656 (S3 a S7 perdem mês parcial), K-657 (T4 fila cresce e mínimo de 20), K-658 (regra 4a na tela de S1 a S6 e T1 a T5); Entrada K-659 (T2 Fila, espera P-115-1), K-660 (textos e plurais), K-661 (mapa diário e mês em andamento do Apontamento). Operacional (E1.1) ainda em curso. Correções começam depois da subida das 09.
