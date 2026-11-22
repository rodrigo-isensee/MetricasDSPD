---
titulo: Triagem do backlog inteiro para a meta de zerar até segunda 23/11 às 09:00 (E1.150, pedido 112)
data: 2026-11-21
autor: agile-coach
pedido: 112-prontos-e-recomendados
---

# Triagem do backlog para a meta de segunda 09:00 (E1.150)

Nada foi movido nem editado no `KANBAN.md`: o Jarvis move. Teto mantido pelo dono: 12 frentes abertas. Janela: de sábado 21/11 por volta de 21:30 até segunda 09:00, cerca de 11 h 30 min.

## Bases e marca de medida (R-DECISAO)

- **Quadro:** `KANBAN.md` do checkout principal, 79 cartões fora de Pronto (70 em Entrada, 1 em Pronto para fazer, 3 em Em andamento, 5 em Bloqueado). `medido`: `grep -o '^| K-[0-9]*'` por seção.
- **Back:** `origin/develop` local, ponta `6835381c` (2026-11-21 21:07, merge do K-502). `medido` com `git grep -n <termo> origin/develop -- <caminho>` e `git log origin/develop --oneline -i --grep=<K-id>`. Sem fetch (regra). A ponta é mais nova que a da auditoria E1.79 (`da6fc4b1`): K-471, K-476, K-501, K-502, K-508 (só a especificação) e K-510 (só a especificação) entraram depois dela.
- **Front:** `gitlab-front/develop`, ponta `b37587f` (2026-11-21 20:33), lida em `/home/rodrigoisensee/MetricasDSPD-wt/front` com `git log gitlab-front/develop --grep=<K-id>`. É mais nova que a `17b3aa2` da auditoria. Sem fetch: quem puder confira se passou da `b37587f`.
- **Ramos:** `git rev-list --count origin/develop..refs/heads/<ramo>` e o Histórico do pedido 112 (linhas citadas). O que o Histórico diz "aprovado, lote pedido" conta como feito em ramo, não como entregue.
- **Limite honesto:** para os cartões antigos (K-075 a K-405) a prova é por busca do ID e de símbolo, não por leitura de cada cartão. Onde a prova é só "não achei", a coluna diz "não conferido". Nada aqui é inferência de regra de negócio.

## Resumo

| Classe | Cartões | Quantidade |
|---|---|---|
| A-fila: feito em ramo (review e QA aprovados ou em volta), falta integrar; colide com a fila por definição | K-452, K-460, K-461, K-474, K-496 (web), K-498, K-503, K-504, K-505, K-507, K-508, K-509 | 12 |
| A-novo: o time faz sem o dono e sem o DevOps, ainda por fazer | 34 (seção 2) | 34 |
| B: depende do dono ou do DevOps, vai para Bloqueado com a ação escrita | 21 (seção 3) | 21 |
| C: já entregue, duplicado ou superado, com prova | K-141, K-197, K-212, K-226, K-233, K-374, K-433, K-436, K-446, K-476, K-501, K-502 | 12 |
| **Total** | | **79** |

Efeito esperado no quadro: 12 cartões saem por prova (C), 21 passam a Bloqueado com ação do dono ou do DevOps, e 46 ficam para o time. Com a meta "zerar", o que a classe B não deixa fechar até segunda é do dono, não do time; isso precisa estar dito a ele (seção 5).

Observação: as linhas K-226 e K-233 são duplicadas de K-492 (mesma lacuna do `format:check`); mantenha K-492 e feche as duas.

## 1. Classe A-fila (12): feito, integrar na ordem do corte por arquivo

Ação do tech-lead (mescla em `develop`). "Ramo" = ramo local à frente da `origin/develop` (`medido`, `rev-list --count`).

