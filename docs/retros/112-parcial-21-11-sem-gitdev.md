---
contrato: 0
---
# Retro parcial do pedido 112, bloco sem GitDev, 21/11 (E1.89, agile-coach)

Janela: `## Histórico` dos pedidos 111 e 112 de 2026-11-21 09:28 (GitDev fora) até 11:02 (selo do brief da E1.89), mais `docs/kanban/112-auditoria-entrada.md`, depois de `docs/retros/112-parcial-21-11-manha.md`. Não fecha o pedido; nenhuma proposta aberta aqui; não abre cartão nem muda o quadro (o Jarvis faz). Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado. Amostra abaixo de 20: valores individuais, sem percentil. Melhoria de fábrica só como sugestão: o projeto não edita o Forge (`contribuir-com-o-forge`).

## 1. O que andou (itens prontos na máquina, sem envio)
Base: `KANBAN.md` está em 2026-11-20 e `docs/kanban/historico.md` não recebeu movimento de 21/11 nesta janela (a retro anterior já registrou 0 linhas), então lead time, cycle time, vazão e idade do WIP por coluna são `não medido`; nada vira zero. Os números vêm das linhas dos pedidos.

- Janela: 09:28 a 11:02 = 1 h 34 min (`medido`). Briefs selados: 20 (19 no 112, 1 no 111; `medido`, contagem de "brief selado"), 12,8 por hora, contra 26 por hora na manhã (66 em 2 h 31 min): o ritmo caiu por metade com a fila de lote pausada (09:33).
- Itens prontos na máquina, sem envio (feitos "sem commit" com commit local pedido e conferência da entrega; push, MR e portões aguardam o GitDev). A linha das 11:02 diz 15 itens à espera; a contagem das linhas dá o mesmo total (`medido`):

| Item | Feito | Estado | Esperando há (até 11:02) |
|---|---|---|---|
| K-493 (back, nível sem escala) | 09:34 | commit local, fila1262 | 1 h 28 min |
| K-460 (back, S12 e O17 sem sistema, aceite na v1) | 09:54 | commit local cc969ec5; review e QA depois do push | 1 h 08 min |
| K-480 (back, MR) | antes de 09:33 | MR não abriu | 1 h 29 min ou mais |
| K-501 (UX, especificação do sem sistema) | 10:01 | commit local, fila1266 | 1 h 01 min |
| K-500 (política de contratos, coluna de aceite) | 10:01 | commit local, fila1267 | 1 h 01 min |
| K-451 (plano 110) | 10:08 | commit local, fila1270 | 54 min |
| K-453 (testes do web) | 10:20 | commit local, fila1272 | 42 min |
| K-452 (isolate false descartado, só comentário) | 10:37 | commit local, fila1275 | 25 min |
| K-476 (web, min-h-11) | 10:37 | commit local, fila1276 | 25 min |
| K-474 (texto da medida) | 10:40 | feito sem commit | 22 min |
| K-446 (web do back, metade) | 10:41 | commit local da metade, fila1279 | 21 min |
| K-503 (papel da T0) | 10:44 | commit local, fila1280 | 18 min |
| K-502 (calendário) | 10:49 | commit local, fila1281 | 13 min |
| K-505 (plano 112-k174) | 10:50 | commit local, fila1282 | 12 min |
| K-504 (web do back, MarcadorOculto) | 10:57 | commit local, fila1283 | 5 min |

  Leitura (`medido`, 15 itens, amostra menor que 20, sem percentil): o mais antigo espera 1 h 29 min (K-480, sem MR) e o mais novo 5 min; o K-493 e o K-460, que já têm commit local, esperam 1 h 28 min e 1 h 08 min. Nenhum chegou a code review, QA ou UX nesta janela: 0 aprovações e 0 reprovações de parecer (`medido`, nenhuma linha de parecer depois de 09:28). Vazão da janela até "Aguardando sua validação": 0. Vazão de "feito na máquina": 15 em 1 h 34 min (`estimado`: a coluna do quadro não tem esses movimentos). A fila de envio é o WIP real: quando o GitDev voltar, 15 branches entram juntas nos portões, e o limite de 2 PRs em "Aguardando sua validação" não aguenta (`estimado`; risco de fila de merge e de lote vermelho como no L-6 da retro anterior).
