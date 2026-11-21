---
contrato: 0
---
# Retro parcial dos pedidos 111 e 112, manhã de 21/11 (E2.39, agile-coach)

Janela: `## Histórico` dos pedidos 111 e 112 de 2026-11-21 03:45 até 06:16 (selo do brief da E2.39), depois de `docs/retros/111-parcial-21-11-madrugada.md`. Não fecha o pedido; nenhuma proposta aberta aqui; não abre cartão nem muda o quadro (o Jarvis faz). Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado. Amostra abaixo de 20: valores individuais, sem percentil. Melhoria de fábrica só como sugestão: o projeto não edita o Forge (`contribuir-com-o-forge`).

## 1. Fluxo da janela
Base: só o que o `KANBAN.md` e os históricos dão. O `KANBAN.md` está atualizado até 2026-11-20 e `docs/kanban/historico.md` não tem movimento de 21/11 (0 linhas de `2026-11-21T`, `medido` por `grep`): lead time, cycle time, vazão por coluna, idade do WIP e tempo bloqueado da manhã são `não medido`, e nada vira zero. Os números abaixo vêm das linhas dos pedidos.

- Briefs selados na janela (`medido`, contagem de "brief selado"): 66 em 2 h 31 min (30 no 111, 36 no 112).
- `ERRO-JARVIS:` com tag na janela (`medido`): 7 (111: 04:12, 04:13, 04:20, 04:27; 112: 03:59, 04:23, 05:59), mais 1 caso do mesmo episódio sem tag (05:48). Dos 66 briefs, 7 com tag = 10,6 por 100 (`estimado`: o brief nem sempre é o selado da mesma etapa; a janela anterior deu 4 em 112 briefs, 3,6 por 100). O número sobe, não desce, apesar da proposta 1 da retro anterior.
- Reprovações de parecer (`medido`): 4 (K-479 review 03:59, K-468 review 04:20, K-466 QA 04:47, front 0.5.0 UX 05:25). Linhas com aprovação: 38 (111: 17; 112: 21; contam delta e linha com vários pareceres, `estimado`).
- Na develop na janela (`medido`): K-445 (04:38, !76), K-478 (04:23, !112), K-470 (04:53, !113), K-479 no front (05:27, !78), K-477 e K-481 (06:04, !79), L6 (05:33, !114). No ar na homolog: K-463 e K-476 (03:45), L5, K-174 l2 e L3 e2e (03:31, antes da janela), O14 e pacotes 0.5.0 (04:08), K-445 (04:44), L6, K-478 e K-470 (05:39). Aprovados nos três portões sem merge às 06:16: K-466, K-484, K-482, K-468, L7, K-488, front 0.5.0 (K-469).

| Item | Início | Fim | Tempo | Voltas | Observação |
|---|---|---|---|---|---|
| K-479 (back, descartado) | 03:50 | review reprovado 03:59 | 9 min | 1 | repositório errado; refeito no front |
| K-479 (front) | 04:00 | MR !78 05:27 | 1 h 27 min | 1 (segurança A1, review A3 e A5, 04:09) | volta única, 3 portões |
| K-468 | 04:08 | aprovado 04:30 | 22 min | 2 (E4.35 parou 04:13; review 04:20) | escopo, prettier e brief resumido |
| K-469 / front 0.5.0 | 04:27 | aprovado 06:07 | 1 h 40 min | 1 (UX 05:25) | 0.5.0 trazia L3 e O14 |
| K-466 | 03:45 | aprovado 05:23 | 1 h 38 min | 1 (QA 04:47) | M8 vivo, volta única |
| K-477 e K-481 | 04:23 | MR !79 06:04 | 1 h 41 min | 0 | passou direto nos três portões |
| K-482 | 04:00 | lote 06:00; develop ainda não mesclada às 06:16 | 2 h 16 min+ aberto | 1 (lote 05:48 recusado) | conserta a develop vermelha do L6 |
| K-484 | 05:28 | aprovado 05:35 | 7 min | 0 | |
| K-488 | 05:42 | aprovado 05:58 | 16 min | 1 (recomendados de texto, volta E4.53) | |

Leitura (`medido`, 9 itens, amostra < 20, sem percentil): item pequeno e bem delimitado (K-484, K-488, K-477) fecha em 7 a 16 min nos portões; os que gastaram mais de 1 h tiveram brief com premissa errada ou espera de ordem (K-479, K-469, K-482). O gargalo ficou na fila do assistente (commit, pg, lote): quase todo item termina em "commit pela filaNNNN" (da fila1154 à fila1205 em 2 h 31 min, 52 pedidos, `estimado` pela diferença de numeração).

