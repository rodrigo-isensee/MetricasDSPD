# Retro parcial do pedido 112, madrugada de 22/11 (E1.225, agile-coach)

Janela: `## Histórico` do pedido 112 de 2026-11-21 21:30 até 2026-11-22 01:45 (4 h 15 min = 255 min), depois de `docs/retros/112-parcial-21-11-sem-gitdev.md`. Não fecha o pedido; nenhuma proposta aberta aqui; sem commit e sem mexer no quadro (o Jarvis faz). Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado. Amostra abaixo de 20: valores individuais, sem percentil. Melhoria de fábrica só como sugestão (o projeto não edita o Forge).

Aviso de dado: as linhas de 00:02 em diante estão datadas `2026-11-21` no Histórico, mas são de 22/11 (a sequência 23:56 → 00:02 prova a virada). Contei pela ordem das linhas, não pela data escrita.

## 1. Dados da janela
Base: `KANBAN.md` segue em 2026-11-20 e `docs/kanban/historico.md` não recebeu movimento desta janela (como na retro anterior), então lead time, cycle time, vazão por coluna, idade do WIP, DORA e `forge-check metricas`, `voltas`, `relogios`, `escape resumo` e `transcricao custo` são `não medido`; nada vira zero. Os números vêm das linhas do pedido.

- Briefs selados: 69 na janela (`medido`, contagem de "brief selado" até 01:45; o 70º é o desta etapa), 16 por hora, perto dos 12,8 por hora do bloco sem GitDev e abaixo dos 26 por hora da manhã de 21/11.
- Entregas na develop: K-519, K-474/K-503/K-505, K-511/K-522, lote L4 (K-137), L5 (5 cartões), K-526, K-520/K-521, K-508, K-528, K-536, K-538, K-523, K-446/K-504, K-532, K-535 no back; lote do front K-516/K-458/K-518, K-465 e K-444 no front (`medido`, linhas "na develop"). K-534 e K-530 com portões verdes ou em curso, ainda fora da develop às 01:40.
- Pareceres reprovados (`medido`): K-465 no lote do front (22:14), K-534 review (23:07), lote do front (23:10), K-534 revalidação 1 por review e segurança (23:20 e 23:22). Retrabalho por volta: K-534 com 3 voltas (teto), lote do front K-516/K-458/K-518 com 1 volta.
- K-534 (script de credencial, classe C): primeiro commit 22:56, volta 1 em 23:18, volta 2 em 23:29, volta 3 em 23:40, portões verdes 23:45; ainda sem merge às 01:40, pelo menos 2 h 44 min (`medido`: commit inicial até a última linha da janela; a fila do back esperava o lote).
- Pergunta nova ao dono: sim, 4 (P-112-REST... do front 23:05, P-K530-1, P-K530-2 e a de K-548 A a D), todas para a manhã (`medido`); o pedido tem a ORDEM DO DONO das 21:09 ("zerar o backlog até segunda às 09"), que explica o ritmo.
- Escape (bug achado depois do parecer final): 0 na janela (`medido`: nenhum). `ERRO-JARVIS:` com a tag: 1 (00:16, K-338); por episódio, 4 (seção 2).

## 2. Os seis assuntos pedidos

