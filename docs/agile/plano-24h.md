# Plano para fechar o backlog até 24h (E6.336 e E6.343, pedido 118)

Autor: agile-coach. 2026-11-27, 12:30 (refeito sobre o estado das 12:22). Só leitura: nenhum cartão movido, nada commitado, `KANBAN.md` intocado.
Bases (`medido`: `git fetch` fora do sandbox, depois `git log -1 --format='%h %cI' <ref>`): back `origin/develop` b1ce795ec (12:22:22), front `gitlab-front/develop` e281bff6 (12:18:22).
Disjunção (`medido`): `git diff --name-only <remoto>/develop...<branch>` de todas as branches `fix|feature|test|chore|docs/11[2-8]*` ainda não ancestrais da develop e sem `Merge branch '<nome>'` na develop, com commit desde 26/11 (back 26 branches, front 15; script em `scratchpad/e6343/abertas.sh`, `vivas.sh` e `colide.sh`). A lista de arquivos por branch foi cortada em 25 linhas: branch grande (K-791 tem 137 arquivos) pode esconder colisão, então o autor repete o `git diff --name-only` ao abrir.
Marca dos números (R-DECISAO): `medido` = comando citado; `estimado` = com a base; `não medido` = sem dado.

Resumo em 5 linhas (para o dono ler primeiro):
- Quadro no `KANBAN.md` das 12:10: Entrada 131, Em andamento 13, Code review 6, QA 1, Bloqueado 8 = 159 (`medido`: contagem das linhas `| K-` por seção). Ele está atrasado: 20 merges entraram na develop do back e 25 na do front desde as 09:00 (`medido`: `git log --since=2026-11-27T09:00 --merges`).
- Pelo menos 11 cartões de Entrada já têm o código na develop e só esperam o Jarvis atualizar o quadro (Parte 5a); outros 9 mudaram de condição porque o merge do qual dependiam caiu (Parte 1.2).
- Zerar o quadro até 24h não cabe só com cartão novo: o que mais destrava é fechar o que está em voo (Onda 0) e publicar o grupo de versão 0.9.2 (Parte 2).
- Onda 1, pronta para disparar: 3 pacotes no front e 2 no back/docs, 16 cartões, sem colisão com as branches abertas (1.1).
- Decisões do dono e DevOps: `/home/rodrigoisensee/pedidos-assistente/dono-devops-1220.md`, com 3 pontos a acrescentar (Parte 3).

---

## Parte 1. Ondas por dependência

Regras de toda onda (ordem do dono 27/11 09:20 e 12:15): no máximo 3 agentes com teste pesado ao mesmo tempo (pesado = pg, playwright, build do front, suíte completa, pronto); agente em teste leve roda vitest de até 3 arquivos, tsc de um pacote, eslint e prettier do diff. Cada pacote tem um autor, um repositório, uma branch e 1 commit por cartão; antes de abrir a branch, o autor repete `git diff --name-only <remoto>/develop...<branch aberta>` contra os arquivos do pacote e junta a develop atual antes de entregar. Worktree do front: remoto `gitlab-front`.

### 1.0 Onda 0, em voo: terminar antes de começar

Já entraram na develop desde a manhã (`medido`, `git log` das duas develops): FB (K-681), K-583, K-748, K-711, K-713 (só a base do S11), K-666, K-621 e K-670, K-705 L2, K-757 L1, K-794, K-672, K-642, K-618, K-758, K-762, K-673, K-767, K-555, K-634, K-561 (varredura de toque), K-744 e K-700/K-745.

O que continua em voo, em ordem de quantos cartões de Entrada esperam o merge (`estimado`: Obs "depois do X"):

| Ordem | Em voo (branch) | Autor | Estado em 12:22 | Destrava |
|---|---|---|---|---|
| 1 | K-600 modos, back `feature/113-k600-modo-back` e front `feature/113-k600-l5a-modo` e L5b1 a L5b3b | software-architect e react-frontend | Code review | K-739, K-743, K-759, K-760, K-786, K-793 |
| 2 | K-791 tipos com o nome real (`feature/113-tipos-nome-real`, 27 commits, 137 arquivos) | node-backend | Code review; última revisão 12:13 | K-630, K-636, K-667 |
| 3 | K-789 e K-790 regularidade B2 e B3 (`feature/113-regularidade-b2`) | node-backend | Code review | K-785 (arquivo `capacidade`) |
| 4 | K-603 E7 pelas fatias do T3, pacotes 0.10.0 (`fix/113-k603-e7-naturezas`) | ux-designer, node-backend | review e QA aprovados (E6.312, E6.313); merge da develop às 12:13 | K-772, K-751 (pin do front) |
| 5 | K-623b L1 contrato e biblioteca (`feature/113-k623b-l1`) | node-backend | aprovado na revalidação 12:19 (E6.337) | L2a, L2b, L3 |
| 6 | K-695 T7 sem projeto (`fix/118-k695-t7-sem-projeto`) | node-backend | 11 commits à frente, último 12:18 | K-703, K-704 |
| 7 | K-768 O7 período (`fix/118-k768-o7-periodo`) e K-750 (front) | node-backend e react-frontend | parados desde 02:28 e 02:03 | K-750 texto, K-772 |
| 8 | K-728 O4 Bug interno (`fix/118-k728-o4-bug-interno`) | node-backend | parada desde 26/11 18:32, 2 commits | K-755, K-746 |
| 9 | K-741 E5 portfólio (back e front) | node-backend | back parado desde 03:05 | K-772 |
| 10 | K-668 AP-PROJETO B2 (`fix/113-k668-ap-projeto-b2`) | node-backend | 18 commits, último 12:18 | K-731 |
| 11 | Front tático: K-756 T2 SLE, K-766 T7 singular, P12-5 textos, FD tático/estratégico | react-frontend | 4 branches abertas (11:41, 10:11, 08:48, 22:11) | K-769, K-770, K-771, K-676, K-677, K-697, K-675, K-729 |
| 12 | Front sustentação: FE (`fix/118-fe-sustentacao`) | react-frontend | parada desde 00:07 | K-749, K-709, K-710, K-716, K-780, K-632 |
| 13 | Servidor do varredor: PN-4 sust bases, PN-6, BA sustentação, K-738, K-679, 115-b1a, K-663 | node-backend | 7 branches abertas desde 26/11 | K-601, K-765, K-763, K-706, K-707, K-708, K-712, K-732 |

Gargalo (`medido`): 9 das 13 linhas esperam o `tech-lead` (review, merge, versão) ou o QA; 4 branches do back não têm commit há mais de 9 horas (K-768, K-728, K-741, PN-4). Isso é espera, não falta de trabalho: antes de cartão novo, a fila do `tech-lead` é o que mais rende.

### 1.1 Onda 1: dispare agora (sem dependência aberta, sem colisão com as 41 branches vivas)

