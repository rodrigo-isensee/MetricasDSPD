---
contrato: 0
---
# Retro parcial dos pedidos 110 a 112, noite de 20 para 21/11 (E3.5, agile-coach)

Janela: `## Histórico` dos pedidos 111 (de 2026-11-20 13:15, abertura) e 112 (de 21:36, abertura) até 2026-11-21 01:22 (disparo da E3.5), mais `docs/retros/110-parcial-20-11-madrugada.md`. Não fecha o pedido; nenhuma proposta aberta aqui; não abre cartão nem muda o quadro (o Jarvis faz). Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado. Amostra abaixo de 20: valores individuais, sem percentil. Melhoria de fábrica só como sugestão: o projeto não edita o Forge (`contribuir-com-o-forge`).

## 1. Fluxo da janela
- Chegaram à homolog (`medido`, linha com "homolog" ou "NO AR"): K-436 e F2 (13:59, pipeline 192489); back B1, K-447, K-449 e K-439 (16:44, pipeline 192504); F9c (15:52, pipeline 192494); filtros da Sustentação, pacotes 0.4.0 e CA-20 (18:39, pipeline 192513); L1 a L3 do back (23:19, pipeline 192525); K-440 e F8 do front (22:02, pedido 112). Total: 6 publicações, 10 itens ou lotes. K-463 e os gráficos: aprovados nos 3 portões às 19:17 e 19:18; a publicação do K-463 não consta no Histórico (`não medido`) e os gráficos não entraram (cobertura, depois orçamento F8, depois Q-19 ao dono).
- Na develop sem homolog: K-459 (mesclado 00:46, !70). Aprovados sem merge às 01:22: K-120, K-475, K-476, K-462, K-471, K-174 (lotes 1 e 2), L4, L7, O14.
- Pareceres: 112 teve 11 aprovações de review ou QA contra 3 reprovações (K-462 QA, K-476 QA, plano K-174 review), `medido`.

| Item | Início | Fim | Tempo | Voltas | Observação |
|---|---|---|---|---|---|
| K-445 | 13:18 | no remoto 13:23, aprovado após a F5 | início `medido` | 1 | QA reprovado só pelo teste velho F2-A1 (13:25) |
| L1 a L3 | 16:10 (L3) | mesclado 23:12 | 7 h 2 min (`medido`) | 3 voltas de review/QA (16:34, 16:53) e 4 quedas no `pronto` (17:21, 17:41, 18:34, 23:12 antes do verde) | o conteúdo estava aprovado às 17:03; o resto foi porta de CI e conflito |
| Gráficos (E4) | 15:52 (pedido do dono) | não mesclado | 9 h+ aberto | 3 reprovações (16:18, 17:03, 17:18), 2 quedas no `pronto` (21:38, 23:37) | parado na Q-19 (orçamento) |
| O14 | 17:47 | aprovado 18:45 por Origem; lote 00:12 | 58 min até aprovar | 1 (18:04) | a primeira versão contrariava decisão do dono |
| L4 | 18:48 | aprovado 19:27; merge segurado a 00:00 | 39 min até aprovar | 1 (19:07) | depois 3 conflitos pelo squash e troca da data de critério |
| K-463 | 18:43 | aprovado 19:17 | 34 min | 1 (UX A1 bloqueante, 18:58) | |
| K-459 | 22:08 | mesclado 00:46 | 2 h 38 min | 0 | aprovado em review e QA direto |
| K-462 | 23:14 | aprovado 23:31 | 17 min | 1 (QA A1, 23:23) | só o FL3 tinha asserção |
| K-471 | 21:41 | aprovado 23:48 | 2 h 7 min | 1 (pg 396 de 397, 23:41) | guarda K-236 |
| K-174 (plano e lotes 1 e 2) | 21:53 | lote 2 aprovado 22:42 | 49 min | 2 no plano (22:02, 22:09), 0 nos lotes | lote 2 entrou pelo critério de ganho (-81%) |
| K-120 | 21:45 | aprovado 21:51 | 6 min | 0 | |
| K-475 | 22:50 | aprovado 22:55 | 5 min | 0 | |
| K-476 | 22:54 | aprovado 00:47 | 1 h 53 min | 0 (QA reprovou pela falha herdada, sem volta) | esperou o K-459 |

Leitura (`medido`, 13 itens, amostra < 20, sem percentil): entrega curta de pequeno cartão (K-120, K-475, K-462) em 5 a 17 min; os lotes grandes do 111 gastaram mais tempo em porta de CI, conflito e espera de ordem do que em correção de código. Tempo parado: e2e do QA ocupou a fila do assistente das 00:50 às 01:09 (19 min, `medido`, linha 01:11).

## 2. Lições, com evidência, custo e proposta