- Resultados sem código: auditoria da Entrada (E1.79, 10:17): 85 cartões lidos; 13 já entregues foram para Pronto (K-439, K-440, K-447, K-459, K-462, K-463, K-408, K-412, K-414, K-415, K-186, K-176, K-457); K-433 e K-436 com prova parcial; 11 parciais (`medido`, `docs/kanban/112-auditoria-entrada.md`). K-475, K-291 e K-439 foram fechados antes, na própria frente de trabalho (10:07, 10:08, 10:12). O K-452 trouxe um dado útil: cobertura do web com isolate false leva 8 min contra 3 min 57 s e deixa 11 testes vermelhos (`medido`, 10:37), decisão registrada em comentário para ninguém tentar de novo.
- Sem pergunta nova ao dono no bloco (`medido`: nenhuma linha `PENDENTE DO DONO` com hora depois de 09:28).

## 2. `ERRO-JARVIS` do bloco e taxa por brief
Linhas com a tag (`medido`): 3 (10:08, 10:25, 10:41). Casos sem a tag, que o texto do Histórico descreve como erro do brief (`medido`): 10:12 (K-439), 10:01 (brief ao arquiteto com comando) e 10:49 e 10:50 (K-505). Contados por episódio:

| # | Hora | Caso | Tag | Classe provável |
|---|---|---|---|---|
| 1 | 10:08 e 10:12 | Cartões antigos já entregues abertos como trabalho novo: K-475, K-291 e K-439 (a auditoria E1.79 só olhava o número da linha na Entrada) | sim (K-475 e K-291); K-439 sem tag | premissa não conferida (cartão contra a develop) |
| 2 | 10:25 | K-465 aberto sem conferir que a base tinha o código; o código dos gráficos está só na branch `fix/111-graficos-muitas-categorias`, fora da develop do front, que espera a Q-19 | sim | base sem o código (BRIEF-BASE-ATUAL) |
| 3 | 10:41 | K-446 no web do back sem conferir que a dependência (MarcadorOculto do K-074 F2) existia no back; metade feita, vira o K-504 por cima | sim | dependência não conferida |
| 4 | 10:01 | brief do arquiteto pede `docs:check`, e o arquiteto não tem shell; ficou "não rodado" e o commit e o `docs:check` foram pedidos ao assistente (fila1267) | não (a linha diz "Lição do Jarvis") | capacidade do agente não conferida |
| 5 | 10:49 e 10:50 | K-505: o texto errado foi atribuído ao plano 112-k174 e ao A1 do parecer de QA do lote 2 juntos; o redundante só estava no parecer de QA, e a E1.88 só corrigiu o plano | não | texto atribuído ao documento errado |

- Taxa por brief (`estimado`: o episódio nem sempre é do brief selado na mesma etapa): 5 episódios em 20 briefs = 25 por 100; só com a tag, 3 em 20 = 15 por 100. Manhã: 7 em 66 = 10,6 por 100; janela anterior à manhã: 3,6 por 100. A taxa sobe de novo, e 4 dos 5 episódios têm a mesma raiz: o Jarvis monta o brief pela linha do quadro ou do pedido, sem conferir a base, o arquivo, a dependência ou a ferramenta que o agente tem (retros anteriores, L-1 e L-2). Com a fila de lote parada, o que consome o tempo agora é o brief de cartão antigo; a E1.79 pegou 13 de 85 já entregues (15 por 100) e 3 deles tinham virado trabalho antes dela (`medido`).
- Custo (`estimado`, sem tokens): episódio 1 rendeu 3 cartões abertos e 3 worktrees e briefs sem trabalho, 10:06 a 10:12; episódio 2, 1 worktree sem uso e 2 min (10:23 a 10:25); episódio 3, metade do cartão feita e 1 cartão novo (K-504, 10:46 a 10:57); episódios 4 e 5, 1 pedido de fila a mais e 1 passada a mais de plano. O pior efeito é o quadro: 15 itens esperando envio, com cada um custando mais 1 pedido de commit ao assistente.
- O brief desta etapa lista como erro recorrente em 30 dias: base 3, implementação 3, escopo 3 (`medido`, no cabeçalho do brief). O episódio 2 e o 3 são da classe base; o 1 e o 5, escopo.

## 3. Lições (no máximo 5, com dono e onde vale)

### L-1 Cartão antigo só vira brief depois de conferido na develop (episódio 1)
- Ação (projeto): antes de abrir cartão da Entrada, o Jarvis roda `git log origin/develop --oneline --grep=<K-id>` e `git grep` pelo identificador que o cartão muda, nas duas develop (back e front), e anota o resultado na Obs. Já feito para 85 cartões na E1.79; a regra vale para cada cartão antigo que entrar depois. Dono: Jarvis. Medida: cartões abertos que já estavam na develop, hoje 3 (K-475, K-291, K-439), meta 0.
- Sugestão ao Forge (tech-lead): `forge-check brief` avisa quando o `Entregar` cita um K-id com commit na `Base-sha` (`git log --grep`). Eval: brief de cartão já entregue.

