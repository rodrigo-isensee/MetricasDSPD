---
contrato: 0
---
# 110 E2.272: correções pedidas pelo dono de 12 a 15/11 e se chegaram do GitHub ao GitDev

Conferência do tech-lead, só leitura, sem fetch, em 2026-11-19. Cobre 12/11 a 15/11; de 16/11 em diante é a E2.271.

## Fontes e refs lidas (estado local, sem fetch)

- GitHub: `github/develop` `e35334516` (18/11 09:44, PR 554).
- GitDev back (protheus/metricas-dspd): `origin/develop` `d6b64938b`, `origin/homolog` `256fc7774`, `origin/main` `bf3a4deba`.
- GitDev front (protheus/metricas-dspd-frontend, repositório `/home/rodrigoisensee/MetricasDSPD-wt/front`): `gitlab-front/develop` `385b533`, `gitlab-front/homolog` `99e1acc`, `gitlab-front/main` `8f50bab`.
- Pedidos: linhas DECISÃO DO DONO e ORDEM DO DONO datadas de 2026-11-12 a 2026-11-15 em `docs/pedidos/*.md` (108 linhas). Não há linha PEDIDO DO DONO nem BUG do dono nessas datas.

## Resultado em uma frase por repositório

- **Back:** o `e35334516` do GitHub é ancestral de `origin/develop` e de `origin/homolog` (merge P-110-10, `c4b1fb3da` e `6e1df62c6`). Tudo o que o GitHub mesclou na develop até 18/11 está no back do GitDev, e as provas abaixo conferem o texto, não só o sha. A `origin/main` também tem esses itens (PR 377, 454 e 478 conferidos como ancestrais).
- **Front:** no porte (`gitlab-front/develop` `cd27660d2` e homolog `ca0631602`, 18/11, refs do repositório principal), o `web/src` era igual ao do GitHub `e35334516`. Só `web/package.json` e `web/scripts/size.mjs` mudavam. Depois disso só entraram o 110 e o T15. Hoje a `gitlab-front/homolog` contém a `gitlab-front/develop`, e as provas abaixo são das pontas atuais. **A `gitlab-front/main` tem só o `README.md` (commit inicial `8f50bab`)**: nenhuma correção chegou à main do front. É a explicação mais provável para "nada veio para o GitLab". A promoção para a main é do dono (R-MAIN).
- **Faltando em todo lugar, inclusive na develop do GitHub:** K-215 (lista longa), B1 do 098 (nomes dos times), A2 e B2 do 098, E8 do 097 (Equipe em todas as telas), aplicação do pre-push do K-309 e de-para do S9.

## Tabela

Legenda do GitDev: "sim" = presente na develop **e** na homolog, com a mesma linha nas duas. "pacote" = o código fica em `packages/` do back, e o front recebe pelo registry. As provas do back valem para `origin/develop` e `origin/homolog`; as do front, para `gitlab-front/develop` e `gitlab-front/homolog`.

