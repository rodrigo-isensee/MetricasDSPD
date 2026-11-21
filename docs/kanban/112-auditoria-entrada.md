---
titulo: Auditoria da coluna Entrada do KANBAN contra as develop do back e do front (E1.79, pedido 112)
data: 2026-11-21
autor: agile-coach
---

# Auditoria da coluna Entrada (E1.79)

Coluna lida: 85 cartões (`KANBAN.md` do checkout principal, só leitura). Nada foi movido: o Jarvis move.

## Bases usadas (R-DECISAO: medido, com a base)

- **Back:** `origin/develop` da worktree `k451-k291-docs`, ponta `da6fc4b1` (2026-11-21 08:59). Comando: `git grep -n <termo> origin/develop -- <caminho>` e `git log origin/develop --oneline -i --grep=<K-id>`.
- **Front:** a ref `develop` local da worktree `front-k490` está **velha** (ponta `8c5efb8`, 2026-11-18, 110 commits atrás dos ramos do front e sem K-469 nem K-484). Para não declarar aberto o que já foi mesclado, usei `17b3aa2` (merge do K-484 em `develop`, 2026-11-21 07:20), a base mais nova da develop do front que está no repositório local (base dos ramos front-k456, front-k450, front-k480). Comando: `git grep` e `git log 17b3aa2 --grep=<K-id>`. A develop remota do front não foi consultada (sem fetch, por regra): quem tiver acesso confere se passou de `17b3aa2`.
- **Ramos não integrados:** `git rev-list --count origin/develop..<ramo>` e `git diff --name-only origin/develop...<ramo>` (back); `git diff --name-only 17b3aa2..HEAD` (front). Os ramos do front empilham (front-k495 carrega o conteúdo do K-490), então a lista de arquivos deles se repete em parte.
- Todos os ramos listados no brief estão com `merged=nao`. Achei mais um ramo fora da lista: `fix/112-k480-visao-geral-back` (worktree `k480-back-visao-geral`, 3 commits à frente, não mesclado), que toca `web/src/features/visao-geral/textos.ts`, `visao-geral.test.tsx` e `e2e/tests/intensivo-sistemico.spec.ts`. Incluí no corte.

## Resumo

- **Entregues e ainda na Entrada (seção 1): 15** (K-439, K-440, K-447, K-459, K-462, K-463, K-408, K-412, K-414, K-415, K-186, K-176, K-433, K-436 e K-457 já fechado). Somam-se a K-475 e K-291, já tratados pelo Jarvis, e K-457 (a Obs do cartão já diz "fechado sem mudança").
- **Entregues em um repositório e abertos no outro, ou em ramo aguardando PR: ver a seção "Parciais" e "Aberto com ramo".**
- **Sem prova de entrega por commit ou arquivo e sem relação com os ramos em curso:** a maior parte dos cartões antigos (K-075 a K-405). Não os li a fundo: "aberto" ali significa "sem commit com o ID em nenhuma develop" e não prova de que falte trabalho.

## 1. Entregue (candidatos a sair da Entrada)