Disjunção entre os pacotes da própria Onda 1 (`medido` pela lista de arquivos de cada um): F1, F2, F3, B1 e D1 não compartilham arquivo.

#### W1-F1 front-ancoras-e-toque (react-frontend, front): 3 cartões
Branch `fix/118-w1-ancoras-e-toque`, a partir de `gitlab-front/develop`. Um commit por cartão. Teste leve: vitest dos arquivos tocados, tsc do `web`, eslint e prettier do diff.

| Cartão | Entregar | Arquivos | Ainda vale (medido em `gitlab-front/develop`) |
|---|---|---|---|
| K-792 | Link "Abrir a aba Diária" do Resumo com 44 px sempre | `web/src/features/operacional/resumo/BlocoFluxo.tsx:146` | Sim, só o teste entrou (`BlocoFluxo.k792.test.tsx` checa a classe `alvo`); o código da :146 segue `alvo inline-flex items-center text-acento underline`, sem padding vertical como o link ao lado (:140, `py-1.5`). O autor confirma a causa antes de mudar |
| K-698 | Âncora `#mais-metricas` abre a seção | `web/src/features/complementares/MaisMetricas.tsx:58` e teste novo | Sim: `open={aberta}` sem ler `location.hash` |
| K-715 | Âncora do Resumo para o S1 abre o cartão recolhido | `web/src/features/operacional/resumo/BlocoSustentacao.tsx:74` e teste novo | Sim (`estimado`): `id="s1"` sem abrir o recolhido; a âncora do K-749 (outra, na sustentação) fica na Onda 2 |

#### W1-F2 front-filtros-fb (react-frontend, front): 3 cartões
Branch `fix/118-w1-filtros-fb`. Só `web/src/features/filtros/*`, sem colisão (`medido`, `colide.sh`: `features/filtros` e `useFiltros` livres; K-680 e FB já mesclados).

| Cartão | Entregar | Arquivos |
|---|---|---|
| K-761 | Recomendados do FB: três ramos de `destinoCartao` sem teste; aviso de equipe de outro setor no Estratégico | `web/src/features/filtros/*` e testes |
| K-781 | `useFiltros`/FB: `comAba` supõe `#` na URL; segmento único com chave não nula; casos de teste | `useFiltros` e testes |
| K-719 | Recuo de foco ao remover o último chip sem depender de seletores fora do componente | `ChipsFiltros.tsx` e teste |

#### W1-F3 front-selo-e-testes-o1 (react-frontend, front): 3 cartões
Branch `fix/118-w1-selo-unidade`. O K-748 (base da unidade no selo) já está na develop (6e6ffe0d).

| Cartão | Entregar | Arquivos |
|---|---|---|
| K-778 | `CelulaInsuficiente` e textos de amostra com a unidade da base, não "itens" fixo | `web/src/components/ui/AmostraInsuficiente.tsx`, `CelulaInsuficiente`, textos de `features/*` (colisão: livre em `colide.sh`) |
| K-779 | Passar `base.unidade` ao `AmostraInsuficiente` nos cartões de bugs, cards e demais | `features/*` com "itens" fixo; o autor lista os arquivos e confere o diff antes: é o de maior risco de colisão do pacote |
| K-782 | Teste do O1 sem limite: a frase aparece uma vez também com 48 equipes e com uma equipe (K-642 já na develop, 33e1c3a1) | teste do O1 em `web/src/features/operacional` |

Se o autor achar colisão do K-779 com a FD ou FE, tira o K-779 e o pacote segue com 2 cartões, com a exceção ao mínimo registrada pelo Jarvis.

#### W1-B1 server-e-pacotes-testes (node-backend, back): 3 cartões
Branch `test/118-w1-b1-testes-pequenos`. Só testes; teste leve: vitest do arquivo tocado. Os dois de `packages/*/src` não mudam contrato nem critério: entram sem bump próprio e o `tech-lead` decide se vão no grupo 0.9.3 (Parte 2).

| Cartão | Entregar | Arquivos | Ainda vale |
|---|---|---|---|
| K-580 | O17: o teste de rota afirma `semSistema > 0` e `soma(porSistema) + semSistema = base.n` no JSON bruto | `server/tests/metricas.test.ts` (livre desde que o PN-1 entrou, 10:06) | Sim, `medido`: `semSistema` na :259 a :268 do arquivo ainda só gera o caso |
| K-752 | O1: um time com limite no BusinessMap não usa o piso de 2 pessoas | `packages/metricas/src/businessmap/o1.piso-pessoas.test.ts` (o piso entrou com K-621, f0b1941fb) | Sim, o pré-requisito que faltava na manhã está na develop (`PISO_PESSOAS_POR_TIME` em `mapa.ts:186`) |
| K-746 | Herança da marca de critério do O4 pela `TENDENCIA_FLUXO` (`ORIGEM_DA_TENDENCIA`) e teste do filtro | teste novo em `packages/metricas/src/businessmap/` ao lado do `o4`, sem tocar `o4.ts` | `estimado`: `o4.ts` está na K-728; o teste é arquivo novo |

#### W1-D1 docs-runbook-e-qa (um commit por cartão; só `docs/**`; teste `pnpm run docs:check`): 3 cartões, autores distintos
Branch `docs/118-w1-d1-runbook-qa` no repositório do back. O K-634 saiu do pacote: já está na develop (8b82f0261).

| Cartão | Autor | Entregar | Arquivos |
|---|---|---|---|
| K-610 (só o runbook) | devops-engineer | `docs/devops/110-k211-verificacoes.md:51-54` na forma do CronJob (`node --import tsx src/entradas/...ts`), depois da resposta do pedido B3 ao DevOps | `docs/devops/110-k211-verificacoes.md` |
| K-585 (só a parte de `docs/`) | qa-engineer | Roteiros de QA vigentes que mandam rodar o fronteiras do e2e para BM x AC passam a citar `tools/fronteiras`, que entrou na develop (41156e049, K-577 L1) | roteiros em `docs/qa/*`; a linha do `package.json:16` fica fora (não é docs) |
| K-731 (só o desenho) | software-architect | `docs/architecture/113-k731-projeto-estrategico.md` e `docs/reviews/113-k731-projeto-estrategico.md`, que existem sem commit; a contagem de projetos espera o pedido B6 | os dois arquivos |

#### W1-Q qa-e2e (qa-engineer, back): fechar o que existe
`chore/118-p12-2` (K-645, K-646, K-647, K-559 no mesmo arquivo `.pg`, review E6.258 e QA E6.259); o P12-1 já está na develop (9476b5d07). Pesado (pg e e2e), um por vez, conta nos 3 agentes.

### 1.2 Onda 2: começa quando o merge da coluna "Espera" cair (pacotes de 3 a 8)