## 2. Lições, com evidência, ação e dono

### L-1 K-479 feito no repositório errado (`medido`, 03:51 a 04:03)
- O que aconteceu: o brief E1.20 não nomeou o repositório do incidente (a F5 caiu no front); o devops-engineer fez no back, onde as dependências são `workspace:*` e a checagem não pega o caso.
- Evidência: 03:59 "E1.21 review do K-479 reprovado: A1 bloqueante ... ERRO-JARVIS: o brief E1.20 não nomeou o repositório do incidente"; QA (03:58) e segurança (03:59) já tinham aprovado a entrega errada.
- Custo: 3 portões no repositório errado (E1.21 a E1.23, mais o brief E1.20) e a branch do back descartada; refeito em E1.24 (04:03). Tokens `não medido`.
- Ação (projeto): item do brief que corrige falha de ferramenta ou de ambiente cita `Repositório:` e o link do incidente (linha do histórico que o abriu). Dono: Jarvis; medida: briefs de incidente sem repositório nomeado, hoje 1, meta 0.
- Sugestão ao Forge (tech-lead): `forge-check brief` avisa quando o pedido toca dois repositórios (back e front) e o `Entregar` não nomeia um. Eval: brief de pedido de dois repositórios sem a linha.

### L-2 Escopo de arquivos e caminhos que não batem (K-468, K-477; `medido`)
- O que aconteceu: o escopo do E4.34 foi declarado em pastas que não batem com os 3 arquivos do `Entregar` e a conferência recusou (04:12); no K-477 o brief apontou `web/src/components/MarcadorOculto.tsx` (o arquivo está em `components/ui/`) e não citou o teste do K-446 que afirmava as classes (04:23); o agente ajustou `preferencias.test.tsx`. Mesmo tema do review K-468 A1 (04:20): o brief resumiu o A6 em vez de copiar o achado.
- Evidência: 111 linhas 04:12 e 04:20; 112 linha 04:23. A recorrência de `escopo` em 3 e `implementacao` em 3 está no próprio brief desta etapa (erro recorrente 30 dias).
- Custo: 1 etapa de conferência sem código (E4.35), 1 volta do review (E4.40) e 1 delta (E4.41), cerca de 22 min de K-468 (`medido`, 04:08 a 04:30) para um commit de 1 linha de título.
- Ação (projeto): antes de selar, o Jarvis roda `test -e` em cada caminho do `Entregar` e `rg -l` pelo identificador que o item muda, e cola o texto do achado de parecer em vez de resumir. Dono: Jarvis; medida: erros de caminho ou escopo por 100 briefs, hoje 3 em 66 (`estimado`), meta 0.
- Sugestão ao Forge (tech-lead): o gerador de brief confere caminho e escopo contra a `Base-sha` (a mesma sugestão da retro anterior, L-1; agora com 3 casos novos).

### L-3 Liberação de prettier aplicada ao server (K-468; `medido`, 04:13)
- O que aconteceu: a liberação de prettier da fila1161 valia para teste dentro do `format:check`; o server não entra nele, e `qa-f6-painel.test.ts` saiu reformatado inteiro (+316 -120) no commit f28495f0.
- Evidência: 04:13 "ERRO-JARVIS: a liberação de prettier na fila1161 valia para teste dentro do format:check; o server não entra nele".
- Custo: E4.35 parou; E4.36 restaurou o arquivo (+1 -1) com o commit pela fila1166; cerca de 3 min de agente e 1 pedido de fila a mais (`estimado`).
- Ação (projeto): o pedido de prettier ao assistente lista os arquivos e a faixa do `format:check` (pacotes que entram); fora dela, "sem prettier". Dono: Jarvis; medida: diffs de reformatação fora do escopo no review, hoje 1, meta 0.

### L-4 A 0.5.0 levava L3 e O14 e o brief do K-469 não avisou (`medido`, 04:27)
- O que aconteceu: o front trocou para a 0.5.0 só para ler o E4 com uma casa decimal; o pacote também traz `referenciaP85`, `segmentoPor` e `porOrigem`, e `tsc` e cobertura ficaram vermelhos.
- Evidência: 04:27 "ERRO-JARVIS: o brief não avisou que a 0.5.0 carrega o L3 e o O14"; depois 05:25 (UX reprova: E1 do front sem o L3) e 05:26 a 05:27 (volta E4.48 com os achados de UX, review e QA).
- Custo: o K-469 passou de 1 mudança de E4 a 3 frentes (E4.37, E4.42, E4.48) e 1 h 40 min até aprovar (`medido`); as deltas de UX, review e QA rodaram 2 vezes (04:44 a 06:07).
- Ação (projeto): bump de pacote no brief do front leva a lista do que a versão traz (`git log` ou `CHANGELOG` entre as versões) e o corte por arquivo decidido antes do selo; a versão sobe uma vez só (já anotado no K-485). Dono: Jarvis; medida: briefs de bump que descobrem mudança de contrato depois do `tsc`, hoje 1, meta 0.
- Sugestão ao Forge: sem proposta (é gestão de versão do projeto, do tech-lead).

