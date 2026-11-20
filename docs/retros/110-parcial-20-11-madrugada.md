---
contrato: 0
---
# Retro parcial do pedido 110, madrugada de 19 para 20/11 (E2.481, agile-coach)

Janela: `## Histórico` do pedido 110, de 2026-11-19 23:47 (ordem do dono: "toque o resto do bacjklog") a 2026-11-20 01:30, etapas E2.409 a E2.480, mais `docs/retros/110-parcial-19-11-tarde.md`. Não fecha o pedido; nenhuma proposta aberta aqui. Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado. Amostra abaixo de 20: valores individuais, sem percentis. Melhorias de fábrica ficam como candidatas a cartão no Forge (o Forge não foi editado).

## 1. Volume da janela (`medido`, contagem das linhas do Histórico)
- 71 briefs selados em 1 h 43 min (23:51 a 01:30), 22 pedidos de fila do assistente (`fila755` a `fila808`, números distintos) e 13 commits `chore(jarvis)` (00:01 a 01:25). Backlog tocado em paralelo: 8 frentes ao mesmo tempo.
- Publicado na homologação: back às 00:42 (pipeline 192440: times ativos, lote 6, K-203 docs); front E8 às 00:07 (pipeline 192439) e lote 2, K-128 e lote 4 às 01:03 (pipeline 192441). 3 publicações em 1 h.
- Na develop sem promoção (decisão técnica, 00:39: nenhuma promoção do back até a 0.4.0): K-215, K-088, K-431, K-433, lote 3 e fichas T11/T14 (!73, 00:59).

## 2. Lead time e voltas por item
Início = disparo ou primeira linha na janela; fim = último marco citado. Voltas = devoluções por review, QA, segurança ou UX no Histórico. Todos `medido` pelas horas, com a ressalva de que o início do lote 6 é anterior à janela.

| Item | Início | Fim | Tempo | Voltas | Observação |
|---|---|---|---|---|---|
| Lote 6 (K-301, K-137, K-125, K-331) | antes de 23:47 | develop 00:05 (!69) | aprovação a develop 4 min | 0 | aprovado sem achados (00:01); início `não medido` |
| Lote 2 do front | 23:57 (UX) | develop do front 00:59 (!30), no ar 01:03 | 62 min | 2 | UX A1 a A6 (00:01, E2.421); review do delta reprovado (00:21, `empty:hidden` na região viva) |
| Lote 4 do front | antes de 23:47 | develop 00:59 (!32), no ar 01:03 | início `não medido` | 1 | reprovado 00:01 (prettierignore, lock); delta aprovado 00:21 |
| K-088 (lint do coletor) | feito 00:04 | aprovado 00:50 | 46 min | 2 | reprovado nos 3 portões 00:21; segunda volta 00:39; só na develop com o K-215 |
| K-128 (T11, T13, T14) | feito 00:01 | develop do front 00:59 (!31) | 58 min | 1 | review reprovado: T14 sem teste (00:21) |
| K-203 e K-104 | feito 00:03 | develop 00:30 (!70) | 27 min | 1 | reprovado 00:21 (D-6 ainda como pergunta); K-104 obsoleto |
| K-431 | cartão 00:21 | aprovado 01:01 | 40 min | 1 | 3 portões em 77c60e41 (00:50); volta 0089d679 (`/loggedTime` no cliente) |
| K-433 | cartões 01:02 | aprovado 01:25 | 23 min | 1 | review reprovado 01:21 (get sem esquema) |
| K-127 | antes de 00:50 | aprovado 00:57 | no máximo 7 min da volta | 1 | review reprovado: teste fora do `pronto` (00:50) |
| K-177 | disparo 00:57 | aprovado 01:21 | 24 min | 1 | UX A1 a A6 (01:06); volta f26e4a9c |
| Fichas T11 e T14 | disparo 00:43 | develop do back 00:59 (!73) | 16 min | 1 | textos da T14 que a tela não mostra; ano móvel da T11 (00:50) |
| K-215 (conflito) | 00:39 | resolvido 00:43 | 4 min | 0 | filtro de times ativos; merge sem promoção |

Leitura (`medido`, 11 itens com início na janela, amostra < 20, sem percentil): menor 16 min, maior 62 min. Voltas: 11 de 12 linhas tiveram 1 ou mais devolução (lote 6 sem volta; K-215 sem portão); total de 12 voltas (2 no lote 2, 2 no K-088, 1 em cada um dos 8 restantes). Quase toda volta foi de defeito de teste ou de texto (mutante que sobrevive, T14 sem teste, texto que a tela não mostra) e não de comportamento: o QA com mutantes e a UX pegaram antes da develop. Estável: fim a fim de cada volta em 7 a 10 min quando o autor está livre.
Pendentes às 01:30: resumo-2 do front (6 testes e2e vermelhos fora do conflito, comparação pedida `fila805`), lote 3 do back (prettier em 2 testes, `fila802`), K-088, K-431 e K-433 sem merge (esperam a 0.4.0).