O autor repete o `git diff --name-only` na hora; arquivos conferidos contra as branches vivas das 12:22.

| Pacote | Autor, repo | Cartões | Espera (merge) | Arquivos principais |
|---|---|---|---|---|
| W2-F4 front-tatico | react-frontend, front | K-769, K-770, K-771, K-676, K-677, K-697, K-675 (7) | K-756, K-766, P12-5, FD | `CartaoT2.tsx`, `CartaoT4.tsx`, `CartaoT5.tsx`, `CartaoT7.tsx`, `tatico/notas.ts`, `catalogo-metricas.ts`, `tatico/*.test.tsx` |
| W2-F5 front-sustentacao | react-frontend, front | K-749, K-709, K-710, K-716, K-780, K-632 (só o teste do S10; a constante já está em `fraseDoMotivo.ts:54`) (6) | FE | `sustentacao.tsx`, `CartaoS1.tsx`, `VisaoGeralPage.tsx`, `sustentacao.test.tsx` |
| W2-F6 front-apontamento | react-frontend, front | K-739, K-786, K-793 (3) | K-600 L5 (todos os 5 lotes) | `apontamento/components/*`, `apontamento/api.ts`, mapa dia a dia |
| W2-F7 front-pacotes | react-frontend, front | K-772, K-751, K-616, K-630, K-753 (5) | pacotes 0.9.2 e 0.10.0 publicados (Parte 2), K-791 | `web/package.json` (hoje fixa 0.6.0), tipos locais do E5 e do O7, filtro de tipos |
| W2-F8 front-notas | react-frontend, front | K-648, K-787, K-602, K-640, K-638 (5) | K-568 notas (`feature/113-k568-notas`) e K-750 | `operacional/notas.ts`, `complementares/notas.ts`, `components/ui/foraDoRecorte.ts`, `termos.ts` |
| W2-B1 back-apontamento | node-backend, back | K-759, K-760, K-785 (3) | K-600 modos e K-789 | `server/src/modulos/apontamento/*`, `capacidade.ts` |
| W2-B2 back-tipos-e-limite | node-backend, back | K-667, K-636, K-601 (3); K-737 confere se o back já entregou o piso (K-621 e K-670 o ligaram; o aviso na tela é o K-751) | K-791 e PN-4 | `server/tests/*`, `packages/metricas/src/acelerato/*` |
| W2-B3 back-t7-e-reincidencia | node-backend, back | K-704, K-696, K-755, K-765 (4) | K-695, K-728, PN-6 | `t7.ts`, `o4.ts`, `o11.ts`, `t6.ts`, `o2.ts`, `o21.ts` |
| W2-B4 back-sust-bases | node-backend, back | K-706, K-707, K-708, K-712, K-732 (5) | PN-4 e BA sustentação | `s2.ts` a `s7.ts`, `criterios-acelerato` |

### 1.3 Onda 3: depois de decisão do dono, de dado ou de publicação

K-742, K-743, K-740, K-731 (código), K-729, K-693, K-694 e K-688 esperam trabalho do time ou cartão anterior (decisões já dadas em 26/11, ver o arquivo do Jarvis); K-623b L2a e L2b esperam o L0 do DevOps (B1); K-549 O26, K-627, K-754 e K-750 esperam o dono (Parte 3); K-529 e K-599 esperam o DevOps (Parte 4).

---

## Parte 2. Grupos por versão dos pacotes (`@metricas-dspd/contratos`, `metricas`, `mock`; ADR 0034)

Estado da develop do back (`medido`): `packages/contratos/package.json` em 0.9.2 desde o commit 49d44ea84 (12:03); 0.9.0 (c63a7b1fd, 10:00), 0.9.1 (8908826cf, 11:23).

| Grupo | Conteúdo | Estado |
|---|---|---|
| **0.9.2, em fechamento** | Já na develop: K-758 e K-762 (17f1ea7fd), K-711 (9f25e6033), K-705 L2 contrato (fa57d2c15), K-666 (327e6f953), K-621 e K-670 (f0b1941fb: view e limite por pessoa), K-713 base do S11 (1a180c7ff). Na fila de merge, com `packages/*/src`: K-695 T7, K-728 O4, K-768 O7, K-741 E5, K-738, K-679 | O commit de versão das 12:03 saiu antes de 5 destes (K-711, K-705 L2, K-666, K-621/K-670, K-713). O `tech-lead` decide: fechar a 0.9.2 com o que entrou e publicar, ou rebumpar para a 0.9.3 (`estimado`: o pipeline recusa publicar versão cujo conteúdo mudou depois do commit de versão; conferir no `forge-check`). Publicar libera W2-F7 (K-772, K-751, K-753) |
| **0.10.0 com o K-603** | `fix/113-k603-e7-naturezas`: contrato do E7 e do T3 pelas quatro fatias, `comum.ts`, `tambem.ts`, `e7.ts`, `t3.ts`, `criterios.ts` (commit a4530c918 "pacotes 0.10.0"); review E6.312 e QA E6.313 aprovados; o front (K-794) já entrou pela forma dupla (c61b95e0) e fecha sozinho depois | Pronto para promover quando a 0.9.2 for publicada: é a menor versão aditiva |
| **seguinte (0.11.0, `estimado`)** | K-623b L1 (`feature/113-k623b-l1`, contrato `etapas` do O15, `schemas.ts`, `o15.ts`, 12 arquivos de `packages/*`), aprovado em 12:19 | O desenho põe o L0 do DevOps (consultas k623b-a, b e c) antes do L2a; o L1 corre em paralelo e só depende de a 0.10.0 sair antes, para não brigar por `comum.ts` e `criterios.ts`. Depois do L1 publicado: L2a, L2b, L3 (CartaoO15) |
| Sem grupo | K-791 tipos com o nome real (36 arquivos de `packages/*`, em Code review) vai no grupo que sair depois do review dele (0.11.0 ou 0.10.1; decisão do `tech-lead`); K-773 (`origem.ts:190`) "junto com a próxima versão"; K-663 (marcador de amostra por alerta, contrato) segue a 0.10.0 | `estimado` |

---

## Parte 3. Decisões do dono

Está em `/home/rodrigoisensee/pedidos-assistente/dono-devops-1220.md` (Jarvis, 27/11 12:25): perguntas A1 a A8 (K-757 desde quando, K-754 horas vazias, K-750 O7 no período, K-627 diário por pessoa, P-705-5, P-K728-1, P-BD-2, K-549 O26), uma por vez. Falta nele (`medido` nas Obs do `KANBAN.md` e em `pacotes-docs.md`):