### L-2 Brief de código confere a base e a dependência antes do selo (episódios 2 e 3)
- Ação (projeto): o brief traz `Base-sha` gerado com `--branch` (BRIEF-BASE-ATUAL) e, para cada símbolo, arquivo ou branch de que o item depende, a saída de `git grep -n <termo> <Base-sha>` colada; sem ela, a etapa é de verificação sem código, não de implementação. Dono: Jarvis. Medida: briefs que acham a premissa ausente depois do selo (K-465, K-446), hoje 2 em 20 (10 por 100, `estimado`), meta 0.
- Sugestão ao Forge (tech-lead): o gerador de brief confere caminho e símbolo citados no `Entregar` contra a `Base-sha` e recusa o selo sem a saída; já sugerido na retro da manhã (L-2), agora com 2 casos novos.

### L-3 Brief ao agente só pede o que o agente executa (episódio 4)
- Ação (projeto): a delegação ao `software-architect` (sem shell) não lista comando em `Pronto quando`; o comando vai para o assistente, na fila, com o nome do item. Dono: Jarvis. Medida: briefs com comando para agente sem shell, hoje 1, meta 0.
- Sugestão ao Forge (tech-lead): `forge-check brief` recusa `PQ` com `comando` quando o agente destino é `software-architect` ou `ux-designer`, em vez de depender do Jarvis. Eval: brief do arquiteto com PQ de comando.

### L-4 O trecho a corrigir é citado no documento, com caminho e linha (episódio 5)
- Ação (projeto): o brief que corrige texto cita arquivo e linha do trecho e o `rg -n` que o achou; achado de parecer vai colado (retro da manhã, L-2). Se o texto errado está em dois documentos, o brief nomeia os dois e o dono de cada um (K-505 tinha o plano e o parecer de QA, de agentes diferentes). Dono: Jarvis. Medida: briefs de correção de texto que acertam o documento errado, hoje 1, meta 0.
- Sugestão ao Forge: sem proposta; é cuidado de brief, já coberto pela sugestão de L-2.

### L-5 Trabalho sem envio vira um lote: planejar a descarga antes de o GitDev voltar (item 15 esperando)
- Ação (projeto): enquanto o GitDev estiver fora, o Jarvis não abre item novo (a E1.89 é a decisão certa de parar); registra a ordem de envio por dependência (K-493 antes do K-460, K-446 antes do K-504 e do web do back) e envia em até 2 por vez, com os portões, para a fila de "Aguardando sua validação" não passar do limite. Dono: Jarvis, com o tech-lead nos merges. Medida: itens "feitos na máquina" sem MR por mais de 1 h, hoje 3 (K-493, K-480, K-460 já passam de 1 h; `medido` pela tabela acima), meta 0 depois do retorno do GitDev; `não medido` até lá porque o histórico não tem o movimento.
- Sugestão ao Forge: sem proposta (a causa é externa, indisponibilidade do GitDev; o aviso que falta é registrar o movimento "feito local" no `forge-check movimento`, ideia ao tech-lead, sem eval).

## 4. O que funcionou (`medido`)
- Parar de abrir trabalho novo quando o GitDev caiu: o assistente pausou as filas às 09:33 e a janela terminou com retrospectiva e planejamento (E1.79, E1.89) em vez de lote vermelho; nenhuma develop foi tocada nem ficou vermelha.
- A auditoria E1.79 achou 13 cartões entregues em 1 etapa (10:12 a 10:17) e mudou o corte por arquivo (K-452, K-453, K-458, K-465 livres), o que evitou trabalho duplicado dali em diante (nenhum episódio igual ao 1 depois de 10:17; o episódio 2 é de 10:25, na etapa seguinte, e é de outra classe).
- Decisões técnicas registradas sem perguntar ao dono: K-460 aceite na v1 com parecer do arquiteto e do tech-lead (09:50 e 09:51), K-452 isolate false não adotado, com medida (10:37), K-505 corte por arquivo (10:46), K-446 a metade feita e o resto no K-504 (10:41).
- Medida antes de decidir: K-452 (3 min 57 s contra 8 min, 11 vermelhos) e K-502 (mutante da condição 2 morto por teste com instante fracionário, 10:49).
- Entregas conferidas uma a uma: 14 linhas "entrega conferida" na janela (09:35 a 10:59), uma por entrega local (`medido`).