### L-5 `forge-check docs` com rc 1 falso, rodado no checkout do Jarvis (`medido`, 04:53 e 04:58)
- O que aconteceu: os relatórios dos agentes traziam "forge-check docs dá rc=1 por pareceres antigos no back e no front", virou o cartão K-487; a medida na `develop` do back (d4339d38) deu rc 0: o erro vinha do checkout do Jarvis, na branch `docs/jarvis-2026-10-23`, atrás da `develop`.
- Evidência: 04:53 "Recorrente nos relatórios: forge-check docs dá rc=1 ..."; 04:58 "na develop do back (d4339d38) o forge-check docs dá rc 0; os erros ... vinham do checkout do Jarvis".
- Custo: o K-487 (E2.37 e E2.38, 05:07 a 05:09) fechou o que sobrou no front (frontmatter do parecer 110-e2e-develop-vermelho); a hipótese errada gastou 1 cartão e 2 etapas até o diagnóstico, e a leitura falsa de "red" atrasou os relatórios por cerca de 1 h (`estimado`, 04:53 e antes).
- Ação (projeto): o PQ de `docs` roda na worktree do item (já decidido às 04:58) e o brief a que o PQ se aplica traz o caminho absoluto da worktree; o Jarvis só roda `forge-check docs` no checkout dele depois de `git merge --ff-only` da `develop`. Dono: Jarvis; medida: rc 1 em `forge-check docs` por checkout atrasado, hoje 2 casos (04:53, 04:58), meta 0.
- Sugestão ao Forge (tech-lead): `forge-check docs` avisa "checkout atrás da `base`" quando a branch atual está atrás da `develop` do `Base-sha` do brief; hoje o rc 1 parece achado do item. Eval: checkout atrás da base com pareceres que a base já corrigiu.

### L-6 Lote do L6 repetido só com o pronto do server; a develop ficou com o paridade do web vermelho (`medido`, 05:13 a 05:59)
- O que aconteceu: o lote do L6 caiu em 3 falhas de tempo sob carga (05:13); o Jarvis pediu repetir só o pronto do server (fila1181) e o L6 entrou na develop (05:33, !114). O teste de paridade do web (hash das extensões) ficou vermelho e foi pego no lote do K-482 (05:48), 15 min depois do merge; o delta do review (05:59) achou que quem mudou o hash foi o L6 (48e05968), não o K-482.
- Evidência: 05:13, 05:33 (L6 integrado: "pronto do server 3066 verdes na segunda rodada"), 05:48 ("pronto do web vermelho no nucleoMock.paridade"), 05:59 ("a develop 8de0e42b está com o teste de paridade do web vermelho desde o L6. ERRO-JARVIS: ... só o pronto do server do L6, e o do web não foi conferido de novo").
- Custo: a develop do back ficou vermelha por 26 min (05:33 a 05:59, `medido`); o K-482 virou lote prioritário e levou a E1.39 e a E1.40 a mais (05:49 a 06:00); L6, K-478 e K-470 foram à homolog às 05:39 com a develop vermelha no web (`medido`, 05:39), e o dono só valida depois: risco de homolog com teste vermelho.
- Ação (projeto): relançar um lote que caiu por tempo repete o `pronto` inteiro (server, web, pg, e2e), nunca uma parte; o `OK` do merge cita as 4 saídas. Dono: Jarvis (ordem) e tech-lead (merge); medida: merges em develop com teste vermelho (do web, do server ou do mock), hoje 1, meta 0; escape = detecção depois do merge (`forge-check escape registrar` pelo QA do K-482).
- Sugestão ao Forge (tech-lead): `rapido` ou `pronto` grava `provas/pronto-<sha>.json` com o resultado por suíte; o lote só mescla com as 4 suítes verdes do mesmo `sha`. Eval: lote com a suíte do web ausente.