| # | Pergunta que falta | Cartão | Evidência |
|---|---|---|---|
| A9 | P-K510-1: o anúncio do leitor de tela da seção "Métricas complementares" fecha como está ou muda? | K-510 | `docs/agile/pacotes-docs.md` seção 2: "segue aberto com a pergunta P-K510-1" |
| A10 | P-112-RESTAURAR: o botão Restaurar das preferências aparece com só marcadores escondidos? | K-539 (A2) | Obs do cartão: "depende da P-112-RESTAURAR ao dono" |
| A11 | Liberar o webhook do BusinessMap (URL pública com TLS, payload real, F5 pronta)? | K-531 | Obs do cartão: "espera a liberação do dono"; plano 052:235 |

K-603 R1 deixou de esperar: o dono decidiu a forma `b` em 27/11 10:05 (Obs do K-794).

## Parte 4. DevOps e de fora

Está no mesmo arquivo (B1 a B8). Acrescento:
- B9: depois da publicação da 0.9.2 ou da 0.10.0, subir o back e conferir que a coleta passou à versão bm-f3/2 (B8 do arquivo do Jarvis) antes de ligar o K-757 L2; hoje o L1 está na develop (390452917, 12:11) mas a carga do bloqueio desde 01/01/2025 depende da resposta do A1.
- B10: o K-615 (primeiro toque depois do Apontamento, 550 por hora) pede "confirmar depois do destrave": o DevOps confirma, na homolog, quantos pedidos por hora o cliente do BusinessMap gastou na última noite, só contagem. Sem isso o cartão não se escreve (`não medido`: o limite real do gasto).

---

## Parte 5. Cartões que já não valem como estão, com a prova

### 5a. Já cumpridos na develop: avançam sem trabalho novo (o Jarvis move; "Pronto" só com a release do dono)

| Cartão | Prova (`medido`: `git log <develop> --format='%h %cI %s'`) |
|---|---|
| K-673 | front `2e28139e` 2026-11-27 10:13 "texto acessivel do KPI possivel erro com n = 1" |
| K-642 | front `33e1c3a1` 12:18 "O1 mostra a frase de sem limite uma vez só" (sobra o K-782) |
| K-672 | front `ba31cb5e` 12:14 "mapa dia a dia marca fim de semana e feriado com traço" (sobra o K-786) |
| K-794 | front `c61b95e0` 12:10 "E7 com as duas formas de natureza" |
| K-666 | back `327e6f953` 12:14 "capacidade marca parcialAte" (sobra o K-785) |
| K-621 e K-670 | back `f0b1941fb` 12:18 "view vw_pessoas_por_time e limite do O1 por pessoa ligado" |
| K-711 | back `9f25e6033` 12:06 "S12 recebe a extensão da reincidência como o S8" |
| K-555 | back `7e037c70b` 10:06 "hashesFixados cobre a guarda de linha que já traz hash" |
| K-634 (só o texto) | back `8b82f0261` 10:01 "K-634 O1 traz a regra de vários times" |
| K-767 | front `a1f9e807` 10:17 "timeout próprio de 120 s no SIS-ROB-03" |
| K-561 | front `e7176976` 10:09 "varredura de toque de 44 px inclui Resumo, estratégico, sustentação e apontamento" |
| K-542 e K-543 (Code review) | front `912ac832` e `d1c97bb8`, 22/11; esperam só a promoção, não trabalho |
| K-587 (QA) | front `62fcf9a7` 23/11 "número grande e o WIP de hoje" |

### 5b. Parcialmente cumpridos ou com a premissa mudada (corte, não fechamento)

| Cartão | O que mudou | Prova |
|---|---|---|
| K-632 | A constante `O12_INICIO_RESPONSABILIDADE` já é usada; sobra só o teste do S10 com prioridades vazias | `git grep -n O12_INICIO_RESPONSABILIDADE gitlab-front/develop -- web` acha `web/src/lib/fraseDoMotivo.ts:14` e `:54` |
| K-737 | O piso de 2 pessoas já foi ligado no servidor com o K-621 e o K-670; sobra o aviso na tela (K-751) e a confirmação do texto do cartão | `git grep -n PISO_PESSOAS_POR_TIME origin/develop`: `server/src/modulos/metricas/mapa.ts:186`; o commit `f0b1941fb` traz `o1.ts` +15 e `o1.piso-pessoas.test.ts` |
| K-556 | O comentário de `filho-lista.test.ts:10` já fala do helper `tests/fixtures/job-sinal.ts`; conferir se a detecção segue o helper antes de fechar (`estimado`: o texto está na develop, a prova do mutante não foi rodada aqui) | `git grep -n K-556 origin/develop -- server/tests/filho-lista.test.ts` |
| K-713 | Só a base do S11 entrou (K-713 e P-BD-2); sobram S10 e cabeçalho | `git show 1a180c7ff --stat` |
| K-585 | Destravado: o K-577 L1 entrou (`tools/fronteiras`, 41156e049); entra na W1-D1 | `git ls-tree origin/develop tools/` |
| K-792 | O teste entrou; a altura do alvo (causa no produto) ainda não | `BlocoFluxo.tsx:146` sem padding vertical |
| K-747 | Já fechado na triagem E6.46 (leitura trocada) | texto do cartão no `KANBAN.md` |
| K-702 | Fechado no K-668 B1 | `docs/agile/pacotes-docs.md`, seção 2 |

Não consegui provar, e por isso não proponho fechar: K-675 (`catalogo-metricas.ts:83` e `:177`, "acumulado do trimestre"), K-677 e K-697, que dependem de branches do tático ainda abertas.

---

## Parte 6. Onda 3: próximos pacotes pequenos da Entrada (E6.486, 27/11 ~16:10)

Autor: agile-coach. Pedido do dono de 27/11 15:35: pacotes de 1 a 3 cartões, mandados assim que prontos; bloqueados e o que depende do Acelerato ou da infraestrutura ficam de fora. Só leitura do quadro: nenhum cartão movido, nada commitado. Esta Parte substitui a leitura da 1.2 (onda 2) para os cartões que sobraram: W2-F4, F5, F7 (parte 1), F8 e F9 já entraram ou estão em Code review.

Bases (`medido`: `git fetch origin` e `git fetch gitlab-front` fora do sandbox, depois `git log -1 --format='%h %cI' <ref>`): back `origin/develop` 7bb073f68 (15:47:33), front `gitlab-front/develop` 83748836b (15:33:14). `KANBAN.md` das 15:55, Entrada com 102 cartões (`medido`: contagem de linhas K- da seção). Disjunção conferida só contra as branches vivas listadas abaixo; o autor repete `git diff --name-only <remoto>/develop...<branch viva>` ao abrir (a coluna "Arquivos" é `estimado` onde está marcado).

### 6.1 Fora desta onda, com o motivo

