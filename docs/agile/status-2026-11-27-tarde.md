# Status de 27/11/2026, fim da tarde (16:50)

Fotografia salva a pedido do dono antes da troca de conta (o assistente do app desta conta some). Como o assistente funciona e como retomá-lo: [assistente-do-app.md](assistente-do-app.md). Pedido de origem: 118 (varredura de sentido), etapa E6.534.

## 1. Quadro (KANBAN.md da branch docs/jarvis-2026-10-23)

Medido às 16:48: linhas de cartão (`K-NNN`) por seção do `KANBAN.md`.

| Coluna | Cartões |
|---|---|
| Entrada (backlog) | 102 |
| Empatizar e definir | 0 |
| Idear e prototipar | 0 |
| Validação do usuário | 0 |
| Pronto para fazer | 0 |
| Em andamento | 14 |
| Code review | 5 |
| QA | 2 |
| Aguardando sua validação | 0 |
| Bloqueado | 10 |
| Pronto (total acumulado) | 592 |

Abertos fora do Pronto: 133 (102 + 14 + 5 + 2 + 10), o mesmo número que a meta do dono cita às 15:54.

## 2. O que está na homologação hoje

- **Back:** pacotes 0.9.0, 0.9.1, 0.9.2, 0.10.0 e 0.11.0 (0.11.0 às 15:51). Depois, o SWAGGER-995 (`@fastify/swagger` 9.9.5, a parte útil do PR #558 do dependabot, aprovada pela segurança): MR !326 na develop às 16:38, promoção !327 (homolog `74b16981`) e deploy 9746 com sucesso às 16:39. Por fim, o grupo 0.12.0 (abaixo): develop às 16:47, promoção !329 (homolog `66332166`) e deploy 9749 com sucesso às 16:49.
- **Front:** até o pacote W2-F9 (16:09); o K-714 entrou na develop do front às 16:49 (!223), ainda sem promoção.
- **Forge:** 0.47.20 desde as 16:02.

## 3. Filas do portão (~/assistente/fila20)

- **Back:** grupo 0.12.0 (`G0120`, `chore/118-grupo-0120`: L4b, K-600 modos, W2-B1, K-768, K-623b, W2-B3, K-760 e pacotes 0.12.0) enfileirado às 16:44 (portão a partir das 16:43, head `5abaf2799`) e mesclado às 16:47. Depois dele: os docs do K-627 e este documento.
- **Front:** K-714 passou pelo portão das 16:45 às 16:49 (mesclado); fila vazia.
- Trava `segura-promo-back`: ausente.
- Sem assistente, os workers do portão e o `vigia-filas` seguem sozinhos: basta uma linha em `back.txt` (`NOME|branch|worktree ou -|título único`) ou em `front.txt` (`NOME|branch|título único`).

## 4. Decisões do dono de hoje

Fonte: linhas `DECISÃO DO DONO` de 27/11 no Histórico do pedido 118 (`docs/pedidos/118-varredura-de-sentido.md`, branch docs/jarvis-2026-10-23).

| Hora | Decisão |
|---|---|
| 10:08 | K-758 = a: prazo que some e volta com outra data conta 1 replanejamento. |
| 10:08 | K-762 = a: tirar o número interno só quando o nome é único; repetido vira "Em andamento (1)" e "(2)". |
| 15:36 | Ritmo para zerar até meia-noite: conciliação da Entrada e de Em andamento com as develops e homologs; item de grupo de versão atrasado mais de 30 min passa ao grupo seguinte; mais agentes só de revisão, testes pesados até 4 com a carga abaixo de 8; pacotes pequenos mandados assim que prontos; bloqueados e o que depende do Acelerato ou da infraestrutura ficam com o motivo, sem gastar agente hoje. |
| 16:05 | Respostas das 12:30: K-757 = b (histórico de bloqueios desde 01/01/2025); K-754 = a (hora vazia quer dizer "não sabemos", sem o aviso falso); K-750 = a (o O7 segue o período escolhido). |
| 16:11 | K-734 = a: o bloco Estratégico da Visão geral mostra os quatro com dado real (entregas de projeto, portfólio, frentes e tempo de projeto), só como informação, sem meta e sem alerta; os dois sem dado ficam fora até terem dado. |
| 16:13 | K-714 = b (não a recomendação): o filtro de equipe da Sustentação mostra as 16 equipes; equipe sem chamado no período mostra a tela vazia com o motivo. |
| 16:22 | K-627 nomes = b (não a recomendação): o nome real aparece na homologação e na produção já, sem login; a segurança registra o risco, a decisão está tomada. |

Outras decisões do dia que o assistente repassou e estão na seção 6 de [assistente-do-app.md](assistente-do-app.md): K-620, K-623b (etapas), K-603, K-510, K-618, K-529 e a exceção do K-627 (visão diária por pessoa, `CLAUDE.md` pelo MR !325). Divergência a conferir: o arquivo do assistente diz "K-757 = a"; o Histórico do pedido grava "K-757 = b", com o mesmo conteúdo (histórico desde 01/01/2025).

## 5. Pendências do dono e do DevOps

- **K-627 ao DevOps:** o pedido de configuração para ligar o nome real na homologação e na produção está em `~/pedidos-assistente/k627-devops.md`, entregue ao dono às 16:34.
- **Runner do GitLab:** sem recursos; o DevOps aguarda máquina. Até lá, os jobs que caem por falta de runner rodam de novo sozinhos (até 3 vezes).
- **K-529:** decisão b, perguntar ao Acelerato; depende de fora.
- **PRs do GitHub:** #553 e #556 fechados (já no GitLab); #549 e #557 esperavam o dono fechar às 16:17, porque a permissão negou o fechamento ao time (comandos entregues); a parte útil do #558 foi pelo GitLab (SWAGGER-995, na homologação às 16:39). Às 16:48, `gh pr list --state open` não devolveu nenhum PR aberto.

## 6. Meta do dia

Zerar os abertos até meia-noite (133 às 15:54; ritmo ~7 cartões/h, precisa ~17/h). Ordem do dono às 16:33: (1) triagem da Entrada pelo agile-coach, em andamento: cada um dos 102 cartões vira já feito, duplicado, obsoleto, depende de fora ou faz hoje, com uma lista só de descarte e de depende-de-fora para o dono aprovar em lote; (2) publicar no quadro a conciliação das 15:35; (3) os "faz hoje" em pacotes de 3 a 5 cartões da mesma área, um agente, uma revisão e um QA por pacote; (4) mudança só de texto ou de docs com uma revisão só (tech-lead). Sem subir o número de agentes enquanto a carga estiver entre 7 e 8.
