# Retrospectiva parcial do pedido 105 — dia 16/11 e noite até a main das 01:50 de 17/11

Escopo: E7.439. Parcial (a do pedido inteiro fica para o fechamento). Fonte: `## Histórico` do pedido 105 (linhas de 2026-11-16 05:17 a 2026-11-17 01:57) e as linhas "Melhoria vista". Sem regra nova na linha; tudo abaixo é candidata (R-DECISAO). Processo, não pessoas.

## 1. Dados do período (marca de R-DECISAO)
- Briefs selados no período: 383. `medido`: `grep -c 'brief selado'` nas linhas do Histórico do período.
- `ERRO-JARVIS:` registrados: 21 linhas. `medido`: `grep -c 'ERRO-JARVIS'` no mesmo trecho (a contagem oficial por classe é `forge-check conferencia classes`; não rodada aqui, `não medido` por classe).
- Marco: primeira versão da VM na main (#512, 00:28 UTC de 17/11) e segunda versão (#522 homolog -> main, 01:50, main b10c9646 = árvore da develop cbfbc760). Meta das 03h cumprida com 1h10 de folga. `medido` (Histórico 21:30 e 01:52).
- PRs de feature mesclados na develop no período (lidos no Histórico): #482, 483, 484, 485, 486, 489, 491, 492, 493, 496, 500, 501, 502, 503, 504, 505, 506, 508, 509, 514, 515 e outros; contagem exata `não medido` (não rodei `gh pr list`; sem DORA fechada nesta parcial).
- Lead time, cycle time, retrabalho em %, taxa de falha, tempo de recuperação: `não medido` nesta parcial (o pedido usa etapas E7.x, não cartões; amostra de cartões do período não separada). Dado ausente não vira zero.
- Retrabalho observado (contagem de fatos, `estimado` pela leitura do Histórico): volta única/volta 2/volta 3 em pelo menos PR 484, 485, 483, 496, produção da VM (3 voltas), S1, duas vagas, roteiro (rollback). Dois bloqueantes de rollback pegos só pelo QA/review depois de promoção "pronta".
- "Melhoria vista" nos pareceres: `git grep` em `cbfbc760` nas pastas de pareceres (qa, reviews, seguranca, security, devops, ux) por linha "Melhoria vista" diferente de `nenhuma`: 0 linhas. As candidatas do período estão só no Histórico do pedido (linhas 09:46, 09:53, 06:08 e as "Lição" das 13:18, 17:54, 18:33, 19:50 de 16/11). `medido`.
- `forge-placar propostas`: 12 propostas, 12 abertas (M-001 a M-013), máximo 1; M-013 sem métrica do placar, sem `código:`/`texto:` e sem datas. `forge-placar`: "resumo: os erros de forma do time caíram 96%; os defeitos que escaparam caíram 100%".

## 2. O que funcionou
- Duas vagas na fila de testes (decisão do dono, 20:39) resolveu o gargalo da trava única da suíte (11:42: "testes completos em fila pela trava única"); o review achou uma falha própria (e2e com portas fixas, A1) e foi corrigida em volta única.
- Fila de merge com o assistente em ordem declarada (502, T10, 501, S8; depois 513 a 516) e update-branch/integração pelo tech-lead; PR integrado só com conflito de texto manteve o código aprovado (regra 27a, "código igual ao aprovado").
- QA provou as receitas de rollback antes da promoção (e5eb0cc6) e o review reprovou pelos mesmos bloqueantes: dois olhares independentes pegaram erro que o roteiro do dono teria executado.
- Spike/consultas somente leitura ao assistente achou o problema na base real antes de publicar (T10 com n=0; fato_bloqueio só "não classificado"), com o PR 487 parado.
- Meta das 03h cumprida às 01:50 com árvore da main = árvore da develop (b10c9646 x cbfbc760), checável.

## 3. O que atrapalhou (fatos)
- Merges de base derrubando pareceres: cada integração da develop em PR liberado (482, 483, 484, 486, 491, 493, 496, 505, 509) levou a revalidação de review, QA e às vezes segurança, mesmo "só CHANGELOG em conflito". `forge-check parecer delta` não separa o que veio da base do que é da branch. Efeito não quantificado em horas (`não medido`; o custo por sessão sai de `forge-check transcricao custo`, não rodado).
- Conflito repetido no CHANGELOG (K-377 e Histórico 09:35, 09:43, 09:53, 12:00, 13:14, 19:48, 20:28): causa única é um arquivo único alterado por todos os PRs. A candidata `changelog.d/` já estava vista às 09:53.
- Trava do hook: `gh pr merge` recusado por prazo (8 s contra 13,8 s do `forge-check pr`; K-390) e `gh pr create` da promoção recusado por tratar release como classe C com os 4 pareceres da release inteira (K-395). O tech-lead não pôde mesclar/abrir; merge foi para o assistente, com `--admin` por autorização do dono. Contornar é decisão do dono, e foi tratada assim.
- T10 mesclado pelo dono na homolog (squash 51d847e1) em vez da develop, e os 4 commits do motivo 11 nunca enviados (ficaram na worktree 041): promoção seguinte conflitou com 7 arquivos; resolvida pelo lado da develop.
- Limite semanal de uso da conta atingido às 20:25: revalidações do K-392 e portões do K-391 pararam sem resultado até a conta nova (20:28). Custo de espera não medido.
- Receitas de rollback erradas depois das migrações 0039 e 0040 (down 1 tira a 0040 em vez da 0038), pegas só pelo QA no roteiro às 00:03; promoção segurada até ~01:30.
- Briefs de código declaram pastas à mão e esquecem as que o trabalho exige (packages/metricas, docs/api, docs/contratos): conferência "não cumpriu só por escopo" três vezes até 06:08 e de novo no T10 (17:39), seguida pela regra 27a.

## 4. Causas
1. Arquivo único de CHANGELOG e documentos de contrato tocados por todos os PRs -> conflito sistemático -> integração -> revalidação de parecer (cadeia de maior custo do período).
2. O parecer vale por head; a ferramenta não distingue o delta da base do delta da branch -> revalida mesmo quando o código é igual ao aprovado.
3. A confirmação do que está "incluído" no PR depende da memória do Jarvis, não de comando (commits do T10 só na worktree; frase "já eliminados pelo sal" sem conferir no código; "S8 = primeira resposta"). Os ERRO-JARVIS são de conferência ausente: brief com sha/PQ de outra branch (493 herdou o PQ do 491), worktree compartilhada (5 ocorrências: 041b, 056d, 058, 062, 057), git pedido a papel sem Bash (K-384), pedido ao assistente escrito pelo autor, `bm:apontamento` sem subcomando.
4. Os hooks (K-390 prazo, K-395 classe C) foram pensados para feature e barram a promoção e o merge do tech-lead.
5. Roteiro de release escrito sem executar as receitas de rollback no ensaio (o ensaio de 15/11 apontou A1 "rollback da 0038" como recomendado e ficou aberto).

## 5. Candidatas de melhoria (nenhuma é regra nova na linha; para decisão pela via de R-DECISAO)

Causa escolhida para o ciclo (no máximo 1): causa 1 + 2 (conflito de CHANGELOG -> revalidação). Condição: `forge-placar propostas` mostra 12 abertas; só pode virar proposta quando houver vaga (0 abertas) e com métrica do placar, `Mudança: código:`, reversão e datas (M-013 hoje está incompleta). Não abro proposta aqui.

### Fábrica (Forge; vale para todos os projetos; PR no repositório Forge via tech-lead)
| # | Candidata | Como medir | Classe |
|---|---|---|---|
| F1 | `forge-check parecer delta` separar o que veio da base (merge de base com árvore igual ao aprovado fora dos arquivos da própria branch) | `voltas_por_item` e nº de revalidações por PR após integração (`forge-check metricas`), antes/depois com `forge-placar comparar` | código |
| F2 | CHANGELOG em fragmentos (`changelog.d/`), como a candidata do Histórico 09:53 | nº de PRs DIRTY só por CHANGELOG por semana (`gh pr list` + Histórico); alvo 0 | código |
| F3 | Hook `gh pr merge`: prazo medido contra o `forge-check pr` real (K-390) e classe própria para branch de promoção (K-395) | nº de merges/promoções barrados por prazo/classe; alvo 0; tempo "aprovado -> mesclado" (`pronto_ate_develop`) | código |
| F4 | Conferência de "incluído no PR" por comando (commit alcançável do head do PR) antes de dar a entrega como feita | ERRO-JARVIS por classe (`forge-check conferencia classes`); alvo 0 de "entregue só na worktree" | código |
| F5 | Registro de worktree por agente vivo, conferido pela ferramenta na delegação (5 colisões em 2 dias) | ERRO-JARVIS classe worktree; alvo 0 | código |
| F6 | Lista padrão de pastas declaradas para mudança de métrica no gerador de brief (packages/metricas, docs/api, docs/contratos) | nº de entregas "não cumpriu só por escopo" por pedido; alvo 0 | código |
| F7 | Conferência da entrega antes de brief de abertura de PR, e brief que commita parecer traz a revalidação antes do PR | nº de PR recusado por R-REVIEW sem parecer; alvo 0 | código |
| F8 | Gerador de brief herdar PQ/branch/sha só do alvo do brief (não do modelo anterior) | ERRO-JARVIS classe brief com dado de outra branch; alvo 0 | código |
| F9 | Papel sem Bash recusado pelo gerador quando o brief pede git (K-384) | brief com git para papel sem Bash; alvo 0 | código |
| F10 | Roteiro de release: receita de rollback executada no ensaio como item obrigatório do portão do devops | nº de receitas erradas pegas só pelo QA/dono; alvo 0 | texto, com métrica |

### Projeto (MetricasDSPD; CLAUDE.md ou docs/ do projeto)
| # | Candidata | Como medir | Classe |
|---|---|---|---|
| P1 | Fluxo `feature -> develop -> homolog -> main`: PR de feature só com base `develop`, e o merge feito pelo assistente confere a base antes de mesclar (T10 foi à homolog) | PRs mesclados fora da base esperada; alvo 0 | texto |
| P2 | Roteiro de release: rollback provado por migração (0038, 0039, 0040) como parte do roteiro versionado e regenerar `deploy/sql` com cada migração nova | falhas de rollback achadas pelo QA no roteiro; alvo 0 | texto |
| P3 | Limite semanal da conta: pedir ao dono o prazo de volta antes de abrir lote grande e ordenar os briefs para que nenhum fique parado a meio | horas de portão parado por limite (`transcricao custo`/Histórico); hoje `não medido` | texto |
| P4 | Duas vagas na fila de testes e portas fixas dos e2e documentadas como política do projeto | tempo de espera por vaga; nº de reprovações por e2e em fila; alvo 0 | texto |
| P5 | Integrar a develop antes dos portões (Lição das 18:33 e 19:50), não depois | revalidações por PR após aprovação | texto |

## 6. Pendências e limites desta retrospectiva
- Não rodados: `forge-check metricas`, `forge-check esperas`, `forge-check transcricao custo`/`avisos`, `forge-check conferencia classes`, DORA por `gh pr list`. As cifras acima são contagens do Histórico, marcadas.
- Decisões do dono com `versão:` nomeada (item 4 do agente): não conferidas nesta parcial; fica para o fechamento.
- Escopo do E7.439 cumprido sem commit nem PR, conforme o brief.

Melhoria vista: o parecer vale por head e `forge-check parecer delta` não separa o que veio da base; cada merge de base em PR liberado (conflito de CHANGELOG, K-377) refez review, QA e segurança (Histórico de 16/11: PRs 482, 483, 484, 486, 491, 493, 496, 505, 509); medir `voltas_por_item` e revalidações por PR antes e depois de F1/F2.
