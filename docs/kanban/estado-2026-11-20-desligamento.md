# Estado antes do desligamento do WSL (2026-11-20, 08:22)

O dono vai desligar o WSL para compactar o disco virtual. Nenhum agente novo será disparado. O review da F9a (E2.579, docs/briefs/110-ship-to-production-tech-lead-181.md) estava rodando quando o desligamento foi pedido e será interrompido. Na volta, refazê-lo com o mesmo brief; se ele tiver gravado docs/reviews/110-f9a-mob-fundamentos.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f9a antes de cair, conferir o arquivo e decidir se reaproveita. O QA (E2.580) terminou aprovado, com 0 bugs: spec 8/8, tablet 2/2, axe 0 violações e o mutante cai. O parecer está na worktree, ainda sem commit: docs/qa/110-f9a-mob-fundamentos.md.

## Back (develop 09e19a5b0)
- Na develop, sem promoção:
  - lote 3 (!79);
  - CA-52 (!82);
  - K-435 com K-442 (!81);
  - K-432 com K-088 (!83);
  - K-431 (!84).
- Próximo passo, ainda antes da 0.4.0: o K-433 (fix/110-k433-sobras-coleta, aprovado). O merge fica com o assistente depois do religamento.
- Depois do K-433, pedir a 0.4.0 ao tech-lead: contratos 0.4.0, promoção para homolog e PR de release para a main, que é do dono.
- Depois da 0.4.0:
  - MR !80 do B1 (098);
  - K-146, passo 1;
  - K-439, teste estático de deploy/sql, no mesmo arquivo do B1, depois dele.

## Front
- Lote B: resumo-2 em cc8e0f1, F1a em a596cd53 e F7a em 67a1aa48. O assistente termina o passo em curso antes do desligamento; confirmar o estado na volta (fila889).
- Depois do lote B, nesta ordem, todos aprovados:
  1. lote C: e2e vermelho com o K-438 (d74a49a9);
  2. F6a;
  3. K-436 (72e93b98).
- F9a (feature/mob-fundamentos, b082462):
  - UX E2.581 reprovou com A1 e A2 bloqueantes: os 7 links REUNIOES da VisaoGeralPage.tsx:345-351 têm de virar inline-flex no toque, e o filtro display !== inline tem de sair do spec mob-fundamentos-alvo-toque.spec.ts:11. A3 é recomendado: comentário da isenção em tokens.css:133.
  - A revisão está na worktree, ainda sem commit: docs/ux/110-f9a-mob-fundamentos-revisao.md.
  - Próximo passo: refazer a E2.579. Depois, uma volta única ao react-frontend com os bloqueantes do UX e do review.
  - O push do b082462 falhou com rc 128 (fila894); o remoto segue em 96fcdbf4. Refazer o push na volta.

## Esperando o dono
- K-211 V2: medida fria da TENDENCIA_FLUXO logo depois da coleta de 2026-11-21 às 06:00. A V1 já foi cumprida.
- K-435: o dono leva ao DevOps da Unifique o texto da seção 6 de docs/devops/110-k435-e2e-ci.md.

## Quadro
Conciliado na E2.573. Os cartões K-435, K-442, K-432, K-088 e K-431 já estão na develop e falta movê-los para Pronto.

## Para retomar
1. Ler as respostas novas do assistente em ~/pedidos-assistente.
2. Refazer a E2.579.
3. Seguir as filas acima.
4. A última etapa registrada é a E2.581. Arquivos de apoio do Jarvis (novo2.py e multi.py) ficam no scratchpad da sessão. Se sumirem, recriá-los a partir do histórico.