### (1) Integrações que caíram por carga da máquina
Fatos (`medido`):
- K-508 caiu no pronto da integração 4 vezes (21:40 duas, até a quarta em 22:34), sempre por tempo esgotado em testes que sobem entradas como processo filho, com carga até 30 (agentes rodando teste ao mesmo tempo que o lote). O E1.169 mediu que o K-508 não toca `server/` nem `packages/` e que a subida é de ~0,6 s nos dois lados: a causa é a carga, não o cartão. Passou em janela quieta às 23:01 (carga 1,24 a 5,37).
- K-460 caiu às 00:39 por tempo esgotado de testes de processo filho (carga 8,6 a 20), mais um `docs:check`; ordem trocada para K-535, K-534, K-460.
- K-534 caiu às 01:34 num teste do `web` que o cartão não toca (carga 1 a 12,6); passou 3 de 3 sozinho. Antes, às 00:21, caiu por lint (`process` não definido), que não é carga.
- O lote de três (K-446/K-504, K-460, K-461) reprovou às 23:26 só no prettier, não por carga; rodar "um a um" a partir de 23:31 deixou o K-446/K-504 passar às 00:02. Contar esse lote como carga estaria errado: a causa dele é a do item (5).
- Total de quedas de integração por carga: 6 (K-508 ×4, K-460 ×1, K-534 ×1) em 255 min; por outras causas: 3 (prettier do lote de três, lint do K-534, `docs:check` do K-460).
- Mudança feita: lote por vez, com janela quieta (agentes pesados segurados, o assistente avisa início e fim; fila1370, 22:37, 00:50) e o K-535 (projeto vitest `filho`: 16 arquivos que sobem entradas, em série, depois dos demais). K-535 na develop 01:04. Medida do E1.197: 126 passados com e sem carga (8 threads por 20 s), zero timeout; E1.181: 68 s com load 9.

Custo (`estimado`, sem tokens): K-508 de 21:40 a 23:01 = pelo menos 1 h 21 min na integração por 4 reenvios de lote; os agentes de teste ficaram segurados em 22:37, 00:50 e 01:34 para dar janela quieta, ou seja, a janela quieta serializa o time. Efeito do K-535 ainda não medido: `não medido` (esperar 3 lotes depois de 01:04 sem timeout de processo filho).

Causa: o pronto roda 4 suítes grandes e testes de processo filho com limite de tempo fixo na mesma máquina em que 5 a 12 agentes rodam teste; a regra "uma tarefa pesada por vez" estava no `KANBAN.md` mas valia só para o lote ou só para o agente, não para os dois juntos. Ação (projeto): o Jarvis não abre agente com teste pesado enquanto houver lote em curso; medida: quedas por carga por 100 min de janela, hoje 2,4 (6 em 255 min), meta 0 depois do K-535. Dono: Jarvis (abertura), assistente (aviso de início e fim de lote). Revisão: próxima retro parcial.