### L-7 O sandbox não deixa os agentes gravarem o índice das worktrees do back; o assistente commita (`medido`, 03:51 a 04:22)
- O que aconteceu: 03:51 (E1.20), 04:00 (E1.19), 04:12 (K-468), 04:15 (K-468), 04:22 (K-468 volta), 04:34 (K-483, "sem shell"), 05:52 (E1.39): cada item termina "commit pedido ao assistente (filaNNNN)". Nas worktrees do front os agentes conseguem commitar (04:03, 04:23, 04:27, 04:39, 05:22), o que mostra que a restrição é do sandbox do back, não do processo.
- Evidência: as linhas citadas; o Jarvis registrou a melhoria vista às 03:51 ("liberar escrita em .git/worktrees da worktree designada, vai ao Forge como sugestão").
- Custo: 7 pedidos de fila só de commit em 2 h 31 min no back (`medido`, contagem das linhas "commit pedido" ou "commit pela fila"), mais as voltas de ida e volta (a cada volta de review o item espera um pedido de commit; em K-468, 3 delas, 04:12, 04:15, 04:22). Tempo médio por volta `não medido` (a fila não tem hora de pedido e de execução no histórico).
- Ação (projeto): registrar na linha do histórico a hora do pedido e a hora do commit da fila (diferença = custo do atravessamento), a partir da próxima janela; manter o agrupamento de commit, pareceres e lote num pedido quando não há delta pendente (proposta já feita na retro anterior, L-3). Dono: Jarvis; medida: minutos entre "commit pedido" e "commit feito" por item no back, hoje `não medido`.
- Sugestão ao Forge (tech-lead com o dono, decisão de segurança): liberar o `gitdir` da worktree do agente no sandbox do back (o do front já funciona) ou documentar a causa. Sem isso, cada item de back custa ao menos 1 pedido de fila. Já anotada na retro anterior, L-3; sem resposta até agora (`medido`, a E2.39 é a segunda janela com o problema).

### L-8 Carga da máquina com agentes rodando cobertura em paralelo derrubou o pronto do L6 por tempo (`medido`, 05:13)
- O que aconteceu: o lote do L6 deu pg e e2e verdes e o pronto do server com 3 falhas de tempo "sob carga (load 15 a 29, agentes com cobertura)"; repetido às 05:33 com a máquina livre (3066 verdes).
- Evidência: 05:13 e 05:33. O limite do quadro é "load acima de 8, nenhum agente novo até baixar" (recursos de 2026-11-06 15:08).
- Custo: 20 min entre a queda e a repetição (05:13 a 05:33, `medido`); o fato de a repetição ter sido só do server entra em L-6. Cerca de 5 agentes em paralelo com cobertura (E4.42, E4.46 a E4.47, E1.35 e outros, `estimado` pelas linhas 05:22 a 05:32).
- Ação (projeto): antes de disparar agente com cobertura ou suíte completa com lote do assistente na fila, o Jarvis lê `uptime`; load acima de 8, o agente espera, e o brief de QA e de dev com cobertura leva `4 workers` (como na linha 05:22: "cobertura 100% com 4 workers"). Dono: Jarvis; medida: lotes que caem no `pronto` por tempo sob carga, hoje 1 na janela (e 4 reexecuções por carga ou porta na janela anterior, retro de 20/11), meta 0.
- Sugestão ao Forge: sem proposta nova; a regra de recursos já existe no quadro do projeto. O que falta é o aviso automático (`forge-check recursos` com `uptime` antes de fila de lote): ideia ao tech-lead, sem eval ainda.

## 3. O que funcionou (`medido`)
- Voltas únicas com os três portões: K-479 (04:09 a 04:15, uma volta com segurança A1 e review A3 e A5), K-466 (04:47 a 05:23, uma volta com QA A1 e A2 e review A1), K-488 (05:48 a 05:58) e front 0.5.0 (05:27 a 06:07, uma volta com os achados de UX, review e QA). Nenhum item passou de 1 volta pelo mesmo portão.
- Deltas curtos: cada delta do QA ou do review aprovou em 1 a 4 min nas linhas (04:28, 04:30, 05:57, 05:58, 06:04).
- Decisões técnicas registradas sem perguntar ao dono: K-468 (restaurar a constante como `@deprecated`, em vez de 0.6.0, 04:20), K-469 (corte por arquivo, um bump só, 04:27), K-487 (diagnóstico da causa do docs, 04:58), K-482 (conserto da develop prioritário, 05:59), K-488 (aviso fica com o que o contrato garante, 05:42). O dono estava fora (decisão de 20/11 21:32), e nenhuma delas virou pendência; 0 perguntas novas ao dono na janela (`medido`: nenhuma linha `PENDENTE DO DONO` com data de 21/11).
- QA com mutante e sonda: K-466 (M8, 04:47), K-488 (mutante do aviso e do plural, 05:48 e 05:58), K-479 no front (3 mutantes, 04:14).
- Plano em paralelo: 111 e 112 andaram em 3 repositórios e worktrees sem conflito entre eles na janela (a única recusa foi de push, na janela anterior).

