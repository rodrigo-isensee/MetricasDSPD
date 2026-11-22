---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-l5-conciliacoes
commit: dbb228c77c7957d6bbd8dee4bad26a34ed6b51c8
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Review: conciliação do lote L5 e ADR 0021 vigente (K-127, K-207, K-087, K-074, K-182; E1.162)

- Branch `docs/112-l5-conciliacoes`, base `develop` em `3afd7243`, head `dbb228c7`. Diff: 2 arquivos, `docs/architecture/112-l5-conciliacoes.md` (novo, 171 linhas) e `docs/architecture/adr/0021-calculo-do-mock-em-web-worker.md` (+44 −25).
- Só documentação: sem código, sem guarda, sem mutante a declarar; fora do teto H1. Classe T.
- No ADR 0021, a mudança de conteúdo é a linha `Estado:` (linha 3) e as três linhas novas da tabela de leituras. O resto do diff é formatação do prettier: linha em branco depois de título, colunas das tabelas alinhadas e `*x*` trocado por `_x_`. Nenhum texto de decisão mudou.
- `forge-check docs` na worktree: rc 0. O único aviso é da branch `forge/upgrade-0.47.13`, fora deste pedido.

## (1) Provas citadas, conferidas no head

**K-127 e ADR 0021.**

- `docs/qa/bugs/C6-operacional-playwright-1-64.md:59-63`: tabela da sonda S0 no `perf-api`. Mediana 0 ms em `/` e em `/operacional?cadencia=diaria` nas 3 execuções, máximo individual 113 ms, load antes de 2,15, 2,57 e 4,96. Confere. O perfil do Chromium está em `:70-75` e atribui a maior tarefa a `it`/`De` (geração e cálculo), não ao render. Confere.
- `docs/qa/037-c6-operacional.md:31-41`: mediana 0 ms nas 7 rotas em 4 execuções (3 e 4 oficiais, com load antes de 0,80 e 2,56), máximo 111 ms. O item 3 (`:46-53`) mediu a `develop` sem Worker na mesma sessão em 213, 235 e 287 ms. Confere.
- `docs/reviews/037-c6-operacional.md:50`: A4 é o achado do ADR em `proposta`. Confere.
- A condição do ADR 0021 está na linha 9 do head e já estava na base. Confere.
- Os shas `0bde5eb` e `35bfd72` não existem neste repositório (a branch foi integrada por squash). São os que o parecer do QA registra (`037-c6-operacional.md:6, 19, 21`), e o ADR os cita como tal. Confere.
- Front: `16dd9ed` "F9 mede o pior caminho entre Worker e fallback" e merge `2390e8a` (MR !34) estão na `gitlab-front/develop`. Confere.

**K-207.**

- DDL `0009_ac_projecoes_referencia.sql:14, 15, 17, 19, 24, 25, 27, 29`: as oito colunas estão onde o documento diz. Confere.
- `projetor.ts:24-28` (`ATRIBUTOS`) não tem `impacto`, `urgencia` nem `excecao_sla_registro_posterior`. `grep` em `server/src/modulos/acelerato/` não acha nenhuma ocorrência das três. Confere.
- Confere também: `normalizador.ts:202, 213-217`, `mapa.ts:216, 225`, `origem.ts:80`, `indice.ts:95`, `servico.ts:363` (comentário da nota do S2) e `modelo.ts:38-39, 118-119`.
- `listas-fechadas.ts:41-42` cobre só escalação e encerramento; ver A4.

**K-087.**

- Confere: `adr/0020…:36` (4d), `052-integracao-businessmap.md:131` e `:249`, e `110-plano-taticas-estrategicas.md:238, 242`.
- Confere: `t14.ts:16`, `extensao.ts:133, 154` e `regras.ts:718`.
- `businessmap-dominio.json` não tem o campo "Time responsável". Confere.

**K-182.**

- Migrações `0018`, `0019` e `0020` existem. Confere.
- `metricas-coleta-businessmap.timer:5` (06:00) e `allow-list.ts` existem. Confere.
- `origem.ts`: O8, O12 e O14 a O18 estão nas linhas citadas; O19, O20, O21, O24 e O25 estão no conjunto; O22 e O26 não estão. Confere.
- Nenhuma ocorrência de `ctl_reconciliacao` em `server/src`. O evento `bm.webhook.recebido` só aparece em `webhook.ts` e `catalogo.ts`, sem consumidor. A varredura de presença do apontamento está em `coleta.ts:20, 233`. Confere.
- No `git log` da base, F0 é o #178 (`a4823bb9`) e F1 é o #179 (`64644b10`). Confere, mas a linha do quadro citada mudou; ver A2.

**Históricos dos pedidos.** Os históricos 110, 111 e 112, `docs/kanban/` e o `KANBAN.md` citados ficam no repositório principal, não na worktree. Lá:

- Conferem: `110-ship-to-production.md:1947, 2105, 2119, 2207, 2356, 1398`; `111-…:534`; `112-triagem-meta-segunda.md:90`; `KANBAN.md:23, 24`.
- Mudaram de linha depois da escrita: `112-prontos-e-recomendados.md:257, 270, 291, 331` (o arquivo cresceu e o fato está 3 linhas abaixo); `KANBAN.md:89` (agora `:92`) e `:139` (agora outro cartão). Ver A2.
- `111-…:273` e `:284` não falam da F2 nem da F9c. O fato vem confirmado pelo `git log` do front, abaixo.

## (2) Medida da sonda 1b e o Estado `vigente`