## 3. Erros recorrentes, com evidência, ação, dono e destino
Evidência = linha do Histórico (`medido`). Onde só o brief cita o fato e a linha não existe, marcado `relato do brief, não medido`.

| # | Erro | Evidência | Ação | Dono | Destino |
|---|---|---|---|---|---|
| 1 | Brief sem commit que ainda exige PQ-1 de push | 00:03 e 00:04: K-203, K-088 "feito sem commit", commit só pela fila (`fila763`, `fila768`); este brief traz PQ-1 de `git ls-remote` em branch que o agente não consegue empurrar sem rede/escrita no `.git` do sandbox; já registrado em 19/11 (16:31, M13, M14). Contagem: 22 pedidos de fila em 1 h 43 min | Quando o brief é de agente sem escrita no `.git`, trocar PQ-1 por prova do diff sem commit (hash de árvore) e deixar o commit para a fila | Jarvis (texto do brief); tech-lead (revisa) | Forge: gerador de brief omite PQ-1 quando a entrega é "sem commit" |
| 2 | Selo com `Revisar-sha` do carimbo em vez do head do outro repositório | Relato do brief; histórico mostra revisão "sobre f2ecd021 (outro repositório)" em 19/11 (E2.127), caso já conhecido. Na janela, nenhuma linha própria: `não medido` | Brief de revisão entre repositórios cita `Revisar-sha` do head do repositório do código e o caminho; conferir com `git -C <repo> rev-parse` antes do selo | Jarvis | Forge: `forge-check` ao selar valida que o sha existe no repositório indicado; sugestão por `contribuir-com-o-forge` |
| 3 | Premissa do brief errada | 00:04 K-088 descrito como campo de pessoa (era a fronteira de import do coletor, B-2 da ADR 0020); 00:58 F8 com 130 KB quando a develop já tem 135 KB pela P-110-32 = B (copia atrasada da branch do quadro, E2.466 sem divergência); 01:06 CA-52 não existe na ficha da T14 (UX). 3 casos em 1 h 43 min; custo: 1 etapa de agente descartada (E2.466) e 1 volta de texto (K-177) | Antes de selar, o Jarvis confere a premissa na fonte atual (arquivo da develop, ADR, ficha) e cita a linha; premissa vinda de cópia do quadro é relida na develop | Jarvis | Projeto (hábito no brief) e candidata ao Forge: o gerador exige "fonte lida e commit" por premissa numérica |
| 4 | Falsos positivos do hook R-CONFORMIDADE (`$?`, crase entre aspas simples, heredoc) | Relato do brief, sem linha no Histórico da janela: `não medido`. O brief traz "Formas aceitas pelos hooks" justamente por isso | Registrar cada bloqueio indevido em `docs/kanban/` com o texto do comando; só então contar. Até lá, usar as formas aceitas copiadas | Jarvis registra; tech-lead decide a regra do hook | Forge: casos de teste do hook para `$?`, crase em aspas simples e heredoc com delimitador entre aspas (cartão de contribuição) |
| 5 | Worktree criada sem `node_modules` | 00:04: "E2.421 redisparado com node_modules"; 18/11 23:10 (E2.196, E2.198): QA sem veredito de typecheck por falta de `node_modules`, `pnpm install` falha no sandbox (EROFS no store) | Criar a worktree já com `node_modules` ligado (cópia ou link do principal) como passo do brief; o QA não recebe worktree sem isso | Jarvis (cria a worktree); devops-engineer (script) | Forge: script de worktree do `contribuir-com-o-forge`/`entrega` liga `node_modules`; reincidente em 2 dias (3 casos) |
| 6 | `forge-check` 0.47.9 travou os selos até o reload | 00:04: "portões ... depois do forge atualizar"; 00:12: Forge 0.47.10 instalado pelo assistente, sessão usa o `forge-check` da 0.47.10 direto até o reload. Janela do travamento: ao menos 00:04 a 00:12 (8 min, `estimado`); 19/11 20:46 `forge/upgrade-0.47.9` barrada pelo pre-push (prettier acusa 2399 arquivos) | Depois de upgrade do Forge, rodar `forge-check` (selo e `proximo`) como prova antes de liberar os portões; não selar na janela do reload | tech-lead (upgrade); Jarvis (libera) | Forge: nota de upgrade diz que a sessão precisa de reload e dá o caminho do binário novo; o `rapido` gerado roda `prettier --check .` na raiz e ignora o `format:check` do projeto (já na linha de 00:03) |