## 4. O que atrapalhou (fatos)
- 7 `ERRO-JARVIS:` com tag em 66 briefs (L-1 a L-4, L-6); 1 brief a mais do mesmo L6 sem tag.
- 1 develop do back vermelha por 26 min, com 1 publicação na homolog nesse intervalo (L-6).
- Hipótese de diagnóstico errada do `forge-check docs` por 1 h (L-5).
- Fila do assistente como gargalo de commit no back (L-7) e carga da máquina (L-8).
- O `KANBAN.md` e o `historico.md` ficaram sem movimento de 21/11 (0 linhas), o que impede `forge-check voltas`, `relogios` e `metricas` para a manhã (`não medido`).

## 5. Ações (no máximo 3, com dono e prazo)
1. **Premissa e caminho conferidos antes do selo (projeto, L-1 a L-4)**: dono Jarvis; prazo: próximos briefs de código; texto: `Repositório:` nomeado quando o pedido toca back e front; `test -e` e `rg -l` pelos caminhos do `Entregar`; achado de parecer colado, não resumido; lista do que o bump de pacote traz. Medida: `ERRO-JARVIS:` por 100 briefs, hoje 10,6 (7 em 66, `estimado`), meta 0. É a quarta janela que repete o item (retros de 19/11, 20/11, 21/11 madrugada e esta); revisar com o tech-lead se um aviso de `forge-check brief` pelo caminho, escopo e repositório (sugestões abaixo) vale um cartão no Forge. `não aplicado de forma medida` até agora (nenhum número da janela anterior para comparar com o novo contador).
2. **Relançar o lote repete o `pronto` inteiro (projeto, L-6)**: dono Jarvis (ordem) e tech-lead (merge); prazo: próximo lote que caia por tempo ou carga; medida: merges em develop com teste vermelho, hoje 1, meta 0.
3. **Hora do pedido e do commit da fila no histórico (projeto, L-7)**: dono Jarvis; prazo: próxima janela; medida: minutos de espera por commit no back, hoje `não medido`.

## 6. Sugestões ao Forge (só registradas; cartão por `contribuir-com-o-forge`, sem editar)
- `forge-check brief` avisa quando um pedido toca dois repositórios e o `Entregar` não nomeia um; confere caminho e escopo contra a `Base-sha` (L-1, L-2; já sugerido na retro anterior, L-1).
- `forge-check docs` avisa "checkout atrás da base" quando a branch atual está atrás da `develop` do `Base-sha` do brief (L-5).
- O lote só mescla com as quatro suítes verdes do mesmo `sha` (provas por suíte; L-6).
- Liberar o `gitdir` da worktree do agente no sandbox do back (decisão de segurança do tech-lead e do dono; L-7, segunda janela).
- Aviso de carga (`uptime`) antes de agente com cobertura ou lote (L-8; ideia, sem eval).

## 7. Pendências do dono e dados não medidos
- Do dono (do pedido 112, sem mudança na janela): K-274 (P-098-S1 e P-112-K274-1, mais as consultas H-1 a H-4), K-472 (CI do DevOps da Unifique), Q-19 (emenda do ADR 0003, do 111); validar na homologação os publicados da janela anterior e desta (K-463, K-476, O14, K-445, L5, L6, K-478 e K-470).
- `não medido`: lead time, cycle time, vazão e idade do WIP da manhã (histórico sem movimento de 21/11 e `KANBAN.md` de 20/11); `forge-check metricas`, `voltas`, `relogios`, `escape resumo`, `transcricao custo` (tokens por lição = lacuna), DORA completo e clareza por tags. Taxa de falha em produção: 0 (nada na `main`, `estimado`). Escape: 1 candidato, a develop vermelha do L6 pega no K-482 (L-6); registro por `forge-check escape registrar` fica com o QA do K-482, `não medido` aqui. `ERRO-JARVIS:` por `forge-check conferencia classes`: não rodado; contagem manual das linhas, 7 com tag na janela, `medido` por linha.
- Conferência do quadro: a coluna "Pronto" e as demais não foram atualizadas desde 20/11; o Jarvis atualiza o `KANBAN.md` na próxima triagem (K-466, K-479, K-477, K-481, K-478, K-470, K-445 e K-482 mudaram de estado na janela; 112 K-487 fechado às 05:09).