## 5. O que atrapalhou (fatos)
- 5 episódios de `ERRO-JARVIS` em 20 briefs, 3 com a tag (seção 2).
- 15 itens prontos e nenhum com review, QA ou UX por 1 h 34 min, sem GitDev (seção 1).
- `KANBAN.md` e `historico.md` sem movimento de 21/11: `forge-check voltas`, `relogios` e `metricas` não medem o bloco; os 15 itens não aparecem no quadro (`medido`, o `KANBAN.md` ainda é de 20/11).
- Item que o agente não consegue terminar (arquiteto sem shell, web do back sem a dependência, K-465 sem o código na base) volta como pedido ao assistente ou como cartão novo.

## 6. Ações (no máximo 3, com dono e prazo)
1. **Conferir na develop antes de abrir cartão antigo ou item com dependência (projeto, L-1, L-2, L-4)**: dono Jarvis; prazo: próximo brief de código; texto: `git log origin/develop --grep=<K-id>` e `git grep -n <símbolo> <Base-sha>` colados no brief; arquivo e linha do texto a corrigir. Medida: episódios de `ERRO-JARVIS` por 100 briefs, hoje 25 (5 em 20, `estimado`; 15 só com a tag), meta 0. É a quinta janela que repete o item; a sugestão de aviso em `forge-check brief` (caminho, símbolo, K-id, escopo) sobe ao tech-lead pelo caminho de contribuição, sem editar o Forge. Sem proposta aberta aqui: a anterior segue sem número do efeito (`não medido`).
2. **Comando só para quem tem shell (projeto, L-3)**: dono Jarvis; prazo: próximo brief do arquiteto ou do UX; medida: briefs com comando para agente sem shell, hoje 1, meta 0.
3. **Plano de descarga dos 15 itens quando o GitDev voltar (projeto, L-5)**: dono Jarvis (ordem) e tech-lead (merge); prazo: assim que o GitDev responder; medida: itens sem MR por mais de 1 h, hoje 3, e merges em develop com teste vermelho (retro da manhã, L-6), meta 0.

## 7. Sugestões ao Forge (só registradas; cartão por `contribuir-com-o-forge`, sem editar)
- `forge-check brief` confere K-id, caminho e símbolo do `Entregar` contra a `Base-sha` e recusa o selo sem a saída (L-1, L-2; reforça as sugestões da retro da manhã).
- `forge-check brief` recusa `PQ` de comando para agente sem shell (L-3).
- Registrar o movimento "feito local, sem envio" no histórico, para o fluxo medir o tempo até o envio (L-5; ideia, sem eval).
- Já pendentes das retros anteriores e sem resposta: liberar o `gitdir` da worktree do agente no sandbox do back (a janela mostra o mesmo custo: 15 pedidos de commit à fila, 1 por item, `medido` pelas linhas "commit pedido"); `forge-check docs` com aviso de checkout atrás da base; lote só com as 4 suítes do mesmo sha.

## 8. Pendências do dono e dados não medidos
- Do dono (do pedido 112, sem mudança na janela): K-274 (P-098-S1 e P-112-K274-1, mais H-1 a H-4), K-472 (CI do DevOps da Unifique), Q-19 (emenda do ADR 0003, do 111; ela segura o K-465); validar na homologação os publicados das janelas anteriores (K-463, K-476, O14, K-445, L5, L6, K-478, K-470). O GitDev fora desde 09:28 é dependência externa, não decisão do dono.
- `não medido`: lead time, cycle time, vazão e idade do WIP por coluna (histórico sem movimento de 21/11); `forge-check metricas`, `voltas`, `relogios`, `escape resumo`, `transcricao custo` (tokens por lição = lacuna), DORA completo e clareza por tags. Taxa de falha em produção: 0 (nada na `main`, `estimado`). Escape: 0 na janela (nenhum parecer, `medido`). `ERRO-JARVIS:` por `forge-check conferencia classes`: não rodado; contagem manual das linhas.
- Conferência do quadro: coluna "Pronto" e demais sem atualização desde 20/11; o Jarvis atualiza na próxima triagem: K-475, K-291, K-439 e os 13 da auditoria para Pronto, mais os 15 itens da seção 1 como "Em andamento ou aguardando envio" (um por responsável, sem passar de 1 cartão por agente).