| # | pedido | literal (dono) | GitHub | GitDev back | GitDev front | prova |
|---|---|---|---|---|---|---|
| 1 | 097:645 | ".5 - sim" (mapa diário do Apontamento recortado pela Equipe, K-286) | PR 377 `fa1e81fbc` | sim | sim | back `packages/metricas/src/businessmap/apontamento/filtros.ts:38`; front `web/src/features/apontamento/components/CartaoDiario.tsx:380` |
| 2 | 097:233 | Decisão 2a, "O filtro Pessoa foi retirado; use Equipe." → "A" (K-289) | PR 390 `4bb55c337` | sim | sim | `web/src/features/apontamento/textos.ts:40` (back e front) |
| 3 | 097:234 | "o filtro de equipe deve ficar disponivel em TODAS as telas (...) e o filtro de equipe tem de poder ser mudado em todas as telas" | nenhum | não | não | **nunca feita, depende de decisão**. A E8.1 (UX, 12/11 15:10, sem commit; `docs/ux/097-equipe-em-todas-as-telas.md` não existe em `e35334516`) aponta o que falta: Visão geral e continuidade no Apontamento. P1 a P3 ainda estão com o dono (097:684) |
| 4 | 097:235, 236, 250, 251; 099:396, 402 | "24 e o escritorio de Projetos / 79 e Marketing e Vendas"; 4a, 6 setores sem o 35; 5a, "Escritório de Processos e Projetos"; "23 - Sistemas Coporativos" (Corporativos) | PR 388 `699af53e1`, PR 425 `cd96571b6` | sim | não se aplica (dado do back) | `docs/architecture/fontes/businessmap-dominio.json:199` (Sistemas Corporativos) e `:203` (Escritório de Processos e Projetos) |
| 5 | 097:243 | 1a, linha sem projeto fora da escolha do projeto que concentra mais horas → "A" | PR 427 `55308e884` | sim | pacote | `packages/metricas/src/businessmap/apontamento/achados.ts:65` |
| 6 | 097:249, 255 | 3a e "a", linha sem projeto fora do gráfico, fixa embaixo (K-341) | PR 454 `0e963a781` | sim | sim | `web/src/features/apontamento/dezMaiores.ts:51` (back e front) |
| 7 | 097:258 | "A": o filtro Setor também recorta o mapa diário (K-337) | PR 437 `de9896737`, PR 438 `be619f717`, PR 439 `ceea4b095` | sim | sim | back `packages/metricas/src/businessmap/apontamento/filtros.ts:52`; front `web/src/features/apontamento/components/CartaoDiario.tsx:84` e `web/src/features/apontamento/ApontamentoPage.tsx:96` |
| 8 | 098:48 a 51 | 7a, "A.So traga o nome do quadro e nao o numero."; "79 e Marketing e Vendas"; 9a, "A" (nomes dos times, B1/K-274) | **só na branch** `github/feature/098-b1-nomes-times` (`856804d29`, `34793256b`), sem PR mesclado | **faltando**: só em `origin/feature/098-b1-nomes-times`, fora da develop e da homolog | não se aplica | `github/feature/098-b1-nomes-times:server/migrations/0043_bm_nomes_times.ts:30` (Falcon (Escritório de Projetos)), `:37` (Falcon (Marketing e Vendas)), `:40` (inativos 24 e 25). Ficou em fila desde 18/11 06:44, com QA reprovado só pelo A7 (098:88) |
| 9 | 098:47, 54 | 6a, organização 13 no recorte do Acelerato → "A"; 11a, recalcular a série com a marca `098:recorte-todos-os-times` → "A" | nenhum | não | não se aplica | **nunca feita**: lote A2 do plano 098 (098:68). `recorte-todos-os-times` só aparece em `docs/analises/098-discovery.md` |
| 10 | 098:52, 53 | "esse cards sao de features, features podem ter mais de um time" (workflow 333) | nenhum | não | não se aplica | **nunca feita**: lote B2 do plano 098 (098:68) |
| 11 | 087:67 | K-213 D1, 4a, consulta só de leitura dos worklogs → "A" | PR 426 `a597d1423` | sim | não se aplica | `server/package.json:35` (`bm:d1-comment`) e `server/src/modulos/businessmap/apontamento/d1-comentario.ts:10`. A rodada com a chave fica com o dono |
| 12 | 087:70 | K-215, lista longa opção B, "A" nas três | **só em branches**: `feature/087-k215-tela` (`d47167f11`), `feature/087-k215-recorte` (`42af53348`), `fix/k215-e2e-lista-longa` (`35c349ce8`); sem merge na develop | **faltando** | **faltando** | `git branch -r --contains d47167f11` lista só as duas branches do GitHub. Review, QA e UX aprovados em 14/11 (087:188 e 189), PR não mesclado |
| 13 | 099:636 a 640 | Q-099-4 "A", Q-099-5a "A", Q-099-5b "A", Q-099-11 "A", Q-099-8 "A" (S1 pela matriz do PROC, unidade por prazo, parte sem dado nula) | PR 363 `d9f320123`, PR 408 `53009e73e`, PR 435 `34346485e`, PR 445 `90e550875`, PR 448 `c701c4230` | sim | sim | back `server/src/modulos/metricas/parte-sem-dado.ts:18`, `packages/metricas/src/acelerato/totalizadores.ts:21`; front `web/src/features/sustentacao/formatar.ts:8` |
| 14 | 099:642 | "mande a resposta B para ele" (O17 por sistema, causa raiz sem dado real) | PR 406 `a7fc5b4fb` | sim | pacote | `packages/metricas/src/acelerato/o17.ts:9` |
| 15 | 099:649; 105:799 | Q-099-6 "A"; O18 "Os dois" (pai e filho ou relacionado) | PR 461 `c145c18fb` | sim | pacote | `packages/metricas/src/businessmap/o18.ts:15` |
| 16 | 099:661, 381, 419 | Q-099-10 "B" (prazo nativo); Q-099-23 "A"; L13 "C" (meia-noite UTC) | PR 366 `3c34a63b8`, PR 451 `dcd1a3fbb` | sim | pacote | `server/src/modulos/businessmap/projetor.ts:293`, `packages/metricas/src/businessmap/o12.ts:17` e `:18`, `server/src/modulos/businessmap/normalizador.ts:194` |
| 17 | 099:662, 664; 105:793, 795, 797, 801 | "A Classe de valor vem por tag."; "Urgente, Prioritario, PrazoFixo e Padrao são as etiquetas"; "intengivel não é classe"; T2 "A" | PR 466 `0358e417e`, PR 474 `4ec9de5c6`, PR 477 `10e9630a7` | sim | pacote | `packages/contratos/src/comum.ts:83`, `server/src/modulos/businessmap/allow-list.ts:161`, `packages/contratos/src/origem.ts:34` |
| 18 | 099:384 | Decisão 12, matriz do PROC P1 a P5 → "C" | PR 363 `d9f320123`, PR 516 `e1c986332` (16/11) | sim | pacote | `packages/metricas/src/acelerato/s1.ts:36` |
| 19 | 099:386, 402 | "o dia tem 08:48"; Q-099-32 "A" (08:00-12:00 e 13:00-17:48) | PR 371 `73386f9af` | sim | pacote | `packages/metricas/src/acelerato/modelo.ts:127` |
| 20 | 099:401 | Decisão 25a, etapas D-7 com 8 h 48 e comando de reprojeção | PR 389 `76c1fe907` | sim | não se aplica | `server/src/modulos/acelerato/etapas-sinteticas.ts:9`, `server/package.json:24` (`ac:reprojetar-etapas`) |
| 21 | 099:402 | Q-099-33 "A", bug sem criticidade vira Sem severidade | PR 369 `7b2702025`, PR 443 `20364c921` | sim | pacote | `packages/contratos/src/schemas.ts:1116` |
| 22 | 099:387 | Decisão 14a, O26 pelas trocas de responsável → "A" | PR 480 `ba45668fe` (16/11) | sim | pacote | `packages/contratos/src/origem.ts:163` a `:170`: segue sem dado real até ter 12 semanas de histórico (decisão 2 de 16/11, E2.271). **Depende de dado** |
| 23 | 099:388 a 390; 105:788 a 790 | 15b, 16b, 17d → "B"; D2 P1 "B", P2 "A", P3 "A" (faixa Outro) | PR 452 `ad2433957`, PR 462 `2e02d5c6f`, PR 469 `4d89240da` | sim | pacote | `server/src/modulos/acelerato/listas-fechadas.ts:41`, `:42` e `:46`; `packages/contratos/src/comum.ts:173` (Outro) |
| 24 | 099:391 | Decisão 18b, S11 pela Avaliação de Problema → "B" | PR 476 `81d35af70`, PR 485 `71d256939` | sim | pacote | `packages/metricas/src/acelerato/modelo.ts:65`, `server/src/modulos/acelerato/listas-fechadas.ts:45` |
| 25 | 099:392 | Decisão 19b, S9 pelo Motivo de Pendência com de-para aprovado pelo dono → "B" | só o aviso: PR 501 `c829e4f07` (16/11) | aviso sim, de-para não | aviso sim | **depende de decisão**: o de-para não foi feito (não há "Motivo de Pendência" no código de `e35334516`). O aviso de campo não preenchido é da E2.271 |
| 26 | 099:393, 420 | Decisão 20 "A"; L23 "A" (ordem das etapas, Nova GMUD, To-Do a Aguardando Execução) | PR 452 `ad2433957` | sim | não se aplica | `docs/architecture/fontes/acelerato-dominio.json:373` |
| 27 | 099:413 | Decisão 30a, Catálogo com 62 e "N de 65 linhas" → "A" | PR 396 `a97701215`, PR 458 `1f9f2ae68` | sim | sim | `web/src/features/catalogo/CatalogoPage.tsx:5` (back e front) |
| 28 | 099:421 | L18 "B", sem alvos o S1 mostra sem dado real com o motivo | PR 445 `90e550875` | sim | pacote | `packages/contratos/src/origem.ts:139` (develop e homolog; `:137` no GitHub) |
| 29 | 099:423 | L24 "A", divisão por tamanho por tipo de demanda (K-359) | PR 450 `be03b1b13`, PR 459 `14d547507` | sim | sim | back `packages/metricas/src/businessmap/o8.ts:21`; front `web/src/features/complementares/fluxo.tsx:242` |
| 30 | 102:92 | 2a, PR 411 entra, K-328 sem Playwright e alerta do minimatch → "a" | PR 411 `09c8d2691`, PR 415 `a3ad43bd5` | sim | sim | back `server/package.json:64` (mariadb 3.5.5), `pnpm-workspace.yaml:26` (minimatch 11.0.8); front `web/package.json:25` (react-query ^5.107.1) |
| 31 | 102:93, 95 | K-309 5a "A" (proposta, o dono aplica); 6a "A" (aceita test/* e integracao/*) | PR 422 `5ceb50b29` (só documento) | documento sim, aplicação não | não se aplica | `docs/devops/102-k309-pre-push-proposto.md:8`. O `.githooks/pre-push` do back não recebeu a proposta (último commit nele: 2026-11-09, PR 270). **Depende do dono** rodar o comando de aplicar |
| 32 | 105:792, 794, 798, 800 | O15: "O bug e amarado como filho do card da demanda"; "A" (tabela coluna para fase) | PR 465 `157b50e02` | sim | pacote | `server/src/modulos/businessmap/fase-deteccao.ts:12` |
| 33 | 105:802 | K-354, "A" (cada chamado conta uma vez só) | PR 467 `77a936ec5` | sim | não se aplica | `server/src/modulos/acelerato/normalizador.ts:145` |
| 34 | 105:805, 806 | registro posterior, "A" e depois "B" (o campo não marca) | PR 464 `5fd71372f`, PR 468 `4d19dbc62` | sim | sim | `web/src/features/complementares/notas.ts:203` (`origin/develop`, `origin/homolog` e front) |

## Fora da tabela: ordens e decisões de processo, sem código

Recursos e paralelismo (097:241; 099:380, 409, 410; 104:44, 51 a 54); quem mescla e release (099:394, 395, 400, 404, 406, 408, 424; 102:90, 91; 103:32; 104:43, 55 a 57; 105:803, 804, 807 a 809); limpeza de branches do GitHub (104:45, 50); consultas rodadas pelo assistente (097:256, 259; 099:415, 416); confirmações em bloco (097:238, 240, 248; 099:398, 417, 422, 425, 426; 105:786); mínimo de pessoas 1c, "fica como está" (097:232). Nenhuma dessas linhas pede mudança de código. Sem fetch, a aplicação delas não foi conferida aqui.

## O que falta para chegar ao GitDev

1. **Main do front vazia** (`gitlab-front/main` = `8f50bab`, só `README.md`). Pede o PR `homolog` → `main` do front. Quem mescla é o dono (R-MAIN).
2. **B1 do 098** (linha 8): branch pronta nos dois remotos, sem merge. Entra pela fila depois da revalidação do A7 do QA.
3. **K-215** (linha 12): portado para nenhum dos dois repositórios. Precisa de PR no back (recorte) e no front (tela e e2e), a partir das branches do GitHub.
4. **Nunca feitas ou com decisão pendente:** linhas 3, 9, 10, 22, 25 e 31.