| Grupo | Cartões | Por quê (`medido`: ref e commit citados) |
|---|---|---|
| Cobertos pela W2-F9 (front `feature/118-w2-f9-recomendados`, 25 commits à frente, 15:52) | K-800, K-801, K-802, K-803 (parte), K-806, K-808, K-805 | ordem do dono no brief; os arquivos de `CartaoT2.tsx`, `tatico/notas.ts`, `sustentacao/notas.ts`, `complementares/sustentacao.tsx` e `fraseDoMotivo.ts` estão no diff dela (`git diff --name-only gitlab-front/develop...gitlab-front/feature/118-w2-f9-recomendados`) |
| Grupo 0.12.0 | K-600, K-768, K-623b (L1 a L3 e o K-799, mesmos arquivos), K-759, K-760, K-785, K-704, K-755, K-765, K-696 | ordem do dono no brief; K-750, K-797 e K-798 esperam o K-768 publicado |
| Aprovados, esperam o merge e a versão (branches no `origin`, `git rev-list --count origin/develop..<branch>`: 3 cada) | K-679 (`fix/118-k679-data-entrega`, review, QA e segurança no diff), K-738 e K-671 (`fix/118-k738-recorte-frente`), K-645, K-646, K-647 e K-559 (`chore/118-p12-2`, ainda não na develop) | revisão e QA já feitos; mexem em `packages/*/src` e vão ao grupo seguinte |
| Esperam código em voo | K-742 e K-743 (K-600 modos e W2-B1 `feature/118-w2-b1-apontamento`), K-739, K-786, K-793 (K-600 L5a a L5b3b, 6 branches no front), K-807 (W2-B1), K-809 (W2-B3 `feature/118-w2-b3-t7-reincidencia`), K-674 e K-746 (`t7.ts` e `o4.ts` do W2-B3), K-693 e K-694 (K-679), K-740 (K-679), K-703 (K-695 já está na develop, 3339008e9: pode entrar na W3-3 se o FD não o cobriu) | arquivos iguais ou dependência de merge |
| Esperam a publicação de pacote ou o K-757 | K-772 e K-798 (K-768 e K-741 não estão na develop), K-562 e K-579 (K-578 não está em nenhuma develop: `git log --grep=K-578` vazio), K-757 L2 a L4 (carga do bloqueio: B8 e B9 do DevOps, cota do K-615) | |
| Infraestrutura e Acelerato | K-557, K-599, K-615, K-722 (Bloqueado), K-529, K-211, K-531, K-777, K-776 (devops) | brief e item 5 do pedido |
| Outro papel (não é `node-backend` nem `react-frontend`) | K-665 (UX, preferências exibidas), K-669 (arquiteto e QA), K-668 B2b, K-617 só depois do aceite do arquiteto (entra na W3-9), K-804 (arquiteto), K-560 e K-146 (`tech-lead`), K-525 e K-585 (QA), K-549, K-577, K-757 | brief pede só os dois papéis |
| Governança WS1, WS4, WS6 | nenhum cartão aberto da Entrada é desta classe | `medido`: leitura da Entrada de 15:55 |

### 6.2 Cartões com o código já na develop (o Jarvis confere e move; não são trabalho novo)

| Cartão | Prova (`medido`: `git log <develop> --format='%h %cI %s'`) | O que sobra |
|---|---|---|
| K-698, K-792 | front `4ee59f957` e merge `1939dcf1d` (13:03) "ancoras e alvo de toque, onda 1" | nada além da conferência na homolog |
| K-715 | front `5622a89b3` (14:21) "ancora do S1 e textos do EI-SUST, grupo FE" | cartão está em Em andamento: fechar |
| K-677 | front `c9869ac25` (14:34) "T4 com sai 1" | nada |
| K-675 | mesmo commit `c9869ac25` | **sobra um trecho**: `git grep -n 'acumulado do trimestre' gitlab-front/develop -- web/src` ainda acha `web/src/content/catalogo-metricas.ts:83` (`estimado`: o :177 do cartão não aparece mais); vai na W3-3 |
| K-706 e K-712 | back `bc55451f5` (15:24) "grupo BA" | nada |

### 6.3 Pacotes (12), ordem de valor para o dono e de ficar pronto rápido

Regras da onda (ordem do dono de 15:35): no máximo 4 agentes com teste pesado ao mesmo tempo e a carga abaixo de 8; teste leve por padrão (vitest de até 3 arquivos, tsc de um pacote, eslint e prettier do diff). Antes de aprovar ou entregar, a branch junta a develop atual. Um autor por pacote, 1 commit por cartão. "Grupo" = mexe em `packages/*/src` e entra no próximo grupo de versão (Parte 2).