| Cartão | Estado e prova | Arquivos | Fila de integração | Tam. restante |
|---|---|---|---|---|
| K-452 | ramo `chore/112-k452-vitest-isolate` (4 à frente); review delta aprovado `b36f9045` (Histórico 112, 16:34); `git grep isolate origin/develop -- web/vite.config.ts` vazio | `web/vite.config.ts` | é da fila | P (integrar) |
| K-460 | ramo `fix/112-k460-s12-sem-sistema` (4); review delta aprovado `9158b3d6` (Histórico 112, 16:49); `git grep semSistema origin/develop -- packages/contratos/src/schemas.ts` vazio | `packages/contratos/src/schemas.ts`, `packages/metricas/src/acelerato/s12.ts`, `docs/api/openapi.json`, `docs/contratos/metricas/{O17,S12}.md`, `server/tests/metricas.test.ts` | é da fila; gate para K-513, K-485, K-501 (impl) e K-464 | P (integrar) |
| K-461 | ramo `fix/112-k461-lista-real`; review e QA aprovados em `d46f5b26` (Histórico 112, 18:05 e 18:11) | `server/tests/qa-f6-painel.test.ts`, `server/tests/painel-real-f6.pg.test.ts` | é da fila | P |
| K-474 | ramo `docs/112-k474-recomendados`; delta do review aprovado `31f3b0ee` (Histórico 112, 16:36), com a ordem "depois do K-502", e o K-502 já entrou (`cfe7c72a`, merge `6835381c`): **destravado** | `docs/architecture/112-k174-docs-contratos-carga.md`, `112-k274-todos-os-times.md`, `110-k174-plano-calendario.md` | é da fila | P |
| K-503 | mesmo ramo do K-474 (volta do devops `31f3b0ee`); `git ls-tree origin/develop` sem `docs/devops/112-k503-papel-t0.md` | `docs/devops/112-k503-papel-t0.md` | integra com K-474 | P |
| K-505 | mesmo ramo do K-474; E1.88 feita, a linha da condição 2 diz "necessária" (Histórico 112, 10:50); review junto do K-474 | `docs/architecture/112-k174-docs-contratos-carga.md` | integra com K-474 | P |
| K-496 (web) | front já na develop do front: `31045ea`, merge `b37587f`; falta o web do back: ramo `fix/111-k496-web-corte-rotulo` (2 à frente) | `web/src/features/complementares/rotulos-o14.ts`, `web/src/components/charts/Barras.tsx` | é da fila; o `Barras.tsx` também é tocado pelo ramo dos gráficos do front, repositório distinto, sem colisão de arquivo | P |
| K-498 | ramo `fix/112-k498-hashes-completos` (2); review aprovado `8b161e3c` (Histórico 112, 18:19) | `packages/mock/src/hashesFixados.test.ts` | é da fila; K-517 vem depois | P |
| K-507 e K-509 | ramo `docs/112-k507-k509-planos`; review aprovado `fcbb4bc4` sem achados, lote pedido (Histórico 112, 20:56); `git grep 'grants.ts:113' origin/develop -- docs/architecture/110-plano-taticas-estrategicas.md` ainda acha na linha 232 | `docs/architecture/110-plano-taticas-estrategicas.md` e o documento de política de contratos do K-509 (não conferi o caminho) | é da fila; K-519 empilha neste ramo | P |
| K-508 | spec na develop (`bf2e3c86`); implementação em `fix/112-k508-motivo-visao-geral-impl` (2): review `9c8bd3b4` aprovado, QA aprovado, três portões verdes, lote pedido (Histórico 112, 20:59 e 21:03) | `web/src/features/visao-geral/VisaoGeralPage.tsx`, teste do K-453 | é da fila; K-515 vem depois | P |
| K-504 | ramo `fix/112-k446-web-desfazer` (5 à frente); volta única E1.115 em curso (Histórico 112, 16:36). `git grep MS_AVISO origin/develop -- web/src` ainda acha em `ProvedorPainelPreferencias.tsx:27` | `web/src/features/preferencias/ProvedorPainelPreferencias.tsx`, `FaixaAtencao.tsx`, `MarcadorOculto`, `e2e/tests/preferencias.spec.ts` | é da fila; K-446 fecha junto; K-510 (web) e K-518 (web) vêm depois | M (a volta ainda roda) |

## 2. Classe A-novo (34): o time faz sem o dono e sem o DevOps

Tamanho: P = até cerca de 1 h de ciclo (entrega, review, QA, merge), M = cerca de 2 h, G = 4 h ou mais. `estimado`, base: ciclos do Histórico do pedido 112 (por exemplo K-508: especificação 16:53 e QA verde 21:03, cerca de 4 h para UX mais implementação; K-461: review 18:05, QA 18:11, ou seja, cartão de teste cabe em 1 h). Não é compromisso.