### L-1 ERRO-JARVIS: brief com premissa errada (4 casos, `medido`)
- O que aconteceu: O14 aberto sem conferir a decisão do dono de 19/11 20:45 (campo 49 Origem da demanda), 18:04; K-467 com o arquivo errado (`visaoGeral.ts:61`; o texto nasce em `origem.ts:152`), 21:39; K-459 mandando corrigir a tela contra a regra F9a (44 px com toque, 24 px sem), 22:27; K-274 com a 0045 dada como fora da develop (já estava, !95), 22:01. Somam-se os 3 casos da retro anterior (K-088, F8 130 KB, CA-52): 7 em 2 janelas, no mesmo tema (`ERRO-JARVIS` recorrente `implementacao`, 3 em 30 dias).
- Custo: E4.13 inteira descartada (18:04: "a feature/111-o14-lista não entra", 1 etapa de dev + review + QA disparados em paralelo, 18:00 a 18:06, `medido`); K-467 fechado sem código; K-459 virou só teste (a tela estava certa); K-274 virou discovery. Tokens: `não medido` (`forge-check transcricao custo` não rodado nesta janela).
- Proposta (projeto): antes de selar brief que muda tela, contrato ou migração, o Jarvis cita a linha da decisão do dono, regra ou arquivo lido (`rg` pelo identificador, não por memória do quadro). Medida: `ERRO-JARVIS:` por 100 briefs de código na próxima janela, hoje 4 em 112 briefs de 111/112 (`estimado`, contagem de "brief selado" desde 13:14), meta 0.
- Proposta (Forge, sugestão ao tech-lead): o gerador de brief pede, por item que cita arquivo e linha, o `git show` do arquivo na base (`forge-check brief` avisa quando o trecho citado não existe na `Base-sha`). Eval: brief com caminho e linha que a base não tem.

### L-2 Parecer gravado no repositório errado (3 casos, `medido`)
- 18:58 (UX K-463), 19:05 (QA K-463) e 22:33 (review K-459): parecer na worktree do Jarvis em vez da worktree da branch; o assistente moveu (fila1052, fila1054, fila1092).
- Custo: 3 pedidos de fila (de ~1127) e 1 a 3 commits a mais; a espera do parecer ao lado da branch (`estimado`: 1 a 4 min cada).
- Proposta (projeto): o brief de revisor e de QA leva `Gravar em: <caminho absoluto da worktree>/docs/...` como linha própria, e o PQ-1 confere `test -e` nesse caminho. Medida: pareceres movidos, hoje 3 em 3 pareceres de front da janela, meta 0.
- Proposta (Forge): gerador de brief de parecer inclui o caminho absoluto da worktree no `Entregar`.

### L-3 Sandbox que não grava o índice da worktree (`medido`, 21:45 e 23:17, já em 20/11 madrugada)
- E1.3 "feita sem commit (o sandbox barra o índice da worktree)"; E4.30 resolveu 11 e 2 conflitos "sem git add". Todo item termina "commit pela filaNNNN": 1127 pedidos de fila na noite (último número, `estimado` como contagem de pedidos).
- Custo: cada item espera 1 volta do assistente para commitar (a janela de 20/11 madrugada já media 22 pedidos em 1 h 43 min); conflito de merge sem `git add` fica na árvore e o review confere "cada arquivo igual a um dos lados" (E1.36, 23:29, funcionou).
- Proposta (projeto): continuar o commit pela fila, mas agrupar commit, pareceres e lote num pedido só quando o item não tem delta de review pendente. Medida: pedidos de fila por item aprovado, hoje `não medido`; registrar a partir da próxima janela.
- Proposta (Forge): liberar a gravação do `.git` da worktree do agente (`GIT_INDEX_FILE` em `$TMPDIR` com `git commit-tree`, ou permitir o `gitdir` da worktree no sandbox). Decisão de segurança do tech-lead e do dono, não do projeto.

### L-4 Squash quebra branches empilhadas (L4 a L7, O14; `medido`)
- 13:59 e 14:00 (K-440, F9c, K-448 em conflito com a develop do front), 18:23 (O14, 11 conflitos), 23:13 (O14, 2 conflitos de teste), 23:19 (L4 com 3 conflitos pelo squash do L1 a L3); L5 a L7 esperam o mesmo (23:20).
- Custo: 5 etapas de resolução de conflito (E2.13, E2.16, E4.20, E4.30, E1.35) mais 1 delta de review cada (4 deltas, `medido`): 40 min a 1 h por cadeia, `estimado` pelos pares de hora. A decisão técnica de 13:59 ("cada branch traz a develop por merge") funcionou, mas custa um delta por branch.
- Proposta (projeto): não empilhar branch sobre branch ainda não mesclada; sair da develop e mesclar em ordem de merge curto (a decisão do 16:47: "o L4 em diante sai de branch nova a partir da develop" é a regra boa). Quando o empilhamento for inevitável, abrir o L(n+1) só depois do merge do L(n). Medida: conflitos de squash por pedido, hoje 5 na janela.
- Proposta (Forge): política de integração do `entrega` para pedidos com lotes sequenciais: merge commit na develop para lotes encadeados, ou rebase do lote seguinte automático pelo tech-lead. Decisão do tech-lead (afeta `R-MAIN`/squash do CLAUDE.md local, que é do dono).