| # | Pacote | Papel, repo | Cartões | Arquivos prováveis | Dependência | Grupo de versão |
|---|---|---|---|---|---|---|
| W3-1 | back-visao-geral | node-backend, back | K-686 (0% dentro do limite sem limite), K-734 (Estratégico como Sem dado real com E1, E4, E5, E9 e EI-FL3 com dado) | `server/src/modulos/metricas/mapa.ts`, `parte-sem-dado.ts` e o cálculo da Visão geral em `packages/metricas/src` (`estimado`: o `git grep` por `dentro do limite` só achou teste; o autor localiza pelo teste `qa-k592-l6-semaforo.test.ts:247`); a metade web de cada um vira cartão `[ajuste]` no front depois | nenhuma; conferir que K-663 (já na develop, fd7bf1b04) não colide | sim, se mexer em `packages/*/src` |
| W3-2 | back-sust-bases | node-backend, back | K-708 (bases de S2 e S4 não fecham em 12 meses), K-732 (S3 diz 113 abertos mas são 179) | `packages/metricas/src/acelerato/s2.ts`, `s3.ts`, `s4.ts` (existem, `git ls-tree`), `server/src/modulos/referencia/criterios-acelerato*` | PN-4 e BA já na develop (3cb6de5a0, bc55451f5); K-757 L2 a L4 não colide hoje (não há branch) | sim |
| W3-3 | front-tatico-2 | react-frontend, front | K-771 (T2 mostra prazo e semáforo abaixo de 20), K-676 (testes do texto do T5 e do chip do T7), K-675 (resíduo do `catalogo-metricas.ts:83`) | `web/src/features/tatico/components/CartaoT2.tsx`, `tatico/tatico.test.tsx`, `web/src/content/catalogo-metricas.ts` | **espera o merge do W2-F9** (mesmos `CartaoT2.tsx` e `tatico.test.tsx`); K-756 já na develop (0d95ebfc2); `sleAmostraPequena` não aparece em `web/src` (`git grep`), então o K-771 ainda vale | não |
| W3-4 | front-amostra-lote2 | react-frontend, front | K-639 (amostra insuficiente que sobra) | `web/src/components/ui/SeletorLocal.tsx`, `web/src/components/charts/SerieLinhas.tsx`, `web/src/features/complementares/sustentacao.tsx` | **espera o W2-F9** (`complementares/sustentacao.tsx`); K-640 e K-602 só no que não pede regra (E6.484) | não |
| W3-5 | front-sust-textos | react-frontend, front | K-716 (o S7 ainda diz "todas as naturezas": `CartaoS7.tsx:127`), K-714 (filtro de equipe com 13 de 16 vazias: confirmar se é dado ou tela) | `web/src/features/sustentacao/components/CartaoS7.tsx`, `sustentacao/notas.ts`, `sustentacao/ramos.test.tsx` | **espera o W2-F9** (`sustentacao/notas.ts`, `comuns.tsx`); se o K-714 for só dado, vira nota ao dono e sai | não |
| W3-6 | back-testes-recomendados | node-backend, back | K-795 (`.pg` do projetor: card que era projeto vira NULL), K-796 (cast `as Granularidade` em `testing.ts:103`), K-788 (teto de 20 s do teste e comentário do `preparar-versao.pg`) | `server/tests/pg/*projetor*`, `testing.ts`, `server/tests/*preparar-versao*` (`estimado`) | K-731 código na develop (3949eba3e, 13:54), K-701 na develop (3b6fb3dfa) | não (só testes) |
| W3-7 | back-tipos-e-acelerato | node-backend, back | K-667 (teste do §5 dos tipos contra o pacote 0.6.0), K-636 (testes do AP-TIPO com nome real e do hash), K-601 (recomendados do K-597) | `server/tests/*`, `packages/metricas/src/acelerato/*` | K-791 na develop (a2ff06962) e K-597 na develop (1a683d283); fica fora do W2-B1 e do W2-B3 por arquivo | sim, só o K-601 |
| W3-8 | back-contratos-pequenos | node-backend, back | K-773 (motivo do O26 e `O26_INICIO_HISTORICO_RESPONSAVEIS`, `origem.ts:189` e `:196`), K-775 (guarda de campo de pessoa só olha o nome no OpenAPI; avaliar lista revisada ou tipo) | `packages/contratos/src/origem.ts`, o teste da guarda de pessoa do contrato | **parecer de segurança obrigatório no K-775** (regra de campo de pessoa); versão fecha com o grupo seguinte | sim |
| W3-9 | back-setor-e-guardas | node-backend, back | K-617 (regex do centro de custo aceita 0 e 0000000000), K-556 (guarda de processo filho só textual) | `server/src/modulos/referencia/setor.ts:11` (`git ls-tree`), `server/tests/filho-lista.test.ts` | K-617 só depois do aceite do arquiteto sobre `^[1-9]\d{0,9}$`; conferir que `fix/113-k600-modo-back` não toca `setor.ts` | não |
| W3-10 | front-legendas-e-rampa | react-frontend, front | K-783 (legendas das tabelas L4a2 e L4b, UX E2.32), K-629 (tokens de rampa para o O8) | `web/src/features/tatico` e `estrategico` (tabelas), `web/src/styles/tokens.css`, `web/src/lib/tema.ts` (`estimado`) | L4b já na develop (06c86eccd); K-629 confere a K-605 (L-lotes de gráficos em Em andamento) antes de abrir; os dois cartões não compartilham arquivo | não |
| W3-11 | front-prefs-e-e2e | react-frontend, front | K-539 só o A1 (aviso dos marcadores escondidos vira link para `/preferencias`), K-575 (e2e: EST-02 fixa 3 de 20 e SIS-ROB-03) | `web/src/features/preferencias/FaixaOcultas.tsx`, `e2e/tests/b12-fluxo.spec.ts` | K-572 na develop (39771fd0a); o A2 do K-539 espera a P-112-RESTAURAR (pergunta 5 abaixo); o e2e é pesado e conta nos 4 | não |
| W3-12 | front-tipos-nome-real | react-frontend, front | K-630 (codec do filtro com id e nome de `opcoes.tipos`, legendas e cores com tipos em número variável) | `web/src/features/filtros/codec.ts`, `web/src/lib/*cores*`, `web/package.json` (pin) | back dos tipos na develop (a2ff06962, chave `BM_TIPOS_NOME_REAL` desligada); **pacotes 0.11.0 publicados** (de95c24d9 na develop, publicação com o `tech-lead`); W2-F9 mexe em `filtros/codec.test.ts` | não |

Corte pelo teto de 12 pacotes (ficam para a próxima onda): K-533 (fatias F4, F12 e F14 do K-074, `docs/ux/110-k074-k075-fatias.md`, com o K-075 guarda-chuva), K-784 (espera `feature/114-l1-linhas-visiveis`, 17 commits à frente), K-573 (K-234 L4 na fila), K-754 (pergunta) e os demais da Entrada sem pacote.

Ordem sugerida de disparo (com até 4 pesados juntos): W3-1, W3-2, W3-6 e W3-7 já; W3-8, W3-9, W3-10 e W3-11 quando houver vaga; W3-3, W3-4, W3-5 e W3-12 assim que o W2-F9 mesclar (o review dele e a promoção ficam com o `tech-lead`).

### 6.4 Perguntas ao dono (decisão ainda não tomada), uma linha cada

1. K-754: com a view de horas vazia (coleta parada), o time sem limite no BusinessMap conta como 0 pessoas, ou como desconhecido e fica sem o aviso de menos de 2 pessoas?
2. K-797: a meta do O7 passa a falar dos meses mostrados (o back soma o período exibido) ou fica no trimestre?
3. K-627: o apontamento diário por pessoa fere a regra de não avaliar pessoa; o dono aceita a alternativa por equipe e setor, sem nomes (pergunta 37)?
4. K-549: respostas às perguntas P1 a P3 do plano do O26 (`docs/architecture/112-k546-o26-plano.md`), para o código sair em dezembro, antes de 01/02/2027.
5. K-539 A2 (P-112-RESTAURAR): o botão Restaurar das preferências aparece quando só há marcadores escondidos?
6. K-510 (P-K510-1): o anúncio do leitor de tela da seção "Métricas complementares" fecha como está ou muda?
7. K-531: libera o webhook do BusinessMap (URL pública com TLS, payload real, F5 pronta)? (infraestrutura; sai da onda)
8. K-714 (dentro do W3-5): se as 13 de 16 equipes vazias forem dado do Acelerato e não defeito da tela, o dono quer esconder as equipes sem chamado no filtro?

As perguntas 3, 4 e 7 já estão na Parte 3 ou em `/home/rodrigoisensee/pedidos-assistente/dono-devops-1220.md`; a 8 é nova (`estimado`: não conferi o arquivo do Jarvis item a item).

## Parte 7. Onda 4: pacotes pequenos que podem começar já (E6.554, 27/11 ~17:25)