| Cartão | Papel | Arquivos (o que mexe) | Colide com a fila? | Tam. |
|---|---|---|---|---|
| K-444 | react-frontend (front) | links de 44 px em 13 componentes (`CartaoMetrica`, `VisaoGeralPage`, `BlocoSustentacao`, ...); K-443 na develop (`37250a46`) e F9a na develop do front (`506aa7b`, `1da49ff`): **destravado** | sim com K-458 e K-516 (`CartaoMetrica`, `FaixaAtencao`); por isso por último no front | G |
| K-458 | react-frontend (front) | `CartaoMetrica.tsx:471`, preferências, provedor, radios, foco | sim com K-516 e K-518 (preferências): mesmo lote | M |
| K-464 | node-backend, depois react-frontend | `server/src/modulos/metricas/mapa.ts`, contratos do O14, `web/.../fluxo.tsx`; o front migra o O14 para o Barras agrupado | sim: contratos (K-460) e `Barras.tsx` (ramo dos gráficos do front); só depois dos dois | G |
| K-465 | react-frontend (front) | `Barras.tsx:259`, e2e do S12 com muitos sistemas | sim: ramo `fix/111-graficos-muitas-categorias` (`fc96d32`) do front, ainda não mesclado; é o recomendado dele | M |
| K-485 | tech-lead | `packages/contratos/package.json` e `packages/metricas/package.json` (hoje `0.5.0`), `changelog.d/` | sim: K-460 muda `packages/`; K-468 (`a1980919`) e K-482 (`504faac6`) já estão na develop; Histórico 111 (17:54) diz que espera o K-460 | P |
| K-492 (com K-226 e K-233) | tech-lead | `package.json:16` (`format:check` sem `e2e/` nem `server/`), formata `e2e/` e `server/` num commit só de estilo | sim com tudo que mexe em `e2e/` e `server/`; **por último** | G (diff grande) |
| K-510 | react-frontend (web e front) | só o que restou: o web (A1 e A5 na volta E1.115 do K-504) e `FaixaAtencao.tsx:180` (cai no K-516). O front já tem `4b126da` (K-514: anúncio, foco, 44 px na seção) | sim com K-504 (web) e K-516 (front); sem lote próprio | P |
| K-511 | software-architect | `docs/architecture/110-k174-plano-calendario.md` e `112-k174-docs-contratos-carga.md` (citar `msUteisRapido` pelo nome; K-502 entrou) | sim com K-474 (mesmo arquivo); empilhar no ramo dele | P |
| K-513 | node-backend | `packages/metricas/src/acelerato/s12.ts` para `comum.ts` | sim com K-460 (`s12.ts`); empilhado nele | P |
| K-515 | react-frontend (web) | `fraseDoMotivo` em módulo comum e uso em `NumeroChave.tsx:66`, `TendenciaFluxo.tsx:77`, `TendenciaSustentacao.tsx:30`, `CartaoMetrica.tsx:176`, `complementares/fluxo.tsx:242`, `sem-dado-real.test.tsx` | sim com K-508 (`VisaoGeralPage`) e K-504 (`NumeroChave`); depois deles | M |
| K-516 | react-frontend (front) | `FaixaAtencao.tsx`, `percepcao.test.tsx`, `e2e/tests/atualizando-contraste-k450.spec.ts` (`addInitScript` repetido, linhas 25 e 70 na develop do front), frontmatter do parecer de UX do K-514 | sim com K-458 e K-444; mesmo lote do K-458 | M |
| K-517 | node-backend | `packages/mock/src/hashesFixados.test.ts` (fixação quebrada em duas linhas ou por constante) | sim com K-498; empilhado | P |
| K-518 | react-frontend (front e web) | `PreferenciasPage.tsx`, `ProvedorPainelPreferencias.tsx`: Restaurar padrão volta a mostrar os marcadores (decisão do dono 21/11 19:48, já tomada: sem regra a decidir). Front: K-514 já está na develop do front (`2186143`), **destravado**; web: depois do K-504 | sim no web com K-504 | P no front, P no web |
| K-519 | software-architect | `docs/architecture/110-plano-taticas-estrategicas.md` linha 157 (`grants.ts:114` e DELETE; desde o K-473 o `fato_vinculo` recebe só SELECT, INSERT e UPDATE) | sim com K-507 (mesmo arquivo); empilhar | P |
| K-472 | devops-engineer | `.github/workflows/ci.yml` e `.gitlab-ci.yml` (job do `test:trava`; `git grep test:trava origin/develop -- .github` vazio) | não | P |
| K-405 | devops-engineer | `.github/workflows/ci.yml`: `ESPERA_ASYNC_MS` está em `'15000'` (`ci.yml:56`); a premissa do runner próprio mudou com `15ce0ac9` (CI de volta ao `ubuntu-latest`); medir de novo antes de voltar a 5000 | não (mesmo arquivo do K-472: mesmo lote) | M |
| K-418 | devops-engineer | e2e instável sob carga (`intensivo-sistemico.spec.ts`, `intensivo-filtros.spec.ts:615`), OOM da cobertura web e server juntas, teto de tempo por contêiner na vaga | sim com K-492 (formatação do `e2e/`); o OOM e o teto vão no lote da CI | M |
| K-298 | react-frontend | `packages/mock` (semente com uma equipe do fluxo abaixo de 20 itens) e `e2e/tests/resumo-equipe.spec.ts` (CA-6 deixa de ser `test.skip`) | sim com K-498 e K-517: mudar a semente muda os hashes fixados; depois do L-B2 | M |
| K-300 | react-frontend | só o A2 (`test.skip` do CA-6, o A1 já está: `FiltroEquipeBloco.tsx:29`, `equipe.test.tsx:354`, e o K-434 trouxe `d0af916`); fecha com o K-298 | igual ao K-298 | P |
| K-338 | react-frontend | foco da folha do celular, `filtros/`; K-323 está na develop (`25f471c7`): **destravado** | não conferido contra o ramo dos gráficos; arquivos de filtro, fora da fila | M |
| K-133 | react-frontend | CLS de 0,073 a 0,100 em `/tatico`; reproduzir primeiro: se não reproduz, vale "Pronto: não reproduz" com a prova da política | não conferido (confirmar em qual repositório está a tela) | M |
| K-137 | tech-lead | `README.md` (checklist de computador novo) | não | P |
| K-239 | agile-coach com tech-lead | proposta de fábrica: "uma worktree por agente ou o brief avisa que é compartilhada"; vira PR no Forge, não neste projeto | não | P |
| K-506 | tech-lead (repositório Forge) | `forge-check brief` avisa quando o K-id já tem commit na `Base-sha`, quando arquivo ou símbolo não existe e recusa PQ de comando para agente sem shell. Só acrescenta recusa, não afrouxa; o merge no Forge é do dono | não | M |
| K-301 | tech-lead | parte de documentação: `docs/engineering/praticas.md` e G1 (sem-mock) nos jobs de build da CI e da homolog (junto do lote da CI: arquivos `ci.yml` e `homolog.yml`). A regra de permissão do `settings` é do dono (seção 3) | sim com o lote da CI (`ci.yml`) | M |
| K-331 | tech-lead | examinar `fix/k313-k307-web`, `feature/077-l7-sust-real`, `fix/k174-docs-contratos-carga`, `feature/087-k215-recorte-sust` e dizer, para cada uma, PR ou descartar; o apagar volta ao dono | não | P |
| K-125 | tech-lead | `feature/011-metricas-tambem-back` e `feature/011-fase2-back` só existem em `remotes/github`; avaliar e entregar a lista ao dono; o apagar volta ao dono | não | P |
| K-127 | software-architect | resta o A4: ADR 0021 segue `Estado: proposta` (`docs/architecture/adr/0021-calculo-do-mock-em-web-worker.md:3`), com a condição "sonda 1b com mediana abaixo de 170 ms". O A3 já está no front (`16dd9ed`, merge `2390e8a`) | não | P |
| K-146 | tech-lead | upgrade para eslint 10 e TypeScript 6 (`package.json:58` `eslint ^9.39.5`; plano `75876f97` na develop). Toca o lint do repositório inteiro | sim com tudo; só com a fila vazia; risco alto para a janela | G |
| K-207 | software-architect | verificar no `deploy/sql` as seis colunas do Acelerato no `dim_chamado`. `primeiro_atendimento_em` existe (`deploy/sql/0009_ac_projecoes_referencia.sql:19`) e `excecao_sla_registro_posterior` é citada em `docs/analises/099-dado-real-operacional.md:66`; conferir as demais e fechar com a prova (provável C; a conferência é do arquiteto, sem leitura do MySQL) | não | P |
| K-087 | software-architect | spike B-5 (tipo do campo Time responsável, domínio fechado): `docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md:36` (4d) já trata o domínio fechado e há `server/src/entradas/ref-sync-businessmap.ts`; confirmar e fechar com a prova (provável C) | não | P |
| K-075 | react-frontend | celular, 3 fatias (MOB-CA-1 a 27); F9a entrou, mas os ramos `mob-fundamentos-b`, `-c`, `mob-shell-celular` e `mob-compartilhar` do front não entraram | sim com todo o front | G, três fatias |
| K-074 | ux-designer com tech-lead | guarda-chuva de usabilidade, parado em "Em andamento" desde 29/10. O F2 entrou (`c580e9e`, merge `b11c587`) e a F9a também (`506aa7b`); o que resta é o K-444 (F9) e o K-075. Conciliar a lista de fatias do plano `docs/architecture/110-k074-k075-fatias.md` com a develop do front e fechar o guarda-chuva | não | P |
| K-182 | tech-lead | guarda-chuva da integração BusinessMap real (F2), parado desde 30/10. O mapa real já tem E4 (K-494) e a tendência do fluxo (PR 279); conciliar com o pedido 052 e fechar com a prova | não | P |