A condição escrita (ADR 0021, linha 9) é mediana do C6 no `perf-api` abaixo de 170 ms em `/` e em `/operacional?cadencia=diaria`. A sonda deu 0 ms nas duas rotas, nas 3 execuções, e cumpre a condição ao pé da letra.

A mediana 0 não é uma medida sem efeito:

- O C6 é a mediana, em 15 cargas, da maior `longtask`, e o navegador só registra como `longtask` a tarefa acima de 50 ms. A mediana 0 quer dizer que a maioria das cargas não teve tarefa longa. O próprio QA explica isso (`C6-operacional-playwright-1-64.md:65`).
- O instrumento registrou tarefas na mesma sonda: p85 de 54 a 76 ms, máximos de 54 a 113 ms e, numa execução de `/operacional`, mediana de 113 ms.
- O mesmo teste mediu a `develop` sem Worker em 213 a 287 ms na sessão do pronto (`037-c6-operacional.md:49-51`).

O perfil do navegador pedido em "Dependências" atribui a tarefa grande ao cálculo e não ao render (`:70-75`). O critério de reversão também não disparou: as medianas com o Worker ficaram em 0.

**A mudança para `vigente` se sustenta.** A frase sobre o load da linha 22 está imprecisa (A3), mas isso não muda a conclusão.

## (3) K-074: fatias de `docs/ux/110-k074-k075-fatias.md` na `develop` do front

Fonte: `git log` e `git show` em `gitlab-front/develop` (ponta local `3073f70`, de 2026-11-21 21:15), no repositório `front-e2e-develop`, sem `fetch`.

**Entraram:**

- F0, barra sem fixação: `98326aa`.
- F1a, marcador no lugar: `3ef89a8`, MR !40, merge `690ae62`. O resto da F1 tem só recomendados: K-448 (`5b1b04f`) e K-514 (`4b126da`, MR !91).
- F2, Ocultar lembrado: `c580e9e`, MR !52, merge `b11c587`.
- F2b, K-445: `cc3f409`, MR !76.
- F5, sem sugestão por papel: `ab2c20c`, MR !71, merge `ab891ba`.
- F6a, catálogo na Ajuda: `cf1c36a`, MR !46, merge `803da17`.
- F7a, título e "Dados até": `6b5725f`, MR !41, merge `20efb8e`.
- **F7b, avisos agrupados: `00a5fa8`, MR !62, merge `8fa51d0`.** Entrou; o documento a deixou como "provável".
- F8, índice com resumo: `14c65cf`, MR !64, merge `bdec22a`.
- F9a: `1da49ff`, MR !48. F9b: `2fe0530`, MR !49. F9c: `2c2ebfe`, MR !54.
- F10a, shell no celular: `7546a94`, MR !68.
- F13, Compartilhar: `4272479`, MR !66.

**Faltam:**

- F1b, o resto da F1. `MarcadorOculto.tsx` só recebeu commits da F1a, da F2 e do K-477; não tem aviso de critério nem chegada por link.
- F3, nomes antes de códigos: nenhum commit.
- F4, "Por reunião" acima: nenhum commit em `VisaoGeralPage.tsx` com esse fim.
- F6b, busca por nome e pergunta e cartão de lista no celular: `CatalogoPage.tsx` não tem busca.
- F14, ajustes baixos de P8 a P12: nenhum commit.
- F9, links de 44 px (K-444): nenhum commit.
- F11 e F12 (K-075): nenhum commit.

A lista de "O que resta do K-074" (linhas 113-118) fica confirmada, com uma correção: a F7b sai da lista. Os cinco cartões propostos (F1b, F3, F4, F6b e F14) batem com o que falta. A condição que o documento pôs para fechar o guarda-chuva (linha 122) está cumprida por este parecer.

## (4) Regra de negócio por inferência

Nenhuma conclusão decide regra de negócio:

- K-207: o que conta como exceção de SLA vira a pergunta P-112-L5-1, e o spike só confere a forma, sem valor.
- K-087: fecha pela decisão já registrada (H-6, `052…:131`).
- K-127: fecha pela condição escrita no próprio ADR.
- K-182: a P-112-L5-2 é sobre organização do quadro, e o cartão fica como está até a resposta.
- K-074: só confere fatias já especificadas.

Nenhuma conclusão mistura BusinessMap e Acelerato, e nenhuma cria métrica individual.

## Achados

- A1 (recomendado) docs/architecture/112-l5-conciliacoes.md:104 · F7b está na develop do front: 00a5fa8, MR !62, merge 8fa51d0. Trocar "provável; o MR não foi achado" por "sim" e tirar a F7b de "O que resta" (:118).
- A2 (recomendado) docs/architecture/112-l5-conciliacoes.md:100 · As citações a arquivos vivos do repositório principal mudaram de linha: 112-prontos…:257, 270, 291 e 331 (+3), KANBAN.md:89 (:138, agora :92) e :139 (:104). Citar o sha ou MR do front e o #178/#179, que não mudam.
- A3 (recomendado) docs/architecture/112-l5-conciliacoes.md:22 · "a medida do pronto o cumpriu" (load abaixo de 2): o QA diz que nenhuma execução teve load abaixo de 2 durante a medição inteira (037-c6-operacional.md:25). Escrever "load de 1 min antes de 0,80 na execução 3".
- A4 (recomendado) docs/architecture/112-l5-conciliacoes.md:37 · motivo_pendencia_atual também é de lista fechada, mas está em listas-fechadas.ts:44, fora do :41-42 citado. Citar :41-44.
- A5 (recomendado) docs/architecture/112-l5-conciliacoes.md:100 · A F5 entrou por merge commit (ab2c20c, MR !71, merge ab891ba), não "por squash". Corrigir a coluna.
