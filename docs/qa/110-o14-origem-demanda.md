---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-o14-mapa-real
commit: 4831827326c0939066784d1104afa66ab6d1f897
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---
# Parecer de QA - O14 pela Origem da demanda (E2.410)

Escopo: o O14 agrupa pela Origem da demanda (campo 49, 6 opções, rótulo do domínio), sem área, sistema nem pessoa. A suíte inteira fica para o CI do PR; aqui rodaram só os 4 módulos pedidos, um por vez (pnpm exec vitest, TZ=UTC).

## Critério -> teste -> resultado
| Critério (E2.398) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| 6 opções com rótulo do domínio, sem área/sistema | complementares.test.ts "O14: agrupa pela origem..." | as 6 opções, Demanda nova inclusive | passa |
| Abaixo de 20 entregues não publica (briefing 7.2) | complementares.test.ts "O14: abaixo de 20..." | 12 entregues (< 20) | passa |
| Sem origem fica à parte, nunca inferido | complementares.test.ts "O14: card sem origem..." | nulo; exatamente 20 entregues publica | passa |
| Mapa: 6 opções guardadas; nulo ou fora da lista = sem origem | metricas.mapa.test.ts "E2.398..." | nulo, valor fora da lista | passa |
| Painel real e QA do painel seguem o contrato novo | painel-real-f6.test.ts, qa-f6-painel.test.ts | schema da resposta | passa |

## Execução (head 9b9290b4)
- packages/metricas: complementares.test.ts 30/30.
- server: metricas.mapa.test.ts 14/14; painel-real-f6.test.ts 66/66; qa-f6-painel.test.ts 6/6.

## Mutação (temporária, restaurada com git show HEAD:<arquivo> e conferida com git status)
| Mutante | Arquivo | Resultado |
|---|---|---|
| (a) card sem origem vira "6. Demanda nova" | packages/metricas/src/businessmap/o14.ts | morto: "O14: card sem origem fica contado..." |
| (a') valor fora da lista vira "Demanda nova" | server/src/modulos/metricas/mapa.ts | morto: "E2.398: origem_campo49 guarda..." |
| (b) regra dos 20 desligada (false && !publicavel) | o14.ts | morto: "O14: abaixo de 20 entregues..." |
| (c) agrupar por card.area | o14.ts | morto: 3 testes (agrupa pela origem; sem origem; schema das 17) |

Vermelho antes do verde: os testes do O14 trocaram os de área, e a base não tem `porOrigem` nem `origem_campo49`; a prova aqui é por mutante. `forge-testes --vermelho` não se aplica (projeto, não Forge).

## Linha de base do gate
Regravada de c2340ec0 para 5780b6fb (BusinessMap 7987cda5 para 01d1a464; Acelerato 797abc95 intacto; cards 5792, chamados 6062) em docs/qa/evidencias/hash-base-fase-a.json; nota em hash-base-fase-a.nota.md. `--comparar`: "OK: base mock idêntica à linha de base.", rc=0. O hash 5780b6fb é o que os testes do mock (coletas, pesquisa, mock) já afirmam.

## Pendências
Sem achado. O parecer vale para o head 48318273 (delta abaixo); suíte e e2e do CI do PR não rodaram aqui.

## Delta depois do merge da develop (head 48318273, 2026-11-20)
O merge trouxe L1 e L2 no mapa real e a Visão geral real (48 arquivos). Rodado com 2 workers, TZ=UTC, sem pg: packages/contratos 241/241; packages/metricas 1532/1532 (O14 por Origem inclusive); packages/mock 271/271 e extensaoTambem (2 arquivos) 37/37; server (projeto unit, sem pg) 3057/3057 em 157 arquivos; web/src/data 81/81. Hash da base mock 1e620137, igual ao de docs/qa/evidencias/hash-base-fase-a.json e ao dos testes do mock (o 5780b6fb acima foi superado pela develop). O14 segue com 6 opções, semCampo, sem pessoa, BusinessMap só. Suíte inteira, pg e e2e ficam para o CI do PR. Sem achado.
