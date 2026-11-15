# Retrospectiva do pedido 105-melhorias-15-11 (RASCUNHO, pedido não fechado)

Faltam os merges do 466 (O24) e do 467 (contadores do K-354). Não é a retrospectiva final: não vai a `docs/retrospectivas/` até o fechamento.

## Dados do pedido
- `forge-check retro --pedido 105-melhorias-15-11` (medido): `lead=nao-medido p85=2866 voltas-classe=nao-medido divergentes=nao-medido escapes=0 decisao-reprovacao=0 custo=lacuna`. Pedido aberto: lead, voltas e custo não medidos; custo é lacuna, nunca zero.
- `forge-placar` (medido, base 2026-11-08 a 2026-11-15 contra a semana anterior): taxa_forma 5,27% (anterior 70,27%), taxa_reprovacao 9,71% (37,16%), erros_jarvis 7,91% (0,00%, 90 erros na base), taxa_escape 0,00% (1,14%), voltas_por_item 5,27% (73,19%), pronto_ate_develop 60 min (184 min). 13 pedidos mesclados na semana. Velocidade sobe e escape cai (estabilidade não piorou); erros_jarvis subiu e é o único sinal contrário.
- `resumo:` (do `forge-placar`): os erros de forma do time caíram 93%; os defeitos que escaparam caíram 100%
- DORA e retrabalho por cartão: não medidos neste rascunho (cálculo fica para o fechamento).
- Propostas (`forge-placar propostas`): M-001 a M-004 seguem com falta de campos (Métrica do placar, `código:`/`texto:`, Início e Revisão). Nenhuma proposta nova aberta por este rascunho.

## O que funcionou
- Fila paralela com liberação por regra (fila7 a fila16): vários PRs mesclados no dia, `pronto_ate_develop` em 60 min.
- Falsos alarmes de consulta fechados sem código (K-367, K-368), sem código inútil na develop.
- Conferência independente do 466 (mesma resolução byte a byte nos 11 arquivos).

## O que atrapalhou (fatos; origem: linhas do `## Histórico` do pedido, com a hora)
Classe de R-DECISAO: E = entrada direta, V = eval/trava. Projeto = `CLAUDE.md`/`docs/` daqui; fábrica = PR no Forge (cartão ao tech-lead).