| Cartão | Situação | Prova |
|---|---|---|
| K-439 | entregue (back) | `d952c9f5` "SQL de implantação exigido para cada migração (K-439)", mesclado em `7c3a7a49` |
| K-440 | entregue (front) | `1985855` "recomendados do K-436, chip a 320 px sem rolagem e contraste (K-440)", mesclado em `95fbe7a` |
| K-447 | entregue (back) | `0643e4bc` "TMPDIR nos processos filhos e docs:gerar limpa conflito (K-447)", mesclado em `a809f115` |
| K-459 | entregue (front), suíte não reexecutada aqui | `01f7310` "develop do front verde nos alvos de toque e nos e2e antigos (K-459)", mesclado em `199367d`. O CA-20 está em `e2e/tests/sustentacao-no-operacional.spec.ts:455` |
| K-462 | entregue (back) | `c1bedd6f` "frase do EI de segmento único começa em maiúscula (K-462)", mesclado em `63dd2306`; pareceres `docs/reviews/112-k462.md`, `docs/qa/112-k462.md` |
| K-463 | entregue (front) | `2932f80` "a Visão geral mostra as partes sem dado real com aviso (K-463)", mesclado em `fa17a6a`; back já tinha `VisaoGeralPage.tsx:127` e `:269` |
| K-408 | entregue (back) | `deploy/sql/0042_bm_sprint.sql`, merge `e0e600da` (feature/110-bl1-dim-sprint) |
| K-412 | entregue (back e front) | `web/src/content/catalogo-metricas.ts:537` "Quantos dias úteis dura uma sprint?"; back `d6b64938`, front `385b533` |
| K-414 | entregue (back e front) | mesmos merges do K-412 (`033d1750`, `33b3ddb`) |
| K-415 | entregue (back e front) | mesmos merges; `git grep "para o time escolhido" origin/develop -- web/src/features` não acha nada |
| K-186 | entregue (back) | `ca86ca05` "diagnóstico do BusinessMap e trava da suíte única (K-186, K-175, K-176)", merge `a80c3d5a` |
| K-176 | entregue (back) | mesmo commit `ca86ca05`; `scripts/suite-unica.sh` registra a espera |
| K-433 | entregue (back), itens não conferidos um a um | `a3324c18` "sobras da coleta do worklog, página contada só depois de validada (K-433)", merge `08ec989d`; teste em `server/tests/d1-comentario.test.ts:2` |
| K-436 | entregue no front; um item do cartão não achei | `cfc4dff` (feature/ux-fonte-no-cabecalho) e `1985855`; o texto antigo do CA-7 de `docs/ux/110-expandir-10-linhas.md` não aparece na develop do back (`git grep` vazio): confirmar a cópia do front |
| K-457 | fechado sem mudança (a Obs do cartão: não reproduz na develop `b040fb7e`, `forge-check docs` rc 0) | sair da Entrada |

## 2. Parcial (o que falta)

| Cartão | O que já está | O que falta | Toca ramo não integrado? |
|---|---|---|---|
| K-446 | UX: `16abd6b7` (back, `docs/ux/110-k446-desfazer-e-mostrar.md`); front: `c580e9e` ("Mostrar nesta visita", `FaixaAtencao.tsx:209`, sem `MS_AVISO` no front) | o web do back ainda tem o cronômetro: `web/src/features/preferencias/ProvedorPainelPreferencias.tsx:27` `MS_AVISO = 10_000` e `FaixaAtencao.tsx:182`. Decidir se o web do back segue ou é cópia a aposentar (decisão de produto, não minha) | não |
| K-451 | pronto no ramo `docs/112-k451-k291-planos`, `0f47fddf` "alternativa imutável do fato_vinculo e a projeção adotada (K-451)" | entrar na develop: a develop ainda não tem a linha da alternativa imutável (`docs/architecture/110-plano-taticas-estrategicas.md:154` só traz a chave única; a adotada está em `:157` só no ramo) | não (é o ramo atual do docs) |
| K-471 | GRANT `deploy/sql/9000_grants.sql:183`, `grants.ts`, parecer `docs/security/112-k471.md` (`39ac8ed7`); `semEntradaNoCompromisso` no contrato (`packages/contratos/src/tambem.ts:375`) | consulta do dono em `ref_coluna` (coluna Comprometido com papel compromisso) e então pôr o E6 em `METRICAS_ORIGEM_REAL` (`origem.ts`, sem E6 hoje); o front mostrar `semEntradaNoCompromisso` | sim: `packages/contratos/src/origem.ts` (k494-e4-real). Depende do dono (consulta) |
| K-476 | front: `5a5a76f` "tira o min-h sem efeito" (merge `9d7b9f4`) | no web do back segue `AvisoRegistroIncompleto.tsx:30` com `min-h-11` e o teste `aviso-incompleto.test.tsx:110` exige a classe | não |
| K-309 | proposta gravada: `docs/devops/102-k309-pre-push-proposto.md` (`5ceb50b2`) | o dono aplica (Decisão 5a); nada para o time fazer | não |
| K-146 | plano `75876f97` (merge `abafe767`) | upgrade não feito: `package.json:58` `eslint ^9.39.5`, `:64` `typescript ^5.9.3` | não |
| K-127 | front `16dd9ed` (F9 mede o pior caminho; merge `2390e8a`) | ADR 0021 "ainda proposta": não achei o arquivo por `git grep docs/adr/0021*`, conferir o status | não |
| K-300 | front: `FiltroEquipeBloco.tsx:29`, `equipe.test.tsx:354` (A1) | A2 (`test.skip` do CA-6 em resumo-equipe.spec.ts) não conferido | não |
| K-215 | back `12da5aa6` (`server/src/modulos/acelerato/referencia.ts:29`, recorte vigente) | parte do front: ramo `feature/087-k215-recorte` existe, sem merge na `17b3aa2` | não |
| K-233 | front: `59ac30a` "prettier cobre o e2e"; | no back `package.json:19` o `format:check` ainda não inclui `e2e/` (mesma lacuna do K-492; duplicados) | sim, se formatar `e2e/`: ver K-492 |
| K-075 | plano `3e0568f9` (fatias do celular) | implementação do celular segue em ramos da F9 do front | não |

