---
tipo: review
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: docs/jarvis-2026-10-23
commit: 5b37312
parecer: reprovado
revisor: tech-lead
data: 2026-11-18
---

# Review do plano técnico do 098 (E1.4)

Objeto: `docs/architecture/features/098-plano.md` (commit `ed587e57`), conferido contra `docs/analises/098-discovery.md`, as decisões 6 a 11 do dono no pedido 098 e a `origin/develop` em `acb62951` (git show e git grep, só leitura). Nenhum arquivo do diff é código; o review é de leitura do plano.

## Conferido e conforme
- Tabela dos 47 times (§3.2): os `time_id` batem com a ordem de `TIMES_PROPRIOS` e `DEMAIS_TIMES` da `0019_bm_carga_inicial_times.ts` (ids 4 a 50, workflows iguais). Decisões 7, 8 e 9 aplicadas como escritas (wf 220 → time 10 e 25 inativo; wf 127 → time 20 e 24 inativo; Falcon 17 e 49 com o nome do quadro; 22 = ATO, 23 = EXA Books).
- Esquema: `ref_time` tem `ativo`, `motivo` (`processo`, `correcao`, `carga_inicial`) e `registrado_por` (0018); o gatilho `proibir_alteracao_vigencia` só aceita fechar `vigente_ate`; `vigenteEm` (`referencia.ts:361`) aplica a correção desde o início da versão corrigida. O filtro de equipe lê só `ativo = true` (`modulos/referencia/repositorio.ts:19`), então 24 e 25 somem do filtro.
- Grants: `gerarGrants` é guiado pelo catálogo; a coluna nova `ref_workflow.motivo` entra sem mudar `grants.ts` e não é de pessoa. `registrado_por` já está em `COLUNAS_FORA_DA_API`. Nenhuma permissão nova.
- Função de slug: `packages/metricas/src/slug.ts` (dependência `@metricas-dspd/metricas` do server).
- Trilho A: `Q1` filtra por `IN (<organizacoes>)` e `IN (<equipes>)` (`sql.ts:24`); `--reconhecer-mudanca` com `recorte_sha256` diferente vira releitura (`coletor.ts:213-225`, P-E3-2) e exige a versão das listas do `ac:ref-sync`. Cumpre a decisão 11 sem código novo no coletor. L7a/L7b e K-287 do 097 estão na `develop` (#344, #401).
- "Por que o existente não basta" do §3.3 confere: `nivel` é `auto` em `ref_workflow` (`referencia.ts:163`) e a carga seguinte desfaria uma vigência manual com marca em `METRICAS_DO_FLUXO`.
- Regras invioláveis (§0): conforme; nenhum cálculo novo, nenhuma mistura de fonte, allow-list do Acelerato igual.

## Achados
- A1 (bloqueante) docs/architecture/features/098-plano.md:117 · `planejar` grava `correcao` por conta própria: decide a U-1 no código (referencia.ts:184 e 302-304 dizem que é de quem opera) sobre a S-1 não confirmada; o `--motivo-chave` existente resolve.
- A2 (bloqueante) docs/architecture/features/098-plano.md:119 · `granularidade = 'feature'` não existe; o nível `feature` vira `frente` (normalizador.ts:167). T-B2.3 (linha 149) herda o valor errado.
- A3 (bloqueante) docs/architecture/features/098-plano.md:49 · "A contagem deve cair" é falso: a Q4 também filtra `equipe_key IN (<equipes>)` (sql.ts:80-83) e, com 22 equipes, pode subir. O oráculo de T-A4.1 (linha 154) herda o erro.
- A4 (recomendado) docs/architecture/features/098-plano.md:118 · A versão `098:wf333-nivel-feature` não seria gravada: `sincronizarReferencia` só registra a versão do arquivo na carga inicial (referencia.ts:317).
- A5 (recomendado) docs/architecture/features/098-plano.md:65 · A 0042 já é `0042_bm_sprint.ts` em três branches do 105; `checksums.json` sobrepõe. Número e ordem saem no merge.
- A6 (recomendado) docs/architecture/features/098-plano.md:100 · O slug único não roda em SQL com `packages/metricas/src/slug.ts`; precisa de teste em TS e de uma checagem SQL dos nomes dos times 1 a 3.
- A7 (recomendado) docs/architecture/features/098-plano.md:101 · O down "como a 0019" precisa reabrir `vigente_ate`, o que o gatilho recusa; desligá-lo só na transação, como a 0019:81.
- A8 (recomendado) docs/architecture/features/098-plano.md:129 · `referencia.ts`, `normalizador.ts` e `coletor.ts` existem em `businessmap/` e `acelerato/`; a tabela de lotes deve trazer os caminhos completos.
- A9 (recomendado) docs/architecture/features/098-plano.md:149 · Card do 333 fica `dentro`, mas recebe a nota `workflow_sem_time` (normalizador.ts:321); T-B2.3 deve dizer se a nota fica.
- A10 (recomendado) docs/architecture/features/098-plano.md:9 · `gatilhos_seguranca` do frontmatter vale para todo PR do 098 (forge-check:1021-1025); A2 e A3 também exigem `revisao-seguranca`, ao contrário do §4.

## Detalhe dos achados
- **A1.** `server/src/modulos/businessmap/referencia.ts:184` e `:302-304`: mudança de significado sem motivo não grava nada; processo ou correção é decisão de quem opera. O caminho do operador já existe: `--motivo-chave=tabela:chave=processo|correcao` (`server/src/modulos/businessmap/coleta-comando.ts:26`), que a tabela do §3.3 não considerou. Corrigir: `ref_workflow` ganha `comMotivo` (a coluna da migração do B2 continua) e a mudança de `nivel` causada pela exceção vira classe `semantica` (pendente); o B3 passa `--motivo-chave=ref_workflow:79|333=<resposta do dono>`. Outra mudança de `tipo_api` ou nível segue `processo` automático, como hoje. T-B2.2 passa a provar: sem motivo, a carga recusa citando `ref_workflow:79|333`; com `correcao`, grava sem marca; com `processo`, grava com marca; a segunda carga não muda nada.
- **A2.** `NIVEL_PARA_GRANULARIDADE = { projeto: 'projeto', feature: 'frente', story: 'story' }`. Corrigir §3.3 e T-B2.3 para `granularidade = 'frente'`.
- **A3.** `Q4_FORA_ORGANIZACOES`: `tipo_ticket_key IN (<tipos>) AND equipe_key IN (<equipes>) AND organizacao_key NOT IN (<organizacoes>)`. Corrigir: "menor que antes" vale só para as equipes 7, 9 e 332 (consulta só de leitura do dono, antes e depois); o total da Q4 vai ao dono como número novo, sem expectativa de queda.
- **A4.** A correção de `ref_coluna` também não grava versão hoje. Tirar a linha (a referência fica no campo `base` da exceção e no ADR 0032) ou listar no B2 o código que a grava.
- **A5.** `server/migrations/0042_bm_sprint.ts` está em `origin/feat/105-t8-sprint-real`, `origin/feat/105-tamanho-sprints` e `origin/test/105-k412-k414-t15-texto`. Ordem de chegada pelo `forge-check sobreposicao`; plano e briefs citam `00NN`, não 0042 e 0043.
- **A6.** Teste unitário sobre a lista constante da migração somada a `TIMES_PROPRIOS` da 0019; no `up`, checagem SQL de que os times 1 a 3 continuam vigentes com os nomes da 0019 (se não, aborta), para que a lista conferida no teste seja a do banco.
- **A7.** O down apaga as linhas `registrado_por = 'correcao-098-E4'` e reabre as vigências fechadas pela migração, com o gatilho desligado só na transação (`server/migrations/0019_bm_carga_inicial_times.ts:81`). T-B1.5 cobre.
- **A8.** B2 usa `server/src/modulos/businessmap/{referencia,normalizador,projetor,conferencia}.ts`; A2 usa `server/src/modulos/acelerato/normalizador.ts:46` (`FAMILIAS_D12`) e `server/src/modulos/acelerato/coletor.ts:57`. Testes existentes: `server/tests/referencia-times.pg.test.ts` (B1), `server/tests/referencia-businessmap.test.ts` e `server/tests/referencia-businessmap.pg.test.ts` (B2).
- **A9.** Decidir no B2 se a nota continua (e é contada) para feature sem time, sem mudar a regra de `dentro` (`normalizador.ts:326`).
- **A10.** `gatilhos()` do `forge-check` soma ao diff o que o plano do pedido marca. Aceitar (parecer curto de segurança em A2 e A3) e corrigir a coluna "Segurança" do §4.

## Classe de cada lote
A ferramenta classifica um diff; os lotes ainda não têm branch. Apliquei a mesma regra (`classe_das_mudancas` e `gatilhos_do_diff` do `forge-check` 0.47.4, sem alteração) às listas de arquivos do §4, com a contagem de linhas estimada. Na abertura de cada PR, `forge-check classe` no head confirma.

| Lote | Classe | Motivo da ferramenta | Pareceres do diff | Mais o gatilho do plano (A10) |
|---|---|---|---|---|
| B0 | T | só documentação fora dos caminhos de controle | review | revisao-seguranca |
| B1 | N | gatilho de segurança: migração | review, qa, revisao-seguranca | — |
| B2 | N | gatilho de segurança: migração | review, qa, revisao-seguranca | — |
| A2 | N | mais de 20 linhas com código fora de testes | review, qa | revisao-seguranca |
| A3 | T se o diff ficar em até 20 linhas, senão N | linhas mudadas fora de controle | review | revisao-seguranca; QA pelo `CLAUDE.md` do projeto ("todo desenvolvimento passa pelo QA") e revisão do ux-designer |
| A1 (fora do pedido de classe, para a fila) | N | `acelerato-dominio.json` não é `.md` | review, qa | revisao-seguranca |

## Corte em branches por arquivo e ordem
| Ordem | Branch | Arquivos | Começa | Sobreposição |
|---|---|---|---|---|
| 1 | `feature/098-b1-nomes-times` | migração `00NN_bm_nomes_times.ts`, `server/migrations/checksums.json`, `server/tests/referencia-times.pg.test.ts` | já (A5, A6, A7 entram no brief) | `checksums.json` com os itens do 105: ordem de chegada |
| 1 (paralelo) | `docs/098-b0-adr-0032` | `docs/architecture/adr/0032-excecao-de-nivel-de-workflow.md` | depois da correção de A1 no plano | nenhuma |
| 1 (paralelo) | `feature/098-a3-texto-recorte` | `web/src/features/sustentacao/VisaoSustentacao.tsx`, `web/src/features/operacional/visoes.test.tsx`, `e2e/tests/b3-sust-ei-vg.spec.ts` | com o texto do ux-designer | nenhuma |
| 2 | `feature/098-b2-nivel-333` | migração `00NN_bm_ref_workflow_motivo.ts`, `checksums.json`, `businessmap/conferencia.ts`, `businessmap/referencia.ts`, `businessmap/normalizador.ts` (tipo `LinhaWorkflow`), `businessmap/projetor.ts`, `docs/architecture/fontes/businessmap-conferencia.json`, `server/tests/pg/esquema.snapshot.json`, testes `referencia-businessmap*` | B0 e B1 na `develop` | `checksums.json` com B1: depois dele |
| 3 | `feature/098-a2-recorte-codigo` | `modulos/referencia/criterios-acelerato.ts`, `apoio/apoio-l9c.ts`, `entradas/coleta.ts`, `acelerato/coletor.ts`, `acelerato/sql.ts`, testes | node-backend livre (1 cartão: B1 → B2 → A2) | nenhuma com o trilho B |
| — | `docs/098-a1-recorte` | as do §4 | D3 e P-098-3 | nenhuma |

B2 é o único lote com risco de passar de 150 linhas de código (migração, schema, `planejar`, projetor); se passar, corta a migração da coluna numa branch própria antes do resto, já que ela não muda comportamento sozinha.

## S-1 vai ao dono?
Sim, como pergunta curta, mas não trava código. Com a correção de A1, o B2 é o mesmo para as duas respostas (a carga pede o motivo e o operador o informa); a resposta só é necessária antes do B3. Texto sugerido: "O workflow 333 (Pequenas Melhorias, quadro 79) sempre foi de features (correção: vale desde 2026-11-10, sem marca nos gráficos) ou passou a ser de features numa data (processo: marca nas métricas do fluxo nessa data)? Recomendação: correção, pela sua frase 'esses cards são de features' e porque o 333 só existe desde 2026-11-10." Pela U-1, essa escolha é de quem opera, e quem opera o B3 é o dono com o tech-lead; inferir "correção" no código foi o defeito de A1.

## Veredito
Reprovado por A1, A2 e A3, todos de texto do plano (§2.1, §3.3, §5). B1 e A3 podem começar já: nenhum achado bloqueante os alcança. Na volta, a revalidação lê só o delta das linhas 49, 117 a 119, 149 e 154 do plano e a coluna "Segurança" do §4.

## Delta
Lido: `git diff 5b37312f..628f7281 -- docs/architecture/features/098-plano.md` (51 linhas a mais, 28 a menos; a §8 lista a mudança por achado), conferido contra `origin/develop` por `git show` (só leitura). Nada fora do delta foi relido.

| Achado | Situação | Conferência |
|---|---|---|
| A1 | resolvido | §3.3 (plano:117-124), §1, §0, §4 (B3), T-B2.2 e S-1: o código não escolhe o motivo. `ref_workflow` ganha `comMotivo`; a mudança de `nivel` vinda da exceção é `semantica` e, sem motivo, vai a `pendentes` e a carga recusa (`referencia.ts:243` e `310-313`, que já citam `tabela:chave`); o `--motivo-chave` aceita `ref_workflow` e chave `79\|333` (`coleta-comando.ts:27`, chave `quadro_id\|workflow_id` por `chaveDe`, `referencia.ts:197`). O `vigenteEm` (`referencia.ts:361-369`) já distingue `correcao` de `processo` pela coluna `motivo`. |
| A2 | resolvido | §0, §1, §3.3 e T-B2.3: granularidade `frente` (`normalizador.ts:167`). |
| A3 | resolvido | §2.1 e T-A4.1: a Q4 filtra também por equipe; o total pode subir e vai ao dono como número novo; "menor que antes" só para 7, 9 e 332, por consulta de leitura do dono. |
| A4 | resolvido | Versão `098:wf333-nivel-feature` retirada; referência no `base` da exceção e no ADR 0032. |
| A5 | resolvido | 0043 (B1) e 0044 (B2), com renumeração pelo `forge-check sobreposicao` sem mudar conteúdo. |
| A6 | resolvido | Teste unitário em TS com `slug.ts` (T-B1.2a) e checagem SQL dos times 1 a 3 no `up` (T-B1.2). |
| A7 | resolvido | Down apaga `correcao-098-E4`, reabre com o gatilho desligado só na transação e o religa; T-B1.5 prova o gatilho ativo depois do down. |
| A8 | resolvido | Caminhos completos e testes existentes no §4. |
| A9 | resolvido | A nota `workflow_sem_time` fica e é contada, como no quadro 35 (comentário H-1 em `normalizador.ts:324`); T-B2.3 a cobre. |
| A10 | resolvido | Parágrafo e coluna "Segurança" do §4: todo lote com diff leva `revisao-seguranca`; B3 é operação sem diff. |

Achado novo do delta:
- A11 (recomendado) docs/architecture/features/098-plano.md:141 · No B3, `--motivo-chave=ref_workflow:79|333=...` tem `|`, que o shell lê como pipe; o brief da operação deve trazer o argumento entre aspas simples (`'--motivo-chave=ref_workflow:79|333=correcao'`). Não muda o código do B2.

Veredito do delta: **aprovado**. A1, A2 e A3 resolvidos no texto do plano; A4 a A10 atendidos; A11 vai ao brief do B3. B0, B1, B2, A2 e A3 podem abrir pela ordem da tabela "Corte em branches"; a classe de cada lote fica como acima, confirmada por `forge-check classe` no head de cada PR.