Notas:

- Não foram criados cartões novos nesta triagem.
- **K-501** (classe C abaixo) deixa um resíduo de implementação da tela (`docs/ux/112-k501-sem-sistema.md` na develop). Não achei cartão de implementação no quadro; o Jarvis confere no Histórico do 112 se ele está previsto e, se faltar, abre.

## 3. Classe B (21): depende do dono ou do DevOps; vão para Bloqueado com a ação escrita

| Cartão | De quem | Ação exata | Prova ou motivo |
|---|---|---|---|
| K-274 | dono e DevOps | **Dono:** responder P-098-S1 (workflow 333: `correcao` ou `processo`; recomendação do arquiteto `correcao`) e P-112-K274-1 (em que tela e ambiente viu "Workflow" e um id); C2: nomes de setor dos quadros 23, 25, 27, 31 e 35. **DevOps:** T0 (consultas H-1 a H-4, só leitura, na homologação, depois do K-503 escolher o papel), T1 (Job `migrar` ou `bm:projetar --reconstruir` se H-1 pedir) e B3 | `docs/architecture/112-k274-todos-os-times.md:64-80` e `§5.3`; o dono não tem acesso ao banco (pedido 098, 19/11 16:43). Parte do time (B0, B2, A3) fica para depois |
| K-471 | dono | consulta só de leitura em `ref_coluna` confirmando que a coluna Comprometido do quadro do Gerente (e do 35) tem papel `compromisso`; só então o time põe o E6 em `METRICAS_ORIGEM_REAL` e o front mostra `semEntradaNoCompromisso` | GRANT já na develop (`39ac8ed7`, `deploy/sql/9000_grants.sql:183`); o resto espera a consulta |
| K-427 | DevOps | smoke 200/421 no ambiente com `APONTAMENTO_HOSTS` (roteiro `docs/qa/110-smoke-homologacao.md`) | testes e ADR já na develop (MR !36, `dd743adb`) |
| K-211 | dono (consulta) | V1: carga inicial em `ctl_coleta` (consulta do devops que o dono roda); V2: primeira chamada fria da tendência com o Postgres real, limite de 300 ms | plano aprovado E2.513 em `docs/architecture/110-k211-tendencia-fluxo.md`; B1 só se V2 passar |
| K-235 | dono | responder P-E10-2, P-E10-5 e P-E10-6 do 073 | o L3 do E10 não anda sem elas |
| K-223 | dono | limpar as branches e worktrees antigas já mescladas (a lista é do tech-lead, E1.4 entregue em 05/11); `git branch -a --no-merged origin/develop` devolve 958 ramos | só o dono apaga |
| K-216 | dono e DevOps | na VM: `PG_APONTAMENTO_URL` configurada e migração 0034 antes da API; rodar a Q20 depois | ambiente fora do repositório; roteiro do devops |
| K-200 | dono | confirmar se o PR de release 211 (`homolog` para `main`) foi mesclado e publicar na VM (`.env`, coleta diária, senha do `dspd_api_apontamento`, `db:migrate 0034`); apagar a `feature/063-aviso-incompleto` e a worktree 052h. Sem prova de superado por git: o Obs diz que o release 211 leva o 060 e as releases 078 e posteriores já estão na `main` | `gh pr view 211` (o Jarvis confere, tem rede) |
| K-213 | dono | decisão 4a (14/11): roda a consulta de leitura do D1 (K-330) e traz o resultado | D2 e D3 do pedido 089; significado dos bits de qualidade |
| K-215 | dono | confirmar se `textoEquipes` pode supor a marca pela primeira palavra (K-331, 14/11); front em `feature/087-k215-tela-gitdev` (não mesclado); o back está pronto (`12da5aa6`, `ae1eed32`) | decisão de domínio, não do time |
| K-231 | dono | resposta do P-L2-1 (existe o campo `data_acordada` no quadro?) e as pessoas do WS1 | `docs/analises/069-desenho.md` linhas 25 e 124 |
| K-234 | dono | responder o P-L2-1 (a decisão A "entra junto com o P-L2-1") | `docs/analises/073-e9-desenho.md` |
| K-237 | dono ou DevOps | rodar uma chamada GET do BusinessMap com a chave do `.env` (que o time não lê) e devolver a forma de `block_reason`, `block_times` e `current_block_time` sem dado de pessoa; só então o arquiteto anexa | `docs/architecture/businessmap-api-configuracao.md:68` marcado como não lido |
| K-358 | dono (fábrica) | entregar o modelo do job de pareceres (`forge-check pr`) e a forma de instalar o `forge-check` no runner | o cartão diz "parado até a fábrica dar o modelo" |
| K-370 | DevOps ou dono | conferir se saiu `node-pg-migrate` com `glob` 14 (`pnpm view node-pg-migrate version`; sem rede aqui, `não medido`); `server/package.json:65` está em `^9.0.0` | Dependabot #27 e #29, moderados, sem caminho de ataque |
| K-371 | dono | aplicar ou apagar o `pre-push.local` do Forge 0.47.1; antes, o devops-engineer grava o parecer em `docs/devops` (passo do time, pequeno) | hook é do dono (decisão 5a) |
| K-309 | dono | aplicar a proposta `docs/devops/102-k309-pre-push-proposto.md` (`5ceb50b2`, na develop) | decisão 5a do dono (14/11) |
| K-312 | dono | decidir a instalação de gitleaks, semgrep e osv-scanner na estação (custo e risco) | lacuna dos pareceres do K-304 e K-294 |
| K-384 | dono (com o assistente) | consulta só de leitura: os 2 cards com `value_id` fora do catálogo de 48 ou 49 são opção nova no BusinessMap? | `campo_fora_do_dominio = 2` |
| K-183 | DevOps ou tech-lead, quando houver versão nova | remover o override `dompurify: "3.4.17"` (`pnpm-workspace.yaml:16`) quando `jspdf` e `mermaid` exigirem 3.4.17 ou mais; o lock ainda fixa 3.4.17 (`pnpm-lock.yaml:13`); depende de versão publicada, não verificável offline | revisão semanal do CI, `praticas.md` §10.1 |
| K-188 | dono | decidir a administração da lista de times (depende do K-274 e da carga inicial do 052); sem a decisão, o desenho de UX seria inferência | Obs: "depois de 2026-11-02 (recorte do dono)" |