## 3. Aberto, com ramo ainda não integrado (corte por arquivo)

Todos já têm trabalho feito em ramo, aguardando review, QA ou PR. "Toca" abaixo é o corte para o Jarvis não puxar um segundo cartão sobre o mesmo arquivo.

| Cartão | Situação | Ramo | Arquivos do ramo | Conflita com outro cartão aberto da Entrada |
|---|---|---|---|---|
| K-454 | aberto, feito no ramo | back `fix/112-k454-resp01` (2 à frente) | `e2e/tests/responsivo.spec.ts` | K-492 (se formatar `e2e/`) |
| K-486 | aberto, feito no ramo | back `docs/112-k486-natureza-e4` (2 à frente) | `docs/architecture/features/metricas-complementares.md` (develop ainda com a linha 48 antiga) | K-494 (linhas 53 e 128 do mesmo documento) |
| K-491 | aberto, feito no ramo | back `fix/112-k491-portao-hash` (4 à frente) | `e2e/tests-api/tatico-011-lote2.spec.ts`, `packages/mock/src/hashesFixados.test.ts` (na develop o comentário em `:11` ainda cita `fac7c94b`) | K-498 (mesmo `hashesFixados.test.ts`), K-492 |
| K-494 | aberto, feito no ramo; depende do front publicado na homolog | back `fix/111-k494-e4-mapa-real` (3 à frente) | `packages/contratos/src/origem.ts`, `cartoes.ts` e testes, `docs/api/metricas.md`, `e2e/tests/complementares.spec.ts`, `server/tests/metricas.test.ts`, `painel-real-f6.test.ts`, `qa-f6-painel.test.ts`, `changelog.d/` | K-461, K-467, K-471, K-485, K-492 |
| K-473 | aberto, feito no ramo | back `fix/111-k473-l7-recom` (2 à frente) | `deploy/sql/0047_*`, `9000_grants.sql`, `consolidado.sql`, `server/migrations/*`, `grants.ts`, `server/tests/{metricas.prazos-projeto,projetor-businessmap,vinculos,migracoes}.ts`, `web/src/features/complementares/notas.ts` | K-490 (`notas.ts`), K-439 já entregue |
| K-490 | aberto, feito em dois ramos | back `fix/111-k490-o14-back` (2); front `fix/111-k490-o14-textos-front` | back: `web/src/features/complementares/{fluxo.tsx,notas.ts,rotulos-o14.ts,o14-textos-largura.test.tsx}`; front: o mesmo conjunto mais `catalogo-metricas.ts`, `origem.test.tsx`, `estrategicas.*`, `formatar.*`, `CartaoEI.tsx`, `CartaoE1.tsx` | K-464, K-496, K-473, K-495 (pilha) |
| K-493 | aberto, feito no ramo | back `fix/112-k493-status-sustentacao` (1) | `packages/contratos/src/schemas.ts`, `packages/metricas/src/visaoGeral.test.ts` | K-460 (também `schemas.ts`) |
| K-460 | aberto, feito no ramo | back `fix/112-k460-s12-sem-sistema` (1) | `packages/contratos/src/schemas.ts`, `packages/metricas/src/acelerato/s12.ts`, `docs/api/openapi.json`, `docs/contratos/metricas/{O17,S12}.md`, snapshots, `server/tests/metricas.test.ts` | K-493 (`schemas.ts`), K-494 (`server/tests/metricas.test.ts`), K-501 (depende) |
| K-480 | aberto, feito em dois ramos | back `fix/112-k480-visao-geral-back` (3); front `fix/112-k480-visao-geral-segmento` | back: `web/src/features/visao-geral/textos.ts`, `visao-geral.test.tsx`, `e2e/tests/intensivo-sistemico.spec.ts`; front: `VisaoGeralPage.tsx`, `textos.ts`, `modelo.ts`, `visao-geral-sem-dado-real-k466.spec.ts`, `eslint.config.js`, `scripts/checar-pacotes.mjs` | K-444 (`VisaoGeralPage`), K-492 (`intensivo-sistemico.spec.ts`) |
| K-450 | aberto, feito no ramo (junto com K-455) | front `fix/112-k450-k455-painel` | `CabecalhoPainel.tsx`, `CartaoMetrica.tsx`, `ContextoPainel.tsx`, `componentes.test.tsx`, `CalibracaoDasFontes.tsx`, `avisos-agrupados.test.tsx`, `e2e/tests/atualizando-contraste-k450.spec.ts` | K-497 (mesmo `CartaoMetrica.tsx`), K-444 |
| K-455 | aberto, feito no mesmo ramo do K-450 (`35dd96b`) | front `fix/112-k450-k455-painel` | idem K-450 | K-450 (mesma volta) |
| K-456 | aberto, feito no ramo | front `fix/112-k456-k448-preferencias` | `web/src/features/preferencias/PreferenciasPage.tsx`, `preferencias.test.tsx` | nenhum cartão aberto novo |
| K-495 | aberto, feito no ramo | front `fix/112-k495-painelpage-espera` (`2c02490`) | `e2e/pages/PainelPage.ts` (e a pilha do K-490) | K-499 (mesmo arquivo) |