Autor: agile-coach. Ordens do dono: 15:35 (pacotes de 1 a 3 cartões, mandados assim que prontos), 17:03 (pelo menos 12 agentes, zerar o backlog até as 03h) e 17:07 (WSL com 16 processadores e 18 GB: até 6 testes pesados com carga abaixo de 12 e MemAvailable de 4 GB ou mais; leitura, docs e review não contam; abaixo de 2 GB livres segura os pesados). A 17:07 substitui o "até 4 e carga abaixo de 8" da 15:35 e do brief; teste leve por padrão continua. Só leitura do código; o quadro foi atualizado nesta etapa (`KANBAN.md` das 17:20).

Bases (`medido`: `git fetch origin` e `git fetch gitlab-front` fora do sandbox, depois `git log -1 --format='%h %cI' <ref>`): back `origin/develop` 99841bfc2 (17:12:05), front `gitlab-front/develop` b94f4474a (17:14:14); homologs: back e3ebf8f5b (17:13:07) e front 7356464a2 (16:50:06). Dependências conferidas por `git log <ref> --oneline --grep=<K-NNN>`; a coluna "Arquivos" é `estimado` (`git ls-tree -r --name-only <ref>`: os arquivos existem; o autor repete `git diff --name-only <remoto>/develop...<branch viva>` ao abrir).

### 7.1 Em curso ou aprovado esperando versão (fora da onda 4)

W3-8 (K-773, K-775), W3-10 (K-783, K-629), W3-11 (K-539, K-575), W3-12 (K-630, K-636 front), grupo 0.13.0 (W3-1, W3-2, W3-6, W3-7, K-754, B1a e a revalidação E6.546), tela do K-600 (E6.538, revalidação E6.547), tendência da Sustentação pela 11a (K-639, com o K-811), K-750 (E6.539), K-627 (discovery e docs), W3-9 (K-617, K-556, em review). Aprovados que esperam o merge (`medido`: `git log origin/develop --grep` vazio para K-645, K-646, K-647, K-559, K-738, K-671 e K-679): ficam fora porque já têm autor e branch; K-693, K-694 e K-740 vêm depois do K-679.

### 7.2 Pacotes (15), com papel, repositório, arquivos prováveis e grupo de versão

Um autor por pacote, 1 commit por cartão, branch junta a develop antes de entregar. "Grupo" = mexe em `packages/*/src` e entra no grupo seguinte ao 0.13.0 (Parte 2). Peso: L = só vitest de até 3 arquivos, tsc e eslint do diff (não conta nos 6 pesados); P = pede suíte pg ou e2e (conta).

| # | Pacote | Papel, repo | Cartões | Arquivos prováveis (`estimado`) | Dependência conferida | Grupo | Peso |
|---|---|---|---|---|---|---|---|
| W4-1 | back-testes-w2 | node-backend, back | K-807 (A1 do review do W2-B1), K-809 (A2 e A3 do QA do W2-B3: testes e cobertura de K-704, K-755, K-765) | `server/tests/*apontamento*`, `packages/metricas/src/businessmap/*t7*`, `o11`, `t6` (testes) | W2-B1 e W2-B3 na develop com a 0.12.0 (!328 6c8f36fc) | não | L |
| W4-2 | back-testes-k623b-o4 | node-backend, back | K-799 (A1 e A2 do K-623b L2a e L2b), K-746 (herança da marca de critério do O4 e filtro de sistema em T7, T9 e EI_FL2) | `server/tests/pg/projetor-businessmap*`, `packages/metricas/src/businessmap/*` (testes) | K-623b na develop (0.12.0); K-746 parcial na homolog (466401c3b): conferir o que sobra antes | não | P (pg) |
| W4-3 | back-varredura-testes | node-backend, back | K-645, K-646, K-647 (recomendados do L3b da varredura) | `packages/metricas/src/businessmap/varredura.test.ts`, `server/src/entradas/varredura-businessmap.ts` | **o merge do L3b** (`chore/118-p12-2`, fora da develop); sem ele o pacote espera; K-559 entra depois nos mesmos arquivos | não | L |
| W4-4 | back-piso-pessoas | node-backend, back | K-737 (time com menos de 2 pessoas sem limite no O1, com aviso; `PISO_PESSOAS_POR_TIME = 2`) | `packages/metricas/src/businessmap/o1.piso-pessoas.test.ts` e o `o1` ao lado | K-621 na develop (0.9.1); decisão do dono P-K621-1 = 1a já tomada | sim | L |
| W4-5 | back-apontamento-equipe | node-backend, back | K-743 (por equipe só horas apontadas; capacidade e utilização só no consolidado e no setor); K-742 só depois de conferir o B2b do K-668 | `packages/metricas/src/businessmap/apontamento/capacidade.ts`, `server/src/modulos/apontamento/*` | K-600 modos na develop (0.12.0); decisão P-118-A = 1a tomada; K-668 B1 e B2 na homolog, B2b é do arquiteto | sim | P (pg) |
| W4-6 | front-tatico-t2 | react-frontend, front | K-771 (T2 mostra prazo e semáforo abaixo de 20), K-808 (A1 a A4 da UX do W2-F9), K-815 (A1 do QA do W2-F9) | `web/src/features/tatico/components/CartaoT2.tsx`, `tatico/notas.ts`, `tatico/tatico.test.tsx` | W2-F9 mesclado (!221, 16:01); K-756 na develop | não | L |
| W4-7 | front-sust-textos | react-frontend, front | K-716 (S7 diz todas as naturezas), K-803 (A1 a A8 da UX do W2-F8), K-805 (A2 do QA do W2-F8) | `web/src/features/sustentacao/components/CartaoS7.tsx`, `sustentacao/notas.ts`, `sustentacao/notas.test.ts` | W2-F8 na homolog do front (deploy 9738); conferir o diff da branch da tendência pela 11a (K-639), mesma pasta | não | L |
| W4-8 | front-w2f5-w2f7-testes | react-frontend, front | K-801 (A9 a A11 da UX do W2-F7 parte 1), K-802 (A3 a A5 do review), K-806 (teste da linha que zera o anterior no W2-F5) | `web/src/lib/fraseDoMotivo.test.ts`, os arquivos de `docs/ux/revisoes/118-w2f7-parte1.md` e `118-w2f5.md` | W2-F5 e W2-F7 parte 1 na develop do front | não | L |
| W4-9 | front-estrategico-rotulos | react-frontend, front | K-736 (rótulos de projetos abertos inconsistentes), K-703 (Os 10 maiores somam 61 de 64 inclui Sem projeto) | `web/src/features/visao-geral/VisaoGeralPage.tsx`, `web/src/features/tatico/components/CartaoT7.tsx` | K-695 na develop (3339008e9); K-734 front fica com o W3-1 | não | L |
| W4-10 | front-tatico-t5-t9 | react-frontend, front | K-676 (testes do texto do T5 e do chip do T7), K-729 (escopo crescido na Visão geral e no T9, só texto; decisão P-S2-1 = 1a) | `web/src/features/tatico/components/CartaoT5.tsx`, `CartaoT9.tsx`, `tatico/tatico.test.tsx` | entra depois do W4-6 no `tatico.test.tsx` (mesmo arquivo); ou o autor do W4-6 leva o K-676 | não | L |
| W4-11 | front-apontamento-mock | react-frontend, front | K-793 (modo mock sem /api/apontamento), K-786 (mapa dia a dia: aria-hidden e traço no dia vazio) | `web/src/features/apontamento/api.ts`, `mapa-diario*.test.tsx`, fonte do mock | K-672 na develop do front (`git log gitlab-front/develop --grep=K-672`: 2); a tela do K-600 mexe em `apontamento/`: juntar a develop antes | não | P (e2e depois do mock) |
| W4-12 | front-amostra-unidade | react-frontend, front | K-778 (CelulaInsuficiente e textos de amostra com itens fixo), K-779 (AmostraInsuficiente sem base.unidade) | `web/src/components/ui/AmostraInsuficiente.tsx`, `web/src/features/*/` com `itens` fixo | K-748 na develop do front (2 commits) | não | L |
| W4-13 | devops-ferramentas | devops-engineer, back e front | K-776 (pre-push conta arquivo não rastreado como sujeira), K-777 (`web/.gitignore` sem `node_modules` sem barra) | `.githooks/pre-push`, `scripts/pre-push.test.sh`, `web/.gitignore` | K-700 e K-745 na develop do back; K-744 na do front (2 commits em cada) | não | L |
| W4-14 | arquiteto-decisoes-pequenas | software-architect | K-804 (o SLE de 17/11 respeitou os 60 dias e os 20 itens do T6.2 e do TA-16?), K-800 (frase do motivo calculada na base: desenho) | `docs/architecture/118-*`, leitura de `fraseDoMotivo.ts` e do T6.2 do briefing | nenhuma; o K-800 gera cartão de back e de front depois | não | L (leitura) |
| W4-15 | ux-preferencias-exibidas | ux-designer | K-665 (escolher, por métrica ativa, se fica exibida ou vai a Métricas complementares): discovery e protótipo para o dono validar | `docs/ux/*`, protótipo | o pedido 117 B1 e B2 não cobrem a escolha (Obs. do cartão); sem dependência de código | não | L |