K-301 tem uma parte B que não está no total desta tabela por já constar em A-novo: a regra de permissão do `settings` (prova de banco só por comando fixo autorizado uma vez) é do dono, que também decide se o job de banco entra na CI. A parte de documentação é do tech-lead.

## 4. Classe C (12): fechar com a prova

| Cartão | Motivo | Prova (conferida na develop atual) |
|---|---|---|
| K-446 | duplicado por K-504 | UX no back: `7cc672f1` (merge `docs/110-k446-desfazer`); front: `c580e9e`, merge `b11c587`; a metade web do back é o K-504 (Obs: "metade que faltou do K-446"), ainda com `ProvedorPainelPreferencias.tsx:27` `MS_AVISO` em `origin/develop` |
| K-476 | entregue | back: `28f8d89f`, merge `4c8bd6b6`; front: `5a5a76f`, merge `9d7b9f4` |
| K-502 | entregue | `cfe7c72a`, merge `6835381c` (a mesma ponta de `origin/develop`); `msUteisRapido` em `packages/metricas/src/core/calendario.ts` |
| K-501 | decisão de UX entregue; resíduo de implementação na nota da seção 2 | `6f1f290a`, merge `acda1fb7`; `docs/ux/112-k501-sem-sistema.md` na develop |
| K-433 | entregue no back (os 3 itens do Obs não foram conferidos um a um) | `a3324c18`, merge `08ec989d`; `server/tests/d1-comentario.test.ts:35` `describe('lerContagemComentario')`; `http.ts:163` e `:221` |
| K-436 | entregue no front; o CA-7 do back não existe como arquivo | front `cfc4dff`, `1985855`, merge `95fbe7a`; `git ls-tree -r origin/develop` sem `docs/ux/110-expandir-10-linhas.md` (a cópia fica só no front) |
| K-374 | superado: `registroProblema` não existe mais no código | `git grep -c registroProblema origin/develop` lista só `CHANGELOG.md`, `docs/analises`, `docs/qa`, `docs/reviews`; nenhum arquivo de `packages`, `server` ou `web` |
| K-197 | superado: a Visão Geral com dado real foi construída | front `2932f80` (K-463, merge `fa17a6a`), `1ccdf05` (K-480, merge `ca18f58`); back `VisaoGeralPage` com o motivo tratado no K-508 (`bf2e3c86`, spec) |
| K-212 | código entregue; resíduo é do dono (rodar o carregador) | `server/src/entradas/ref-sync-businessmap.ts` e `ref-sync-ac.ts` em `origin/develop`; o cabeçalho do `KANBAN.md` lista `bm:ref-sync` e `ac:ref-sync` entre as decisões que esperam |
| K-141 | superado: o ambiente roda | Histórico do pedido 112 (20:48): "pronto completo verde" e e2e verdes no mesmo dia (`docs/pedidos/112-prontos-e-recomendados.md:752`) |
| K-226 | duplicado por K-492 | `package.json:16` de `origin/develop`: `format:check` sem `server/` nem `e2e/` |
| K-233 | duplicado por K-492 | idem |