## 4. Aberto sem ramo (a fazer)

"Corte" = o cartão toca arquivo de algum ramo da seção 3? Se sim, esperar o merge do ramo ou ir na mesma branch.

| Cartão | Situação | Corte (toca ramo?) | Prova de que está aberto |
|---|---|---|---|
| K-444 | aberto, front (F9, depende da F9a e do K-443) | sim: `VisaoGeralPage.tsx` (front-k480), `CartaoMetrica.tsx` (front-k450) | `git grep data-link-em-frase 17b3aa2 -- web e2e` vazio |
| K-452 | aberto | não: `web/vite.config.ts` | `git grep isolate origin/develop -- web/vite.config.ts` vazio |
| K-453 | aberto | não: `web/src/features/coleta/origem.test.tsx`, `exportar/gerar.test.ts` | `origem.test.tsx:267-271` não confere o texto de `MOTIVO_ALVOS_NAO_CARREGADOS` |
| K-458 | aberto, front | não achei commit com o ID; arquivos do front fora dos ramos citados, exceto `CartaoMetrica.tsx:471` (front-k450) | sem commit em `17b3aa2` |
| K-461 | aberto | sim: `server/tests/qa-f6-painel.test.ts` e `painel-real-f6.pg.test.ts` (k494-e4-real) | `qa-f6-painel.test.ts:108` ainda com a lista à mão |
| K-464 | aberto | sim: `web/.../complementares/fluxo.tsx` (k490-back e front-k490) | `server/src/modulos/metricas/mapa.ts:24-25` ainda devolve a lista inteira do campo 49 |
| K-465 | aberto, front | não achei commit; `Barras.tsx:259` fora dos ramos citados | sem commit em `17b3aa2` |
| K-467 | aberto | sim: `packages/contratos/src/origem.ts:167` (k494-e4-real) | motivo do S1 cita `dim_chamado.escala_p` |
| K-472 | aberto | não: `.github/workflows/ci.yml` | `git grep test:trava origin/develop -- .github` vazio |
| K-474 | aberto, não conferido item a item | não: `docs/architecture/112-k174-docs-contratos-carga.md`, `112-k274-todos-os-times.md`, `110-k174-plano-calendario.md` | sem commit com o ID |
| K-485 | desbloqueado: K-468 (`a1980919`) e K-482 (`504faac6`) já estão na develop; `packages/contratos/package.json:3` segue em `0.5.0` | sim, por ordem: depois dos ramos que mudam `packages/` (k494, k460, k493); o fragmento do `@deprecated` de `MOTIVO_AGUARDANDO_CAMPO` (`origem.ts:117`) | versão 0.5.0 |
| K-492 | aberto; duplica K-233 do back e vizinho de K-226 | sim: formatar `e2e/` toca `responsivo.spec.ts` (k454), `tatico-011-lote2.spec.ts` (k491), `complementares.spec.ts` (k494), `intensivo-sistemico.spec.ts` (k480-back). Fazer por último, num commit só de estilo | `package.json:19` sem `e2e/` |
| K-496 | aberto; depende do K-490 | sim: `rotulos-o14.ts` só existe nos ramos do K-490; `Barras.tsx:224` | `git ls-tree` da develop sem `rotulos-o14.ts` |
| K-497 | aberto | sim: `CartaoMetrica.tsx` (front-k450); espera o merge do K-450 | sem commit |
| K-498 | aberto, novo | sim: `packages/mock/src/hashesFixados.test.ts` (k491-hash-portao) | review E1.63 A1 |
| K-499 | aberto, novo | sim: `e2e/pages/PainelPage.ts` (front-k495) | `PainelPage.ts` do front com `30_000` literais |
| K-500 | aberto, novo (docs de contratos) | não | - |
| K-501 | aberto, novo; depende do K-460 (ramo) e de decisão de UX | depende do ramo k460-s12-sistema | - |