Pronto para disparar sem dado novo do dono: todos. Ordem de valor e de ficar pronto rápido: W4-6, W4-7, W4-4, W4-1, W4-12 e W4-13 primeiro (só teste leve); W4-2, W4-5 e W4-11 pedem pg ou e2e (conta nos 6 pesados). Corte pelo teto de 15 (ficam para a onda 5): K-620 front (o back saiu em 172973a01; falta o componente único "Ver os cards"), K-772 (só depois do K-750, que mexe nos tipos do O7), K-814 e K-812 (esperam o grupo 0.13.0), K-813 e K-811 (junto com K-714 e K-639), K-641, K-784 (espera `feature/114-l1-linhas-visiveis`), K-533 (F4, F12, F14), K-559 (depois do W4-3), K-742 (depois do K-668 B2b), K-525 e K-560.

### 7.3 Perguntas ao dono ainda sem decisão (conferidas contra as `DECISÃO DO DONO` de 27/11 do pedido 118)

Já respondidas e por isso fora desta lista (`medido`: `grep` das linhas `DECISÃO DO DONO` de 27/11): K-758 = a e K-762 = a (10:05), K-757 = b, K-754 = a e K-750 = a (respostas de 12:30 registradas às 16:05), K-734 = a (16:11), K-714 = b (16:13), K-627 nomes = b (16:21) e o diário por pessoa (pedido 113, 16:02), K-603 R1 = b. Os itens 1, 2, 3 e 8 da Parte 6.4 caem por isso.

| # | Pergunta | Cartão | Evidência |
|---|---|---|---|
| D-1 | P1 a P3 do plano do O26 (`docs/architecture/112-k546-o26-plano.md`), para o código sair em dezembro, antes de 01/02/2027 | K-549 | Obs. do cartão; `grep K-549` no pedido 118: 0 linhas de decisão |
| D-2 | P-K510-1: o anúncio do leitor de tela da seção Métricas complementares fecha como está ou muda? | K-510 | 1 linha no pedido, nenhuma `DECISÃO DO DONO` |
| D-3 | P-112-RESTAURAR: o botão Restaurar das preferências aparece com só marcadores escondidos? Só o A2 do K-539 espera; o A1 está no W3-11 | K-539 | Obs. do cartão; nenhuma decisão |
| D-4 | Liberar o webhook do BusinessMap (URL pública com TLS, payload real, F5 pronta)? Infraestrutura, fora da onda | K-531 | 1 linha, nenhuma decisão |
| D-5 | Desligar o Dependabot e os workflows no GitHub ou levar o Dependabot ao GitLab; e fechar os PRs #549 e #557 (a permissão negou ao time; comandos entregues ao dono) | PRs do GitHub | Histórico do 118 de 16:03 e 16:07 |
| D-6 | K-627: D-1 do desenho (faixas de 4 h e 8 h com jornada de 8 h 48, recomendação a) e as quatro perguntas da UX em `docs/ux/118-k627-visao-diaria.md` que ainda não foram feitas, uma por vez | K-627 | Histórico de 16:14 e 16:18; só o onde aparece o nome foi respondido (b) |
| D-7 | K-797: a decisão A3 do K-750 (= a, O7 segue o período escolhido) já cobre o cartão? Se sim, o K-797 fecha com o K-768 na homolog (sem pergunta nova); confirmar na revisão | K-797 | `DECISÃO DO DONO` das 16:05 (A3 K-750 = a); K-768 em Pronto |

As decisões de produto novas não pedem o dono para começar nenhum dos 15 pacotes.

---

## Provas
PQ-1 (arquivo): `test -e /home/rodrigoisensee/Metricas/MetricasDSPD/package.json` (rc 0, ver o relatório).
Medições: `git fetch origin` e `git fetch gitlab-front`; `git log -1 --format='%h %cI'` nas duas develops (b1ce795ec e e281bff6); `git log --since=2026-11-27T09:00 --format='%h %cI %s'` nas duas; `git diff --name-only <remoto>/develop...<branch>` pelos scripts `abertas.sh`, `vivas.sh`, `colide.sh` em `/tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/e6343/`.

## Melhoria vista
O `KANBAN.md` ficou 12 minutos atrás da develop (atualizado 12:10; 4 merges às 12:14 a 12:22) e ainda traz 11 cartões cujo código já está nela (5a): sem leitura de `git log` por cartão no movimento, a contagem de Entrada (131) superestima o que falta. Classe de `R-DECISAO`: processo, `projeto`; sem proposta aberta, só candidata para a retrospectiva.