## 5. Ordem dos (A) em lotes por arquivo e o que cabe até segunda 09:00

Regra: cartões que mexem nos mesmos arquivos vão juntos, no mesmo agente; o que colide com um ramo da fila espera o merge dele ou empilha no ramo (padrão do Histórico 112, 19:43). Cada lote é uma frente; o teto é 12 frentes simultâneas.

### Onda 0: integrar a fila (tech-lead), sábado à noite

K-502 e K-476 (já na develop), depois K-452, K-461, K-498, K-474 com K-503 e K-505, K-507 com K-509, K-508, K-504 com K-446 e K-496 (web). Desbloqueia a Onda 1 e a 2: K-474 (livre depois do K-502), K-513, K-485, K-519 (empilha em K-507), K-511, K-515, K-517 e as partes web do K-518 e do K-510.

### Onda 1: já pode abrir (não colide com a fila)

| Lote | Agente | Cartões | Arquivos | Tam. |
|---|---|---|---|---|
| L1 CI | devops-engineer | K-472, K-405, K-418 (parte da CI), K-301 (G1 nos jobs) | `.github/workflows/{ci,homolog}.yml`, `.gitlab-ci.yml` | M a G |
| L2 front preferências e faixa | react-frontend (front) | K-516, K-458, K-518 (parte front); o K-510 sai por aqui | `FaixaAtencao`, preferências, `CartaoMetrica.tsx:471`, e2e `atualizando-contraste-k450` | G |
| L3 front independentes | react-frontend | K-338, K-133 | `filtros/`, tela de `/tatico` | M e M |
| L4 documentação do tech-lead | tech-lead | K-137, K-331, K-125, K-301 (praticas) | `README.md`, `docs/engineering/praticas.md` | P |
| L5 conciliações | software-architect | K-127, K-207, K-087 (provável C), K-074 e K-182 (com tech-lead) | `docs/architecture/...`, ADR 0021 | P |
| L6 fábrica | agile-coach e tech-lead | K-239, K-506 (PR no Forge) | repositório Forge | P a M |