### (2) Cartão aberto já entregue ou com premissa velha: qual conferência faltou
Fatos (`medido`):
- K-338 (00:16): o react-frontend achou o cartão já entregue no front (9469af3, PR #439, com testes D1 a D3); a triagem tinha marcado como destravado sem conferir o front. Linha com `ERRO-JARVIS:`.
- L5 errado sobre O22 e O26 (00:40, E1.212): o L5 do arquiteto (21:58, aprovado no review 22:03 e mesclado 22:37) disse O22 entregue; o B7a e o B7b estão na develop (PR 492), mas o B8 (O22 com dado real) está aprovado só na branch `feature/105-o22-b7c-b8` e nunca entrou: vira K-545. O26 também precisou de revisão 6 do ADR 0020.
- K-545 (01:08 a 01:24): a branch estava 6 à frente e 160 atrás, com conflito em 3 arquivos; o merge da develop exigiu clone (sandbox não grava no `.git`), e a mudança de contrato do O22 (campo obrigatório novo em objeto strict) foi achada só depois, no `docs:check` do CI, e gerou o K-548.
- Sequência de 21/11 manhã (retro anterior): K-475, K-291, K-439 (3 abertos já entregues); a lição L-1 daquela retro (`git log --grep` e `git grep` antes do brief) está registrada, mas esta janela repete a classe: 2 casos novos (K-338 e L5/O22) em 4 h. Medida `estimado`: 2 episódios em 69 briefs = 2,9 por 100 (a taxa de 25 por 100 da retro anterior era de outra janela).

Causa: o brief e a triagem partem do que o quadro e o pedido dizem ("aprovado", "destravado"), e "aprovado numa branch" ou "entregue no outro repositório" não é "na develop". A conferência que faltou é uma só: o estado real do item na develop dos dois repositórios (`git log origin/develop --grep=<K-id>` e `git branch -r --contains <sha do parecer>`), com a saída colada no brief. No caso do L5, o review do tech-lead (22:03) conferiu o ADR contra o git log só do K-074; O22 e O26 foram afirmados sem conferir a develop, e o parecer aprovou o texto que não conferia.
Ação (projeto): todo item com "aprovado" ou "entregue" no brief traz a saída do `git branch -r --contains` ou do `git log origin/develop --grep` das duas develop; o review de documento de arquitetura que afirma "entregue" confere cada afirmação, não só a primeira. Dono: Jarvis (brief) e tech-lead (review). Medida: cartões e afirmações "entregue" que a develop desmente depois do selo, hoje 3 na janela (K-338, O22, O26), meta 0.
Sugestão ao Forge (fábrica, tech-lead): `forge-check brief` avisa quando o `Entregar` cita K-id com commit na `Base-sha` ou branch aprovada sem merge na base (já sugerido nas retros de 21/11, agora com o caso da branch aprovada e nunca integrada, que é novo).

### (3) K-534 no teto de 3 voltas: o texto de praticas.md afirmava mais do que o código fazia
Fatos (`medido`):
- Volta 0 (23:07): bloqueante, `praticas.md:67` diz que a proposta não contraria a regra, mas `coleta-bm-sinal.pg.test.ts:103` sobe `coleta-businessmap.ts`, que carrega o `.env` (linha 20).
- Volta 1 (23:20, 23:22): `praticas.md:67` afirma que `ref-sync-tudo` e os filhos não leem o `.env`, e `ref-sync-apontamento.ts:19` lê, pelo `ref-sync-tudo`.
- Volta 2 (23:33): review aprovado; a segurança (23:33) acha que a varredura não segue os imports do próprio teste e não cobra o stub por arquivo (A3); volta 3.
- Volta 3 (23:44): aprovada; A4 novo (quatro limites da varredura não declarados) vira K-541 por teto de 3 voltas (DECISÃO DO TIME, Jarvis). Em seguida, lint (00:21) e teste do web por carga (01:34).
- Resumo: 3 voltas, 4 portões repetidos 3 vezes (review, segurança, QA), 9 revalidações; achado repetido pelo mesmo motivo nas duas primeiras voltas (frase mais forte que o código).

Causa: o texto de regra ("os filhos não leem o `.env`") foi escrito como afirmação universal antes de varrer os leitores, e cada volta consertou só o caso citado pelo portão, não a afirmação. A ferramenta que a volta 3 trouxe (varredura dos 66 `*.pg.test.ts`) é o que a volta 1 deveria ter começado. Ação (projeto): texto que afirma "nenhum", "todos" ou "só" sobre o código vem com a busca que o sustenta no mesmo parágrafo (`rg`, comando e contagem), e o autor roda a busca antes da entrega; achado que repete a frase na volta 2 vira "varrer tudo" na mesma volta, não o caso citado. Dono: autor (devops-engineer, ou quem escrever o texto) e tech-lead (review). Medida: pareceres que reprovam um texto de `praticas.md` por afirmação maior que o código, hoje 3 em 3 voltas, meta 0 em 2 portões seguidos.
Sugestão ao Forge: sem proposta de código; é critério de revisão, entra no item (2) como "afirmação universal confere por busca".

### (4) Agentes sem terminal recebendo briefs que pedem comandos
Fatos (`medido`):
- 21:51 K-511: o arquiteto não tinha Bash; `forge-check docs` e `test -e` rodados pelo Jarvis; `docs:check` e prettier pedidos ao assistente (fila1374).
- 21:55 L5: sem Bash; commit pedido (fila1377).
- 22:45 K-528: sem terminal; prettier, `docs:check` e commit pedidos (fila1400).
- 23:16 K-523 (node-backend, não é a mesma classe): typecheck e eslint não rodaram (EROFS no store do pnpm dentro do sandbox); ficaram com o assistente.
- 01:03 e seguintes: o K-546 (arquiteto) saiu "só documentação".
- Total: 3 episódios do arquiteto (mais 1 de sandbox do back) em 255 min; cada um custou 1 pedido de fila e uma passada a mais do Jarvis (`estimado`). A retro anterior (L-3, ação "comando só para quem tem shell") já pedia isso, meta 0; a janela mostra 3: a ação não foi aplicada nesses briefs (`medido`, repetição da classe de 10:01 de 21/11).

Causa: o brief usa o modelo padrão de `Pronto quando` com PQ de comando e o agente sem shell não consegue produzir a saída; o Jarvis consertou depois do fato. Ação (projeto): para `software-architect` e `ux-designer`, o `Pronto quando` só tem PQ de arquivo ou de texto (`rg` feito pelo Jarvis depois); os comandos (`docs:check`, prettier, `forge-check docs`) vão na seção do próprio brief "feito pelo Jarvis depois", com número de fila. Dono: Jarvis. Medida: briefs com PQ de comando para agente sem shell, hoje 3, meta 0.
Sugestão ao Forge (fábrica, tech-lead): `forge-check brief` recusa PQ de comando quando o agente destino é `software-architect` ou `ux-designer` (já sugerido em 21/11, L-3; agora com 3 casos novos, vale subir para cartão). Eval: brief ao arquiteto com PQ de comando.

### (5) O assistente formatou com prettier arquivos gerados (K-460)
Fatos (`medido`): o lote do back K-446/K-504, K-460, K-461 reprovou às 23:26 só no prettier (`s12-sem-sistema.test.ts`, `O17.md`, `S12.md`); correção de formatação pedida (fila1418) e commit f9c56671 às 23:31. Às 00:43, `docs:gerar` devolveu O17 e S12 iguais ao commit 3c5b942b menos a data de revisão, ou seja, a versão formatada divergia da gerada; O17 e S12 foram regerados às 01:18 (67c91bf0). O `docs:check` do K-460 já tinha falhado às 00:39.
Custo (`estimado`): de 23:26 a 01:18 = 1 h 52 min com o K-460 fora da develop, 3 pedidos de fila (fila1418, fila1448 e a regeração) e uma passada de lote a mais.
Causa: os arquivos `O17.md` e `S12.md` são saída de `docs:gerar` (fonte única), e o prettier os reescreveu; o que o `prettier --check` aceita e o que o `docs:check` aceita ficaram incompatíveis. O pedido ao assistente dizia "corrigir o prettier" sem separar arquivo escrito à mão de arquivo gerado. Ação (projeto): o brief ou o pedido de fila de formatação lista arquivo gerado à parte ("regerar com `docs:gerar`, nunca `prettier --write`"); se o `format:check` reprova arquivo gerado, o cartão vira ajuste do gerador (ou entrada no `.prettierignore`), não formatação manual. Dono: Jarvis (pedido à fila) e tech-lead (gerador e ignore). Medida: commits de formatação em arquivo gerado que depois divergem do `docs:gerar`, hoje 1, meta 0.
Sugestão ao Forge (fábrica): sem proposta fechada; o `forge-check` poderia listar arquivos gerados (cabeçalho "gerado por") no `prettier --check` do lote. Ideia sem eval, não vira cartão.

### (6) Forge 0.47.14 parou a geração de briefs
Fatos (`medido`): às 00:02 (22/11) o Forge 0.47.14 saiu e o `forge-check` 0.47.13 recusou gerar brief (atrás do repositório); agentes em curso seguiram e as novas delegações pararam até o dono atualizar o plugin. Os briefs selados às 00:10 e 00:13 já estavam prontos antes; o brief desta etapa (01:49) saiu com o plugin 0.47.14 ativo, então a atualização ocorreu entre 00:13 e 01:49 (`estimado`: nenhuma linha registra a hora). Tempo de geração parada: `não medido`.
Causa: a versão do plugin é atualizada pelo dono, e o `forge-check` do repositório (0.47.13) recusa o brief assim que o plugin sobe, sem aviso antes. Ação (projeto): quando o `forge-check` recusa por versão, o Jarvis registra a hora da recusa e a da atualização no Histórico, para medir a espera do dono (`forge-check esperas`); e antes de lotes longos de madrugada confere `forge-upgrade --check` (ou equivalente) para o dono atualizar antes de sair. Dono: Jarvis. Medida: horas com geração de brief parada por versão, hoje `não medido`, meta registrada na próxima ocorrência.
Sugestão ao Forge (fábrica, tech-lead): o plugin novo deixa um aviso no início da sessão ("há versão nova: atualize antes de delegar") em vez de recusar o brief só quando o `forge-check` roda; ou o `forge-check` aceita brief de versão 1 atrás. Eval: sessão com plugin à frente do `forge-check`.

## 3. `ERRO-JARVIS` e erro de brief por episódio
| # | Hora | Caso | Tag | Classe provável |
|---|---|---|---|---|
| 1 | 00:16 | K-338 aberto como destravado sem conferir o front | sim | premissa não conferida (item 2) |
| 2 | 00:40 | L5 afirmou O22 e O26 entregues; B8 só na branch (K-545) | não (do arquiteto, aprovado no review) | premissa não conferida (item 2) |
| 3 | 21:51, 21:55, 22:45 | brief ao arquiteto com PQ de comando (3 vezes) | não | capacidade do agente não conferida (item 4) |
| 4 | 23:26 | K-460 formatado sem separar o gerado | não | pedido ao assistente sem a distinção (item 5) |

Taxa: 4 classes de episódio em 69 briefs; só com a tag, 1 em 69 (1,4 por 100, `medido`); por episódio contado de forma ampla, 6 em 69 (8,7 por 100, `estimado`). Contagem por `forge-check conferencia classes`: não rodada; contagem manual das linhas. O brief desta etapa lista erro recorrente em 30 dias: base 3, escopo 3, decisão 3 (`medido`, cabeçalho do brief); o item (2) é de classe base/escopo.

## 4. O que funcionou (`medido`)
- Lote por vez e janela quieta: depois dela o K-508 e o K-535 entraram verdes (23:01, 01:04) com carga 0,32 a 5,37; o K-535 retira o risco na raiz.
- Prova antes de decidir: E1.169 mediu o K-508 antes de culpar o cartão; K-133 fechou "não reproduz" com medida em janela quieta (9 cargas, CLS 0,030 a 0,031 contra 0,073 a 0,100; 00:29), depois de a primeira medida sob carga (5,7 a 10,9) ter ficado inconclusiva.
- Portões em paralelo no mesmo head (review, QA e segurança do K-534 em 23:02 e nas três revalidações): cada volta devolveu o achado em 2 a 3 minutos de diferença entre os portões.
- Teto de 3 voltas respeitado: o A4 do K-534 virou K-541 em vez de quarta volta (23:44).
- K-545: o arquiteto achou o problema de contrato no mesmo dia do merge da develop e deu decisão escrita (01:23) antes de alguém abrir PR; o K-548 nasceu da melhoria vista, e o arquiteto mediu que a homologação (0.5.0) não quebra (01:40).

## 5. O que atrapalhou (fatos)
- 6 quedas de integração por carga em 255 min, 3 por outras causas, e uma janela quieta serializando o time (item 1).
- 3 afirmações "entregue" desmentidas pela develop (K-338, O22, O26; item 2).
- K-534 em 3 voltas por frase maior que o código, ainda fora da develop após 2 h 44 min (item 3).
- 3 briefs ao arquiteto com comando (item 4); 1 formatação de arquivo gerado, 1 h 52 min (item 5); geração de brief parada por versão (item 6).
- `KANBAN.md` e `historico.md` sem movimento desde 20/11: nenhuma métrica de coluna sai (`medido`).

## 6. Ações (no máximo 3 com dono e prazo; uma proposta aberta, nenhuma criada aqui)
1. **Conferir o estado real na develop antes do brief e do review de texto que afirma "entregue" ou "nenhum" (itens 2 e 3; projeto, com sugestão de fábrica)**: dono Jarvis (brief) e tech-lead (review); prazo: próximo brief de código ou de documento; medida: afirmações desmentidas pela develop depois do selo, hoje 3 (K-338, O22, O26), mais pareceres que reprovam texto por afirmação maior que o código, hoje 3, meta 0 em 2 janelas. Reaproveita a ação da retro anterior que ainda não foi aplicada (a classe repete).
2. **Comando só para quem tem shell, e arquivo gerado só por `docs:gerar` (itens 4 e 5; projeto)**: dono Jarvis; prazo: próximo brief ao arquiteto, ao UX ou à fila de formatação; medida: PQ de comando para agente sem shell, hoje 3, e formatação manual de arquivo gerado, hoje 1, meta 0.
3. **Carga e versão (itens 1 e 6; projeto)**: dono Jarvis; prazo: próximo lote; medida: quedas de integração por carga por 100 min, hoje 2,4, meta 0 depois do K-535; horas de geração parada por versão, `não medido`, registrar na próxima ocorrência. Sem proposta aberta aqui: o ciclo do `forge-placar` não foi rodado nesta etapa (`não medido`); a causa nova desta janela, se virar proposta, é a do item 2 (conferência da premissa na develop), com `Mudança: código:` no `forge-check brief`.

## 7. Sugestões ao Forge (só registradas; cartão por `contribuir-com-o-forge`, sem editar o Forge)
- `forge-check brief` avisa quando o `Entregar` cita K-id com commit na `Base-sha`, ou parecer aprovado em branch sem merge na base (itens 2; reforça as sugestões de 21/11).
- `forge-check brief` recusa PQ de comando para `software-architect` e `ux-designer` (item 4; já sugerida, agora com 3 casos novos).
- Aviso de plugin à frente do `forge-check` no início da sessão ou aceitação de uma versão atrás (item 6).
- Lista de arquivos gerados no `prettier --check` do lote (item 5; ideia sem eval).
- Já pendentes das retros anteriores e sem resposta: liberar o `gitdir` da worktree do agente no sandbox do back (a janela mostra o mesmo custo: o K-523 sem typecheck e eslint por EROFS, K-545 com merge em clone, `Commit pedido` à fila em cada item); `forge-check docs` com aviso de checkout atrás da base.

## 8. Pendências do dono e dados não medidos
- Do dono (do pedido 112, sem mudança na janela): K-274 (consulta T0 da H-1 a H-4), K-472 (job do `test:trava` na CI, quando o teto liberar vaga), perguntas novas de 23:05 e 01:13/01:39 (P-112-REST..., P-K530-1, P-K530-2, K-548 A a D), P-112-L5-1 e P-112-L5-2, K-527 (DBA e a migração 0047, Bloqueado às 21:59), K-331, K-125 e K-301 (apagar branches antigas e permissão do `test:pg`), K-529 e K-531 (acesso à API do Acelerato e liberação do webhook). A atualização do plugin 0.47.14 (item 6) também foi do dono.
- `não medido`: lead time, cycle time, vazão e idade do WIP por coluna (histórico sem movimento de 21/11 e 22/11); `forge-check metricas`, `voltas`, `relogios`, `escape resumo`, `transcricao custo` (tokens por lição = lacuna), DORA completo; clareza por tags (`PERGUNTA:`, `NAO-ENTENDI:`, `ESCOPO+/-`) porque o pedido não tem a seção "Registro de clareza" lida aqui; tempo de geração parada por versão; efeito do K-535 (3 lotes).
- Conferência do quadro: `KANBAN.md` em 2026-11-20; o Jarvis atualiza na próxima triagem (K-508, K-535, K-528, K-532, K-523, K-446/K-504, K-444, K-536, K-538, K-516/K-458/K-518, K-465 em Pronto ou na develop; K-534 e K-530 em portões; K-545 em andamento; K-338 e K-133 fechados sem merge, K-133 com a prova "não reproduz" da linha de 00:29: passos, carga e CLS, que o cartão deve copiar).