### L-5 e2e de agente disputa a fila do assistente (`medido`, 01:11)
- QA E1.40 rodou os e2e do L3 na worktree `l3-e2e` das 00:50 às 01:09; os lotes do assistente (O14, K-471, K-174, F5, K-463, K-476) esperaram 19 min. Antes: 22:50 "duas rodadas de playwright na mesma worktree se atropelam"; 17:41 "porta 4173 ocupada pelo outro lote"; 19:06 e 23:21 e2e estourando 30 s em carga alta (COMP-01, espera-invisivel).
- Custo: 19 min de fila parada (`medido`) e pelo menos 4 reexecuções por carga ou porta (`medido`, 17:41, 18:34, 19:06, 22:50); o L3 e2e acabou fora da fila do assistente e o QA provou.
- Proposta (projeto): regra da noite já registrada pelo Jarvis às 01:11: disparar e2e de agente só com a cadeia do assistente parada; o brief de QA com e2e leva `Janela: cadeia parada` ou `Playwright com porta própria (E2E_PORTA)`. Medida: minutos de lote do assistente esperando e2e de agente, hoje 19 min, meta 0.
- Proposta (Forge, ligada a K-472 do 112): lock único de e2e por máquina (arquivo de trava) que o `playwright` do `pronto` e do agente usam; o K-120 (REUSAR) já ataca parte. Fica no cartão K-472.

### L-6 Orçamento de tamanho soma biblioteca e código próprio (`medido`, 23:37 a 23:51)
- O `pronto` caiu em F8 gráficos 135,77 KB contra 135 KB (ADR 0003); E4.32 refatorou o código próprio e ganhou 0,04 KB porque o teto soma recharts e d3 (cerca de 127 KB) e o código próprio (8,4 KB). E4.33: emenda proposta (F8a biblioteca 130 KB, F8b código próprio 10 KB), mas afrouxa a P-110-32 = B e vira Q-19 ao dono; os gráficos esperam a resposta.
- Custo: 3 quedas no `pronto` em 2 lotes (21:38, 23:37) e 2 etapas de dev sem resultado (E4.28, E4.32); gráficos abertos desde 15:52 sem merge (>9 h).
- Proposta (projeto): o orçamento de tamanho passa a medir biblioteca e código próprio em linhas separadas desde o ADR; sem afrouxar o total (a emenda do arquiteto, sujeita à Q-19). Medida: lotes que caem no orçamento de tamanho por causa da biblioteca, hoje 1.
- Proposta (Forge): o `rapido` e a skill `performance` reportam o orçamento por origem (biblioteca x próprio). Sugestão ao tech-lead.

### L-7 Data de versão de critério vira na meia-noite (`medido`, 00:00 a 00:02)
- A versão `criterio-2026-11-20-t12-...` estava no L4 aprovado (A2 do review, 19:07 e 19:22); o merge passou da meia-noite e E1.37 trocou para `2026-11-21` (00:02); L5, L6 e L7 repetem a regra "no dia do merge" (00:00). O L4 tinha esperado 4 h 33 min depois da aprovação (19:27 a 00:00) por conflito e fila.
- Custo: 1 etapa de dev e 1 commit (E1.37), mais a guarda anotada pelo review (E1.36) em cada lote seguinte; risco: versão com a data errada marcando o gráfico no dia errado (T2.6).
- Proposta (projeto): trocar a data da versão de critério por parte do merge, não do autor: o `tech-lead` confere `date +%F` na hora do merge e cita no OK; ou o teste `criterios` aceita a data só se `<= hoje` e documenta que a data é da publicação. Medida: trocas de data de versão depois da aprovação, hoje 1 (e 3 por vir: L5 a L7).
- Proposta (Forge): sem proposta; é regra do projeto (T2.6).