### Onda 2: depois dos merges da Onda 0

| Lote | Agente | Cartões | Arquivos | Depende de | Tam. |
|---|---|---|---|---|---|
| L7 pacotes | node-backend e tech-lead | K-513, depois K-485 | `acelerato/s12.ts`, `comum.ts`, versão e `changelog.d/` | K-460 mesclado | P e P |
| L8 hashes | node-backend | K-517, depois K-298 e K-300 (semente do mock e o `test.skip` do CA-6) | `packages/mock/src/hashesFixados.test.ts`, semente do mock, `resumo-equipe.spec.ts` | K-498 mesclado; a semente muda hash | P, M, P |
| L9 docs do back | software-architect | K-519 (empilhado em K-507), K-511 (empilhado em K-474) | planos 110 e 112 | K-507 e K-474 | P e P |
| L10 web preferências | react-frontend (web) | K-510 (web) e K-518 (web) | `PreferenciasPage`, `ProvedorPainelPreferencias` | K-504 | P e P |
| L11 web motivos | react-frontend (web) | K-515 | seis arquivos de motivo | K-508 e K-504 | M |
| L12 gráficos | react-frontend (front, depois web) | K-465, depois a parte front do K-464 | `Barras.tsx`, e2e S12 | ramo `fix/111-graficos-muitas-categorias` mesclado | M, G |
| L13 O14 no back | node-backend | K-464 (API corta em 10 com Demais) | `mapa.ts`, contratos | K-460 mesclado | M |

