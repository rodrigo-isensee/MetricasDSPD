# Retrospectiva de fechamento do pedido 105 (agile-coach)

Fonte: `docs/pedidos/105-melhorias-15-11.md` (`## Histórico`) e `forge-placar` de 2026-11-17. Só dados e candidatas; nenhuma regra nova (`R-DECISAO`). O dono dividiu o pedido por ordem 6 (máximo de 50 etapas por pedido); o 105 fecha com esta retro.

## 1. O que o 105 entregou (evidência no `## Histórico` do pedido)
- Main: release `20cd8427` (#537, homolog para main, mesclado pelo dono; árvore igual à homolog `fef14a63`; histórico 2026-11-17 08:15). Antes dela, #535 (develop para homolog).
- Develop, leva 1 (histórico 17:16, mesclada pelo dono): #543 T2 prazos, #544 limpeza, #545 T7, #547 T3.
- T8 (0042) e T15: portões de review, QA e UX aprovados em volta única; mescla na develop dependia do T3 e do CI (histórico 16:27 a 19:10). Estado de merge depois de 19:10: `não medido` aqui; conferir no pedido 108.
- Métricas operacionais, do Acelerato e de apontamento: entregues e conferidas entre 15 e 16/11 (lacunas levantadas em E7.201, histórico 2026-11-16 09:51; O12 e O22 com portões). Contagem por métrica: `não medido` nesta retro.

## 2. O que passou para 106 a 109
| Pedido | Itens |
|---|---|
| 106 segurança das cópias | pasta única de trabalho e proteção das senhas (plano `docs/devops/105-pasta-unica.md`) |
| 107 CI sem gasto | CI econômico e runners próprios |
| 108 Táticas, merge e promoção | T8, T15 e os ajustes (K-412 a K-415), merge e promoção para homolog e main |
| 109 pendências de dado | K-408, K-416, T5 |

## 3. Dados de fluxo e placar
`forge-placar`, semana [2026-11-10, 2026-11-17) contra a anterior (`medido`, comando `forge-placar`):
- voltas_por_item 2.44% (anterior 66.30%); pronto_ate_develop 52 min (216 min).
- Base atual: vereditos 560, delegações 1806, erros_jarvis_n 117, escapes_n 0, pedidos mesclados 13 (anterior 12). reversoes_n e ci_vermelha_n: `-` (não medido).
- Papel agile-coach 0/1: amostra mínima, não lida.
- Ressalva: erros_jarvis_n anterior é 0 (pode ser registro novo, não piora comprovada).
- Ciclo de evolução: `forge-placar propostas` mostra 12 propostas abertas contra o máximo de 1, e M-012 e M-013 sem métrica do placar, `código:`/`texto:` e datas. Nenhuma proposta nova abre nesta retro.
- DORA, lead time e cycle time por cartão: `não medido` nesta retro.

resumo: os erros de forma do time caíram 96%; os defeitos que escaparam caíram 100%

## 4. Lições da noite de 17/11 (só dado e candidata)
Os erros do Jarvis da tarde estão em `docs/retros/105-parcial-17-11-tarde.md`; não se repetem aqui.

| # | Fato | Evidência | Origem | Candidata (sem regra nova) |
|---|---|---|---|---|
| a | O CI gastou a cota grátis | histórico 19:57: 1287 min em cerca de 2 h; push em branch de trabalho 820 min (duplica o run do PR), cancelados 710, branches docs 317; cota acabou entre 21:10Z e 21:25Z | projeto/fábrica | pedido 107; métrica: minutos de CI por dia (`não medido` hoje) |
| b | Merge com o CI rodando | #547 mesclado às 17:16 com o CI do PR rodando; e2e vermelho na develop só visto às 18:30 (IF-00, IF-I01) | fábrica | C3 da retro parcial (aviso "CI do PR não concluído") |
| c | Agentes fora da proteção | histórico 20:31: prova local do lote rodava fora da proteção; laços de espera antigos do Jarvis fora dela | fábrica | pedido 106 |
| d | Agente da prova continuou depois de parado | histórico 20:31: o assistente parou a prova a pedido do dono; descarte pela ordem 4 | fábrica | 106; um eval de parada exige ferramenta, `sem trava possível` por texto |
| e | Vai e volta da pasta única e da opção C | 3 reprovações cada (relato do pedido de detalhe, contagem não reconferida no histórico: `estimado`) | fábrica | decidir a opção antes de selar brief; métrica: voltas por plano |
| f | Briefs que proibiram até o git de leitura | relato do pedido de detalhe; contagem `não medido` | fábrica | brief permitir `git show`/`git log` de leitura |
| g | O K-376 já estava resolvido | commit `e8cc4d56` (resolvido pelo #491) | projeto | conferir `git log` antes de abrir ou delegar cartão antigo |

## Estado das regras
Nenhuma regra, trava ou proposta nova. Qualquer candidata acima só vira proposta com métrica do placar, `Mudança: código:` ou `texto:`, critério de reversão e prazo, e quando houver vaga (hoje 12 abertas contra o máximo de 1).