Erros do Jarvis contados por `ERRO-JARVIS:` na janela: `não medido` (sem a tag no Histórico lido); os erros 2, 3 e 5 são candidatos a essa tag.

## 4. O que funcionou
- Paralelismo com limite de fila: 8 frentes, 71 briefs, voltas de 7 a 10 min; promoção única do front (lote 2, K-128 e lote 4 juntos, sem arquivo em comum, `fila775`) saiu em 1 publicação (01:03) em vez de 3.
- Decisão técnica de segurar o back (00:39): nenhuma promoção até a 0.4.0 evitou publicar K-215 em conflito; o conflito foi resolvido em 4 min (E2.447).
- QA com mutantes e UX acharam defeito de teste e de texto antes da develop (K-088 63 casos e 11 mutantes mortos; K-128 T14 sem teste; K-433).
- Agente que descobre brief errado segue a fonte correta (K-088 seguiu o B-2 da ADR 0020) e deixa o registro.

## 5. O que atrapalhou
- 12 voltas em 12 itens: quase toda entrega volta uma vez; custo de relógio por volta de 7 a 10 min mais nova rodada de 3 portões (`estimado` pelos pares de horas).
- Colisão de arquivos entre branches paralelas: K-215 com times ativos (3 arquivos), resumo-2 com lote 4 (3 specs e2e) e 6 testes vermelhos fora do conflito. Merge deixado na árvore para o agente (`fila782`, `fila799`).
- Prettier derrubando entrega no fim (lote 3 do back, 01:18; K-371 com `prettier --check .` reprovando 2408 arquivos).
- Contagem de fila: 22 pedidos ao assistente em 1 h 43 min, todos por commit, merge ou pg que o agente não faz no sandbox (mesma raiz de 19/11).

## 6. Ações (no máximo 3, com dono e prazo)
1. **Premissa conferida na fonte antes do selo (projeto)**: cada premissa numérica ou de escopo do brief cita arquivo e commit lidos na develop. Dono: Jarvis. Prazo: próximo lote de briefs. Medida: briefs com premissa errada, hoje 3 em 71 (4,2%, `medido`), meta 0.
2. **`node_modules` na worktree no passo de criação (projeto, com script ao Forge)**: dono: Jarvis; script do devops-engineer. Prazo: próxima worktree de front. Medida: pareceres sem veredito de typecheck por falta de `node_modules`, hoje 3 em 2 dias.
3. **Registrar falso positivo do hook no ato (projeto)**: cada bloqueio indevido vira linha com o comando. Dono: Jarvis. Prazo: retro final do 110. Medida: falsos positivos contados, hoje `não medido`.

## 7. Candidatas ao Forge (só registradas; cartão por `contribuir-com-o-forge`, sem editar)
- Gerador de brief omite o PQ-1 de push quando a entrega é sem commit (erro 1).
- `forge-check` valida `Revisar-sha` no repositório indicado ao selar (erro 2).
- Casos de teste do hook R-CONFORMIDADE para `$?`, crase em aspas simples e heredoc (erro 4).
- Script de worktree liga `node_modules` (erro 5).
- Nota de upgrade com reload e o `rapido` respeitando `format:check` do projeto (erro 6).

## 8. Pendências do dono e dados não medidos
- Do dono: validar na homologação os 3 publicados da janela; aplicar ou não o diff de `docs/devops/110-k371-prepush.md` (`.githooks/pre-push.local`, arquivo do dono).
- `não medido`: `forge-check metricas`, `voltas`, `escape resumo`, `transcricao custo` (retro: `custo=lacuna`), DORA completo, clareza (tags) e início do lote 6 e do lote 4. Taxa de falha em produção: 0 (nada na `main`, `estimado`).

## 9. Saída das ferramentas
- `forge-check retro --pedido 110-ship-to-production`: `retro: 110-ship-to-production lead=nao-medido p85=2916.6 voltas-classe=nao-medido divergentes=nao-medido escapes=0 decisao-reprovacao=0 custo=lacuna` / `retro: sem gatilho`
- `forge-check retro`: rc=0. `forge-check docs`: rc=1, por pendências antigas de outros arquivos (frontmatter em `docs/qa/*` e `docs/architecture/features/front-via-api.md`, achado longo em `docs/security/043-f22-release.md`); nenhuma linha cita este arquivo.