### L-8 Testes antigos que ficaram para trás de decisões (`medido`, 5 casos)
- K-445: F2-A1 velho por causa da confirmação do Mostrar todas na F5 (13:25 e 13:30). K-459: b12-fluxo (9) e LV-10 atrás da P-110-41 (22:27; 12 e2e vermelhos herdados da develop do front, 13:59). Alvos de toque: 2 e2e caíam na develop desde antes do K-459 (21:38, 22:50, 22:57), por causa da F9a. E1.38 (00:12): EST-02 e SIS-CONS-03 atrás da Q-5 (L1 a L3). ET-06 (16:53) atrás da Q-5.
- Custo: 12 e2e vermelhos herdados durante 13:59 a 00:46 (10 h 47 min, `medido`) atrapalharam 7 lotes do front (as linhas dizem "já vermelhos na develop"), com cada lote relançado após conferência manual do assistente (fila993, fila1070, fila1058); K-459 e E1.38 ocuparam 2 etapas de dev e 2 reviews.
- Proposta (projeto): decisão do dono que muda comportamento de tela (P-110-41, F9a, Q-5) abre, no mesmo dia, um item "e2e atrás da decisão" com `rg` do ID do teste que cita a regra antiga; o QA da etapa que implementa a decisão roda o e2e dos arquivos afetados no mesmo parecer. Medida: e2e vermelho herdado na develop no momento do merge, hoje 12, meta 0.
- Proposta (Forge): `forge-check provas` ou a skill `qa-e2e` cobra "teste que cita a decisão alterada" quando o brief de implementação cita `DECISÃO DO DONO`. Sugestão ao tech-lead.

## 3. O que funcionou
- QA com mutante e com sonda pegou problema que o review não via: K-462 (mutante de maiúscula sobrevive, 23:23), plano do K-174 (A4 bloqueante com sonda, 22:09), L4 (menor ordem de compromisso, 19:07), gráficos (CA-19, rótulo "Sem sistema informado").
- Decisão por critério antes de implementar: o lote 2 do K-174 só entrou com ≥ 30% de queda na M0c (QA mediu -81%, 22:42); K-467 e K-229 fechados sem código quando a premissa caiu, com a decisão técnica no Histórico.
- Agente que acha o brief errado segue a fonte e registra (K-467, K-274, K-459): custo de 1 linha em vez de código errado.
- Plano em paralelo no 112: 6 itens independentes (K-120, K-475, K-476, K-462, K-471, K-174) com 0 conflito entre eles.

## 4. O que atrapalhou (fatos)
- 4 briefs com premissa errada em 112 selados (L-1); 3 pareceres no repositório errado (L-2); 7 h 2 min do L1 a L3 entre aprovação e merge (L-4, L-5, L-8).
- Fila única do assistente: tudo que faz commit, merge, pg, publicação e git no sandbox passa por ela (L-3); e2e de agente para a cadeia (L-5).
- Tempo parado de aprovado: L4 4 h 33 min (19:27 a 00:00), gráficos sem merge desde 19:18 (aprovados) sobre cobertura, orçamento e Q-19.

## 5. Ações (no máximo 3, com dono e prazo)
1. **Premissa conferida na fonte antes do selo (projeto, L-1)**: dono Jarvis; prazo: próximos briefs de código; medida: `ERRO-JARVIS:` por 100 briefs, meta 0; também vale como o item 1 da retro de 19 a 20/11 (ainda não aplicado de forma medida).
2. **Caminho absoluto de gravação no brief de parecer (projeto, L-2)**: dono Jarvis; prazo: próximo brief de revisor; medida: pareceres movidos, meta 0.
3. **e2e de agente só com a cadeia parada e e2e atrás da decisão no mesmo dia (projeto, L-5 e L-8)**: dono Jarvis (ordem) e qa-engineer (parecer); prazo: próximo lote do front; medida: minutos de espera do assistente por e2e de agente (meta 0) e e2e vermelho herdado na develop (meta 0).

## 6. Sugestões ao Forge (só registradas; cartão por `contribuir-com-o-forge`, sem editar)
- Aviso de `forge-check brief` quando arquivo e linha citados não existem na `Base-sha` (L-1).
- Caminho absoluto da worktree no `Entregar` do brief de parecer (L-2).
- Commit pelo agente em worktree no sandbox (índice) (L-3), decisão do tech-lead e do dono.
- Política de lotes encadeados contra o squash (L-4).
- Orçamento por origem (biblioteca x código próprio) (L-6).
- `forge-check provas` para teste que cita decisão alterada (L-8).

## 7. Pendências do dono e dados não medidos
- Do dono: Q-19 (emenda do ADR 0003, F8a 130 KB e F8b 10 KB); diff do `.gitlab-ci.yml` do K-472 (CI do GitLab é do DevOps da Unifique); validar na homologação os 6 publicados da janela.
- `não medido`: `forge-check metricas`, `voltas`, `escape resumo`, `transcricao custo` (custo = lacuna), DORA completo, clareza (tags), publicação do K-463 e tokens por lição. Taxa de falha em produção: 0 (nada na `main`, `estimado`). `ERRO-JARVIS:` por `forge-check conferencia classes`: não rodado; contagem manual das linhas = 4 na janela (18:04, 21:39, 22:01, 22:27), `medido` por linha.