## 5. Cartões antigos (K-075 a K-405) sem relação com os ramos em curso

Procurei commit com o ID em `origin/develop` e em `17b3aa2`. Sem commit ou arquivo que cumpra o cartão, "aberto" aqui é só "sem prova de entrega", não conferi o conteúdo de cada um. Nenhum toca arquivo dos ramos não integrados, salvo o que está na seção 2.

| Cartão | Situação |
|---|---|
| K-183 | aberto: `pnpm-workspace.yaml:16` ainda tem o override `dompurify: "3.4.17"` |
| K-358 | aberto: `.github/workflows` sem `forge-check pr` |
| K-370 | aberto: `server/package.json:65` `node-pg-migrate ^9.0.0` |
| K-137 | aberto: `README.md` sem `playwright install-deps` |
| K-331 | aberto: os ramos `feature/077-l7-sust-real`, `-b`, `feature/087-k215-recorte` e outros ainda existem; o apagar volta ao dono |
| K-125 | aberto: os ramos só existem em `remotes/github/feature/011-*-back`; decisão do tech-lead |
| K-226 | aberto: `package.json:19` `format:check` sem `server/` |
| K-200 | depende do dono (usuário): merge do PR de release e publicação na VM |
| K-213 | depende do dono (D2 e D3 do pedido 089); não conclusivo por git |
| K-231, K-312, K-309(aplicação), K-188, K-197 | dependem de pessoa (WS1), do dono ou de instalação decidida por ele; sem commit |
| K-338, K-405, K-418, K-384, K-374, K-371, K-301, K-298, K-237, K-239, K-234, K-207, K-212, K-133, K-087 | aberto: nenhum commit com o ID em nenhuma develop (K-374 espera o vínculo do D-15; K-384 é consulta do dono; K-239 vai à retrospectiva) |

## Observações do processo (candidatas, sem decisão)

- Muitos cartões da Entrada vêm de pedidos antigos (011 a 105; contagem por idade não medida): a coluna mistura "backlog com dependência aberta" com "pedido já fechado" e dificulta ver o que está de fato esperando (política de Entrada: pedido substituído vai para `arquivo/`).
- A ref `develop` do worktree do front estava 3 dias e 110 commits atrás da develop real; uma auditoria contra ela teria acusado como abertos cartões já entregues no front (K-440, K-459, K-463, K-476, K-446, K-127). Sugiro `git fetch` na worktree do front antes da próxima auditoria (fora do que o brief me permitiu fazer).
- K-226, K-233 e K-492 tratam da mesma lacuna do `format:check`: um cartão só.