| # | Fato | Causa | Dono | Ação candidata | Métrica |
|---|---|---|---|---|---|
| 1 | Teste de tela ou lista que afirmava texto, estado ou ordem antiga quebrou quando a métrica saiu de mock para dado real: 5 vezes ou mais no dia (K-314 F1, S1, O12, K-341 e2e, K-329 COMP-03; 11:17, 11:57, 12:16) | Sem varredura dos testes que citam o texto ou estado antigo antes de abrir o PR; a troca de mock por real não lista os testes afetados | Projeto (checklist do autor e do QA) e fábrica (trava) | V: passo no brief de "métrica vira real" com `grep` dos testes e2e e unitários que citam o texto; trava no `pronto` se a tela trocar mock por real sem tocar teste. Texto sozinho não vale (sem métrica) | CI vermelho por teste desatualizado, por PR: alvo 0 (hoje 5 no dia) |
| 2 | CHANGELOG único conflitou em quase todo PR da fila paralela; o prettier do CHANGELOG já falhava na develop (12:16, 14:07) | Arquivo único, com append no mesmo ponto, em N branches simultâneas | Projeto (formato) e fábrica (se virar fragmentos) | E: entradas por fragmento (`CHANGELOG.d/<pedido>.md`) montadas na release, ou `merge=union` em `.gitattributes`; corrigir o prettier do CHANGELOG | Conflitos só de CHANGELOG por PR mesclado: alvo 0 |
| 3 | Empilhar branches que entram por squash não evitou conflito: D2, O15 e O24 conflitaram de novo nos mesmos 4 arquivos depois do O18 (15:30, 15:35) | O squash apaga a ancestralidade; a pilha não reconhece o pai | Fábrica (política de fila) | E: política "empilhar só depois do merge do pai, ou integrar pela develop"; sem pilha quando o pai entra por squash | Merges da develop reaplicados em branch empilhada: alvo 0 |
| 4 | Dois falsos alarmes de consulta viraram cartão: K-367 (GRANT via `information_schema`, a sonda rodou como `dspd_coletor`) e K-368 (140 colunas sem tipo, sem cruzar `eh_folha`) (14:51, 14:54) | Sonda com papel errado; achado sem filtro de desenho | Projeto (consultas) | E: roteiro de consulta em `docs/`: GRANT por `has_table_privilege` ou `pg_class.relacl` com o papel `dspd_api`; achado de contagem cruza `eh_folha` antes de virar cartão | Cartões fechados como falso alarme por semana: alvo 0 (hoje 2) |
| 5 | PRs 464 e 465 mesclados fora da fila por outra sessão do dono; o 465 entrou com o CI ainda rodando (16:43) | Sem sinal na fila de que o dono mescla em outra sessão; CI verde não é exigido no merge do dono | Projeto (proteção da `develop`) | E: exigir CI verde no merge (regra de proteção do GitHub) e aviso na fila; decisão do dono, pois mexe em proteção | Merges na develop com CI não concluído: alvo 0 (hoje 1). O CI da develop depois do merge (157b50e0) fechou verde |
| 6 | Atrito do hook R-CONFORMIDADE (`$`, crase, heredoc) e `forge-check docs` recusando "Nenhum." em `## Achados` | Padrões do hook e da validação mais estreitos que o uso legítimo | Fábrica | V: caso de eval para cada forma recusada; aceitar "Nenhum." onde a lista é vazia. Dado vem do brief, sem linha no `## Histórico`: `estimado` | Recusas por forma legítima: alvo 0; contar com `forge-check transcricao avisos` |
| 7 | ERRO-JARVIS: (a) `Depende de` de contexto virou bloqueio no `forge-check proximo` (11:10); (b) brief do D2 citou L15 a L20 como se L10 e L11 estivessem respondidas (11:05); (c) suspeita indevida sobre o assistente (só no brief, sem linha no histórico) | (a) cabeçalho aceita texto livre; (b) brief sem conferência de decisões dadas; (c) hipótese sem evidência | Fábrica | V: (a) `forge-check` recusar `Depende de` com ID de pedido usado como contexto, ou campo `Contexto:` separado; (b) conferir que cada Lnn citada num brief tem DECISÃO DO DONO; (c) `sem trava possível`, é julgamento | `erros_jarvis` (hoje 7,91%): `Prevenção: eval/trava` em (a) e (b); (c) sem trava possível |
| 8 | Agente tentou `git stash` (proibido); falhou no sandbox sem dano (14:28) | A instrução existe; não há trava de comando | Fábrica | V: hook de comando recusar `git stash` com mensagem; a falha no sandbox foi sorte, não controle | Tentativas de `git stash` por semana: alvo 0 (hoje 1, sem dano) |

## Causa nova candidata (no máximo 1; proposta aberta por vez)
Candidata: item 1, a que mais repetiu (5 ou mais vezes) e tem trava mensurável. Rascunho de proposta, a validar com `forge-placar propostas` pelo tech-lead:
- Métrica: voltas_por_item (hoje 5,27%).
- Mudança: código: trava no `pronto` que, ao trocar mock por dado real numa tela, exige teste tocado ou a lista dos testes que citam o texto antigo.
- Critério de reversão: voltas_por_item não cai em 2 semanas, ou a trava recusa caso legítimo.
- Início e Revisão: a definir no fechamento (1 a 30 dias). Não aberta: M-001 a M-004 ainda pendentes.

## Melhorias vistas (candidatas, só `MELHORIA:`)
Nenhuma linha `MELHORIA:` foi lida por este rascunho (só as linhas citadas no brief). A tabela fica para o fechamento.

## Clareza (do pedido)
Não medido neste rascunho (pedido aberto; a seção "Registro de clareza" não foi lida). ERRO-JARVIS lidos: 2 linhas explícitas no histórico (11:05, 11:10), mais 1 só no brief.