### Onda 3: por último, sem colidir com nada aberto

| Lote | Cartões | Por quê |
|---|---|---|
| L14 | K-444 (front, F9) | 13 componentes; depende do L2 e do L12 mesclados |
| L15 | K-492 com K-226 e K-233 | formata `e2e/` e `server/`; só com todos os ramos que mexem nesses diretórios integrados |
| L16 | K-146 (eslint 10 e TypeScript 6) | toca o lint do repositório inteiro; só com a fila vazia |
| fora do que cabe | K-075 (três fatias do celular) | ver abaixo |

### O que cabe e o que não cabe (`estimado`, sem compromisso)

- **Frentes simultâneas:** Onda 1 abre 6 lotes; com a Onda 0 em curso (cerca de 4 frentes), são 10, abaixo do teto de 12. A Onda 2 só entra na medida em que a 0 libera.
- **Cabe até segunda 09:00, com risco baixo:** os lotes L1 a L11 (cerca de 40 cartões, quase todos P ou M, mais os 12 de A-fila).
- **Cabe com risco médio:** L12, L13 e L14 (G com `Barras.tsx` e o front; cada G leva 4 h ou mais, e a ordem L2 depois L12 depois L14 é em série).
- **Provavelmente não cabe:** K-075 (três fatias, ramos do front ainda não integrados) e K-146 (risco de quebrar a CI do repositório inteiro na madrugada). Levo isso ao dono como informação, sem decidir por ele: a meta "zerar" não é alcançável para esses dois sem aumentar o risco, e a escolha entre deixar fora, cortar a fatia ou aceitar o risco é dele.
- **Fora do alcance do time por definição:** os 21 cartões da classe B. Os que fecham por uma ação curta do dono ou do DevOps antes de segunda são K-274 (duas respostas), K-471 (uma consulta), K-427 (um smoke), K-309 (aplicar a proposta pronta), K-371 (aplicar ou apagar um arquivo) e K-223 (limpeza). Se o dono quer o quadro zerado, a lista de ações dele é esta seção 3, da mais curta para a mais longa.

## 6. Conferências que ficam para o Jarvis (sem tocar no quadro nesta entrega)

1. Mover os 12 da classe C para Pronto com a prova da seção 4 na Obs. (K-446 e K-226/K-233 como duplicados; K-502 e K-476 por merge).
2. Mover os 21 da classe B para Bloqueado com a ação da seção 3 e a coluna de origem anotada.
3. Aguardando o dono: os 21 da classe B contam para o painel só quando a próxima ação é do dono; os de DevOps (K-427, K-216, K-274 parte T0/T1) ficam em Bloqueado, não em Aguardando o dono.
4. Conferir a base do front: a ponta usada foi `b37587f` sem fetch. Se a develop do front passou dela, rever K-444, K-458, K-465, K-516 e K-518.
5. A variável `ESPERA_ASYNC_MS=15000` e o runner `ubuntu-latest` mudaram a premissa do K-405: o diagnóstico do cartão (runner próprio, 100 a 110 s) não vale como está; o lote L1 mede de novo.

## Provas

- PQ-1: `test -e /home/rodrigoisensee/Metricas/MetricasDSPD/KANBAN.md` (existe, lido).
