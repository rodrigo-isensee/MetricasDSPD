# Pedido 116: filtro Setor nas métricas do Acelerato, com a Equipe amarrada ao setor

Pedido 116, etapa E1.1 (`software-architect`). Ordem do dono de 26/11 (cartão K-664): "Nas metricas do acelerato precisa ter filtro por setor, amarrando as equipes do setor". Este documento é só desenho, sem código. Li o código na worktree do back `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-back` (develop `e2216dd4`) e na do front `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-front` (develop `039a6ac2`). Os caminhos `server/...`, `packages/...`, `docs/architecture/fontes/...` e `docs/api/...` são relativos à worktree do back; os `web/...`, à do front.

**Afrouxa regra: sim, um controle.** Os testes `server/tests/metricas.setor.test.ts:48` e `:75` exigem hoje que a Sustentação e a tendência dela recusem `setor` (400), e `docs/api/metricas.md:34` diz "o Setor é só do BusinessMap". A ordem do dono pede justamente o Setor no Acelerato, então esses dois casos trocam de sentido no B3b (§4). A guarda que eles protegiam (BusinessMap e Acelerato nunca se misturam) continua com um teste mais forte (§3, "Separação das fontes"). Nenhum texto de `docs/regras/` nem de `tests/config.json` muda.

**Mecanismo novo: nenhum.** O desenho reaproveita o `ref_dominio` do Acelerato e o `ac:ref-sync` que já existem, o mesmo `setorId` opcional do contrato de opções do fluxo e a cascata `equipesDoSetor` do front.

## Resumo

| Pergunta do brief | Resposta | Onde |
|---|---|---|
| De onde vem o setor de cada equipe do Acelerato | A base não tem esse dado: nem a fonte (allow-list), nem o `dim_chamado`, nem o `ref_dominio` do Acelerato. O desenho cria uma lista nova, `setor_equipe`, no arquivo versionado `docs/architecture/fontes/acelerato-dominio.json` (código = chave da equipe, rótulo = nome do setor), gravada pelo `ac:ref-sync` no `dspd_ac.ref_dominio`. O conteúdo (qual setor cada equipe tem) vem do dono | §2, P-116-1, P-116-2 |
| Chamado sem equipe | Não existe na base de cálculo hoje: o coletor só traz chamados cuja equipe está no recorte (`server/src/modulos/acelerato/sql.ts:24`, `equipe_key IN (<equipes>)`), e o corte único descarta `equipe IS NULL` (`server/src/modulos/referencia/cortes.ts:6`). Nada muda | §2 |
| Equipe sem setor | Pergunta ao dono: fica de fora quando há setor escolhido (como no fluxo) ou ganha a opção "Sem setor" | P-116-3 |
| Muda o contrato? | Sim, mas só com campos opcionais e compatíveis: `setores` e `equipes[].setorId` nas opções da Sustentação, e `setor` opcional em `FiltrosSustentacao`. O front lê as respostas descartando chaves que não conhece (ADR 0036 D3, `packages/contratos/src/validacao.ts:129-138`), e o front de hoje nunca manda `setor` à Sustentação | §3 |
| Back e front | 4 lotes de back e 3 de front, um comportamento por lote, com no máximo 10 arquivos cada | §4 |

## 1. Como funciona hoje

### Sustentação (Acelerato): filtro de equipe
- **Contrato:** `FiltrosSustentacao = { equipe: slug[], prioridade, periodo }` (`packages/contratos/src/filtros.ts:51-56`). Opções: `{ dominio: 'acelerato', equipes: {id,nome}[], prioridades, recorte?, historico }`, sem `setores` nem `setorId` (`packages/contratos/src/referencia.ts:28-37`).
- **Rota:** `querySustentacaoSchema` é `.strict()` e aceita só `equipe`, `prioridade` e o período (`server/src/modulos/metricas/schemas.ts:61-71`). A tendência da Sustentação usa `queryTendenciaSchema` (só `dataReferencia` e `equipe`, `:78-83`). `setor` recebe 400 nos dois casos.
- **Opções:** `lerEquipesAC` faz `DISTINCT equipe` em `dim_chamado` com o corte único (`server/src/modulos/referencia/repositorio.ts:104-110`); `equipesPorSlug` monta `id = slug(nome)` (`server/src/modulos/referencia/servico.ts:72-76`).
- **Biblioteca:** `ChamadoCalc.equipeId = slug(c.equipe)` (`packages/metricas/src/acelerato/indice.ts:93`); `filtrarAC` aplica `equipes.includes(x.equipeId)` (`packages/metricas/src/acelerato/comum.ts:27-43`). A tendência aplica o mesmo filtro (`packages/metricas/src/acelerato/tendencia.ts:26-31`).
- **Dado:** `dim_chamado.equipe` guarda o **nome** da equipe, sem a chave (`deploy/sql/consolidado.sql:657`). A chave (`equipe_key`) só existe na linha de origem, onde define o recorte.
- **Front:** a aba Sustentação mostra `['equipe', 'prioridade', 'periodo']` (`web/src/features/filtros/paineis.ts:66-73`). O bloco Sustentação do Resumo usa `useFiltros('sustentacao', { prefixo: 'sust_' })` e manda a equipe para S1, S2, S3 e `TENDENCIA_SUST` (`web/src/features/operacional/resumo/BlocoSustentacao.tsx:22-35`). A cascata Setor → Equipe roda só no BusinessMap (`web/src/features/filtros/useFiltros.ts:123-134`; o teste `web/src/features/filtros/setor.test.tsx:372` garante que a Sustentação não sofre cascata).

### Recorte da Sustentação no `ref_dominio` (K-215)
- `docs/architecture/fontes/acelerato-dominio.json` traz `tipo_recorte` (1 item), `organizacao_recorte` (2) e `equipe` (20 itens; código = chave numérica, rótulo = nome). O `ac:ref-sync` (`server/src/modulos/referencia/dominio-acelerato.ts`) grava no `dspd_ac.ref_dominio`: tudo ou nada, só INSERT de vigência nova e UPDATE de `vigente_ate`, e uma versão de critério (T2.6) por hash e dia, com `afeta` declarado no arquivo.
- `CAMPOS_RECORTE = ['tipo_recorte', 'organizacao_recorte', 'equipe']` define a consulta da coleta, e o hash dessas listas trava a coleta quando muda sem reconhecimento (`server/src/modulos/acelerato/controle.ts:37`, `:81-85`).
- K-215 no quadro: o back está pronto (`lerRecorteAC` devolve os rótulos vigentes em `opcoes.recorte`). O front ficou parcial na `feature/087-k215-recorte-sust` (5e051a37), à espera do dono sobre `textoEquipes` supor a marca pela primeira palavra (K-331). **Este pedido não depende do K-215 e não o resolve.** Também não usa a primeira palavra do nome para nada (ver P-116-2).

### Setor e Equipe no BusinessMap (o modelo a seguir)
- O setor de cada quadro vem do dicionário versionado (`businessmap-dominio.json`, lista `setores`), gravado em `dspd_bm.ref_dominio` com `campo = 'setor_quadro'` (código = quadro, rótulo = nome do setor sem sobrenome). Uma lista fechada no código (`SETORES_FECHADOS`, 6 pares, `server/src/modulos/referencia/setor.ts:24-31`) recusa na carga e descarta na leitura qualquer par fora dela. Setor novo exige mudança de código e pergunta ao dono.
- `setor_centro_custo` (K-600 L3) é outra lista do mesmo dicionário (centro de custo → setor), usada no apontamento. Gravou uma versão de critério sem métrica marcada. É o precedente de "lista de referência sem mudança de cálculo".
- Opções do fluxo: `equipes[].setorId` (opcional) e `setores[]` (`packages/contratos/src/referencia.ts:6-19`; `server/src/modulos/referencia/servico.ts:53-69`).
- Cálculo: o card ganha `slugSetor` pelo quadro **atual** (`packages/metricas/src/businessmap/indice.ts:121`, `:194`). `selecionar` aplica setor e equipe juntos, como interseção (`packages/metricas/src/businessmap/comum.ts:52-74`). Setor sem item resulta em recorte vazio, nunca em erro.
- Guarda: `server/tests/times-sem-comparacao.test.ts:78-89` impede GROUP BY, contagem, soma, ordenação ou bloco por setor na biblioteca e nas consultas.
- Front: `equipesDoSetor` e `equipesForaDoSetor` (`web/src/features/filtros/cascataSetor.ts`). Uma equipe escolhida fora do setor sai da seleção, e a saída é anunciada (`BarraFiltros.tsx:175-203`). Com 2 ou mais setores aparece o aviso "Resultado consolidado de N setores. O sistema não compara setores." (`BarraFiltros.tsx:340-342`).
- A ADR 0020 trata da proteção de pessoa no coletor, não do setor. O setor do BusinessMap não tem ADR própria: está no plano 097 (L10a, L10b) e no P-110-50 (K-342).

## 2. Origem do dado

### O que existe e o que não existe
- **Na fonte:** a lista fechada de colunas do Acelerato (`server/src/modulos/acelerato/listas-fechadas.ts:15`, `sql.ts:15`) traz `organizacao_key`, `organizacao`, `equipe_key` e `equipe`. Não traz setor, departamento nem grupo. A busca por `departamento|setor|grupo|area` em `server/src/modulos/acelerato/` não acha campo de origem. Não há onde ler o setor no Acelerato sem mudar a allow-list, e mudá-la para um campo que nem sabemos se existe não se justifica.
- **No BusinessMap:** `setor_quadro` liga **quadro** a setor, e as equipes do Acelerato não são quadros. Ler `dspd_bm.ref_dominio` para resolver uma equipe do Acelerato cruzaria as fontes na leitura, e a regra inviolável proíbe. Fica descartado.
- **Conclusão:** precisamos de uma referência nova, mantida pelo dono (conteúdo) e pelo time (formato e validação), no mesmo mecanismo das outras listas do Acelerato.

### Desenho da referência
- **Lista nova `setor_equipe`** em `docs/architecture/fontes/acelerato-dominio.json`, gravada em `dspd_ac.ref_dominio` pelo `ac:ref-sync`:
  - `codigo` = chave numérica da equipe (o mesmo código da lista `equipe`; entra em `CAMPOS_DE_CHAVE`). Usar a chave, e não o nome, deixa o mapa estável se a equipe for renomeada.
  - `rotulo` = nome do setor, aceito só se estiver na lista fechada de setores da Sustentação (a definir pela P-116-1) e se passar em `rotuloDeSetorSeguro` (sem sobrenome em caixa alta, sem arroba).
  - Na carga, recusa: código que não está na lista `equipe` do mesmo arquivo; rótulo fora da lista fechada; código repetido (já é recusado hoje). Uma equipe tem no máximo um setor: o índice único `uq_ref_dominio_vigente (campo, codigo)` já garante isso (`deploy/sql/consolidado.sql:713`). **Sem migração.**
  - Fora de `CAMPOS_RECORTE`, de `CAMPOS_VOCABULARIO` e de `GRUPOS_DE_LISTA`. Assim a lista não muda `recorte_sha256` nem `vocabulario_sha256` e não trava a coleta. Um teste confere isso.
  - Versão de critério com `afeta: []`, como o precedente do `setor_centro_custo`: com Setor = "Todos", nenhum número publicado muda. O setor é só recorte.
- **Leitura (API, papel `dspd_api`):** junta `setor_equipe.codigo` com `equipe.codigo`, os dois vigentes no `dspd_ac.ref_dominio`, e devolve pares `(slug(rótulo da equipe), nome do setor)`. O `dspd_api` já tem `SELECT` em `dspd_ac.ref_dominio` (`deploy/sql/9000_grants.sql:299`), então **não há grant novo**. Nenhuma coluna de pessoa entra nem sai.
- **Ligação com o chamado:** `dim_chamado` só tem o nome da equipe. A ligação é `slug(dim_chamado.equipe) == slug(rótulo da equipe no ref_dominio)`, o mesmo id que o filtro de equipe usa hoje (`indice.ts:93`). Se o nome do Acelerato divergir do rótulo do arquivo, a equipe fica sem setor e o servidor registra um aviso só com o slug, sem quebrar a leitura (o mesmo padrão de `lerSetoresBM`, `repositorio.ts:74-76`). É o risco R1 (§5).
- **Equipe do chamado:** vale a equipe atual do chamado (a única em `dim_chamado`), como o fluxo usa o quadro atual do card. Confirmar na P-116-5.
- **Vigência:** vale o mapa vigente na data da consulta, como no fluxo. Uma equipe que muda de setor muda o recorte do setor no histórico inteiro, e a vigência fica registrada no `ref_dominio` (nada é sobrescrito).

## 3. Comportamento (E1, E3) e contrato

### Comportamento
- **Opções:** `GET` das opções da Sustentação passa a trazer `setores: {id, nome}[]` (id = slug do nome, ordem alfabética) e `setorId` em cada equipe que tem setor. Proposta técnica: só entram em `setores` os setores com pelo menos uma equipe presente nas opções, para não oferecer setor que sempre filtra para vazio. É a única diferença em relação ao fluxo, que lista os 6 setores do dicionário. A UX confirma na revisão.
- **Cálculo:** `setor` (CSV de slugs, teto de 50 como o do apontamento) entra em `querySustentacaoSchema` e na tendência da Sustentação. A biblioteca aplica setor e equipe juntos, como interseção, na mesma função `filtrarAC`. Setor sem chamado resulta em recorte vazio (n = 0, "menos de 20"), nunca em erro. Setor = "Todos" deixa tudo como está hoje (regressão protegida por teste de igualdade com o `e2216dd4`).
- **Front:** o Setor aparece antes da Equipe de sustentação, com a mesma cascata, o mesmo anúncio de equipe que sai da seleção e o mesmo aviso de consolidado com 2 ou mais setores (E3). Os filtros da Sustentação continuam sem herdar nada do fluxo: o `setor` do fluxo não passa para a Sustentação, nem o contrário (`useFiltros.ts:204`, "nunca se herdam"). Se a P-116-1 der os mesmos nomes de setor, os slugs coincidem, mas cada aba guarda o seu (a Sustentação não está na memória de sessão do fluxo, `web/src/features/filtros/memoria.tsx:4`).

### Contrato (aditivo e compatível)
| Peça | Mudança | Compatibilidade |
|---|---|---|
| `opcoesFiltroSustentacaoSchema` | `equipes` passa a usar `opcaoEquipe` (`setorId` opcional); `setores: opcao[]` opcional | Servidor antigo segue válido (campos opcionais); front antigo descarta as chaves novas (leitura de ADR 0036 D3) |
| `FiltrosSustentacao` | `setor?: string[]` (slug) | Opcional: as chamadas de hoje não mudam |
| Query da Sustentação e de `TENDENCIA_SUST` | aceita `setor` | Front antigo nunca o manda. Front novo contra servidor antigo levaria 400, por isso a ordem dos lotes é back, publica, depois front |
| `OpcoesFiltroSustentacao` (interface) | `setores?` e `equipes` com `setorId?` | Resolve junto o A6 do review 110 (interface alinhada ao esquema) |

### Separação das fontes (o que substitui o controle trocado)
- A biblioteca do Acelerato recebe o mapa equipe → setor pela `ConfigAC`, montado só a partir de `dspd_ac`. Um teste estático confere que `server/src/modulos/referencia/repositorio.ts` (função nova `lerSetoresAC`) e `packages/metricas/src/acelerato/` não citam `dspd_bm`, `S.bm`, `setor_quadro` nem `setorDoQuadro`.
- `times-sem-comparacao.test.ts:78-89` passa a varrer também os arquivos do Acelerato que usam o setor: nada agrupa, conta, ordena nem compara por setor.
- Na Sustentação, um slug de setor que não está nas opções do Acelerato resulta em recorte vazio, como o slug de equipe desconhecido faz hoje (`docs/api/metricas.md:30`).

### Segurança, LGPD e observabilidade
- Nenhum dado de pessoa: o código é uma chave organizacional e o rótulo é nome de setor, conferido por `textoSeguro` e `rotuloDeSetorSeguro`. Não há grant novo nem coluna nova.
- Entrada nova da API: `setor` validado como slug, com teto de itens, numa rota estrita. É o mesmo padrão do fluxo e do apontamento. **Sem gatilho de segurança novo** (nenhum item de autenticação, dado pessoal, webhook, CI, Docker ou dependência nova). Se o Jarvis quiser confirmação, o `security-engineer` pode olhar só o B1 (validação da carga).
- Aviso estruturado (pino, só slugs e códigos) para equipe sem setor e para par recusado na leitura.

## 4. Lotes

Regras do corte: até 10 arquivos que contam por lote (testes e `changelog.d/` não contam; docs gerados contam) e um comportamento por lote. A lista de cada lote é fechada: arquivo fora dela volta ao arquiteto antes do commit. Se o `docs:check` exigir fotografia regenerada fora da lista e o lote passar de 10, ele volta ao arquiteto para corte. Nenhum lote lê o BusinessMap na Sustentação. Os de front também passam pela revisão de UX.

### Ordem
1. **B1** (`node-backend`): pode começar já com o formato e a validação, desde que a lista fechada de setores (P-116-1) esteja respondida. O conteúdo `setor_equipe` do arquivo entra no próprio B1 se a P-116-2 já tiver resposta; senão entra num commit de dados depois (só o JSON, 1 arquivo).
2. **B2** (`node-backend`): depois do B1 (lê a lista). Publica `@metricas-dspd/contratos` com versão menor nova.
3. **B3a** (`node-backend`): depois do B2, no mesmo agente (mesmo `packages/contratos/src/filtros.ts`). Publica `contratos` e `metricas` com versão menor nova.
4. **B3b** (`node-backend`): depois do B3a.
5. **F0** (`react-frontend`): depois de B2, B3a e B3b mesclados e publicados.
6. **F1** (`react-frontend`): depois do F0, e da P-116-3 (comportamento de "Sem setor").
7. **F2** (`react-frontend`): depois do F1 e só se a P-116-4 for (b).
8. **QA** em cada lote, no mesmo head do review; no fim, E2E da aba Sustentação na base fictícia e conferência na base de homologação depois do `ac:ref-sync`.

Paralelo possível: o QA prepara os testes do B3a e do F1 enquanto o B1 e o B2 rodam. A UX revisa o F1 enquanto o F2 espera a P-116-4.

### B1 (node-backend): lista `setor_equipe` na referência do Acelerato
- Comportamento: o `ac:ref-sync` grava a lista `setor_equipe`, validada contra a lista `equipe` e a lista fechada de setores, sem mexer no recorte da coleta.
- Arquivos que contam (2, ou 3 com P-116-1 = b/c): `server/src/modulos/referencia/dominio-acelerato.ts` (`CAMPOS_DOMINIO`, `CAMPOS_DE_CHAVE` e validação cruzada no `superRefine`), `docs/architecture/fontes/acelerato-dominio.json` (lista, `regra` descrevendo o campo e `versao_criterio` com `afeta: []`; nenhuma página de `docs/tecnica`, `docs/operacao` ou `docs/engineering` descreve o arquivo, então não há outra a atualizar), e `server/src/modulos/referencia/setor.ts` só se a P-116-1 pedir lista fechada própria da Sustentação.
- Não contam: `server/tests/dominio-acelerato.test.ts`, `server/tests/dominio-acelerato.pg.test.ts` (ou o `.pg` equivalente), `changelog.d/feature-116-setor-equipe-ac.md` (com a ação do dono: rodar `ac:ref-sync` depois da release).
- Teto: 60 linhas de produção e 150 de teste.
- Testes: carga com par válido grava 1 linha e 1 versão com `afeta` vazio; segunda carga igual não grava nada; código fora da lista `equipe` recusa a carga inteira, sem o valor na mensagem; rótulo fora da lista fechada recusa; rótulo com sobrenome em caixa alta ou arroba recusa; código não numérico recusa; `hashesDasListas` dá o mesmo `recorte_sha256` e o mesmo `vocabulario_sha256` com e sem a lista nova (a coleta não trava).
- Oráculo: `pnpm --filter @metricas-dspd/server exec vitest run tests/dominio-acelerato` verde, com o teste do rótulo fora da lista vermelho no `e2216dd4`; `pnpm run pronto`.

### B2 (node-backend): opções da Sustentação com setores e `setorId`
- Comportamento: as opções da Sustentação trazem `setores` e o `setorId` de cada equipe que tem setor.
- Arquivos que contam (7): `packages/contratos/src/referencia.ts`, `packages/contratos/src/filtros.ts` (interface `OpcoesFiltroSustentacao`), `packages/contratos/package.json`, `server/src/modulos/referencia/repositorio.ts` (`lerSetoresAC`: junção pelo código, filtro pela lista fechada, aviso só com códigos), `server/src/modulos/referencia/servico.ts` (`equipesPorSlug` com `setorId`; `setores` só com equipe presente), `docs/api/openapi.json`, `docs/api/metricas.md` (opções da Sustentação).
- Não contam: `packages/contratos/src/referencia.test.ts`, `server/tests/opcoes-recorte.test.ts`, `server/tests/opcoes-recorte.pg.test.ts`, `changelog.d/feature-116-opcoes-setor-ac.md`.
- Teto: 70 linhas de produção e 150 de teste.
- Testes: base com 3 equipes, 2 mapeadas para setores diferentes e 1 sem setor: `setores` traz os 2 em ordem alfabética, a equipe sem setor vem sem `setorId`; setor sem equipe presente não aparece; par recusado na leitura (rótulo fora da lista) é descartado com aviso que só cita o código; resposta sem nenhum mapa (lista vazia) é igual à de hoje (`setores` ausente); esquema aceita a resposta antiga e a nova; leitura do front descarta `setores` num esquema antigo (teste de leitura existente, `packages/contratos/src/leitura.test.ts:71`).
- Oráculo: `pnpm --filter @metricas-dspd/contratos test` e os testes de opções do server verdes; `pnpm run docs:check` verde; `pnpm run pronto`.

### B3a (node-backend): recorte por setor na biblioteca do Acelerato
- Comportamento: com `setor` no filtro, a biblioteca conta só os chamados das equipes desse setor (interseção com `equipe`).
- Arquivos que contam (8): `packages/contratos/src/filtros.ts` (`setor?` em `filtrosSustentacaoSchema`), `packages/metricas/src/acelerato/modelo.ts` (`ConfigAC.setores_equipe?`: `{ equipe, setor }[]`, opcional para o mock e os dublês), `packages/metricas/src/acelerato/indice.ts` (`setorId` no `ChamadoCalc`), `packages/metricas/src/acelerato/comum.ts` (`filtrarAC`), `packages/metricas/src/acelerato/tendencia.ts` (parâmetro `setor`), `docs/tecnica/biblioteca-de-calculo.md`, `packages/metricas/package.json`, `packages/contratos/package.json`.
- Não contam: `packages/metricas/src/acelerato/setor.test.ts` (novo), `server/tests/times-sem-comparacao.test.ts` (guarda estendida ao Acelerato), `changelog.d/feature-116-setor-calculo-ac.md`.
- Teto: 50 linhas de produção e 250 de teste.
- Testes: contexto com equipes A e B no setor X e C no setor Y: S3 com `setor = [x]` igual a S3 com `equipe = [a, b]`; `setor = [x]` com `equipe = [c]` dá recorte vazio; `setor = [x, y]` igual a "Todos" quando todas as equipes têm setor; setor desconhecido dá n = 0 sem erro; sem `setores_equipe` na config, `setor = [x]` dá vazio e "Todos" segue igual; propriedade: para todas as métricas da Sustentação (S1 a S12, EI_SUST, TENDENCIA_SUST), `setor` ausente dá o mesmo resultado que o código do `e2216dd4`; a reclassificação do S7 (`selecionarReclassificacaoS7`) também respeita o setor; guarda estática: nada em `acelerato/` agrupa, conta ou ordena por setor, nem cita `setorDoQuadro`/`slugSetor`.
- Oráculo: `pnpm --filter @metricas-dspd/metricas test` verde, com o teste do recorte X vermelho no `e2216dd4`; `pnpm run docs:check`; `pnpm run pronto`.

### B3b (node-backend): rotas da Sustentação aceitam `setor`
- Comportamento: a Sustentação e a tendência dela aceitam `setor` e o servidor passa o mapa equipe → setor à biblioteca.
- Arquivos que contam (6): `server/src/modulos/metricas/schemas.ts` (`querySustentacaoSchema` e um `queryTendenciaSustSchema` com `setor`), `server/src/modulos/metricas/rotas.ts` (tendência da Sustentação), `server/src/modulos/metricas/mapa.ts` (`LinhasAC.setoresEquipe` → `ConfigAC`), `server/src/modulos/metricas/servico.ts` (`carregarAC` chama `lerSetoresAC`), `docs/api/metricas.md` (linhas 30 e 34), `docs/api/openapi.json`.
- Não contam: `server/tests/metricas.setor.test.ts` (**os casos `:48` e `:75` trocam de sentido: este é o controle trocado declarado no topo**), `server/tests/metricas.historico-ac.test.ts` ou um `.pg` novo de ponta a ponta, `changelog.d/feature-116-rota-setor-ac.md`.
- Teto: 40 linhas de produção e 150 de teste.
- Testes: `GET /metricas/S3?setor=x` responde 200 e conta só as equipes de X; `setor=X Maiúsculo` dá 400; 51 setores dão 400; `TENDENCIA_SUST?setor=x` responde 200; visão geral continua recusando `setor`; a chave de cache do servidor muda com `setor` (`servico.ts:98` já inclui `lista(o.setor)`, e o teste confirma); ponta a ponta no PostgreSQL: `ac:ref-sync` com o arquivo de teste, depois S3 com setor igual à soma das equipes dele.
- Oráculo: `pnpm --filter @metricas-dspd/server test` (e o `.pg` com `--maxWorkers=1`) verde; `pnpm run docs:check`; `pnpm run pronto`.

### F0 (react-frontend): front nas versões novas
- Comportamento: o front consome as versões de `contratos` e `metricas`/mock publicadas pelos lotes B.
- Arquivos que contam (2): `web/package.json`, `pnpm-lock.yaml`.
- Oráculo: vitest da web e E2E verdes sem mudança de tela.

### F1 (react-frontend): Setor e Equipe amarrados na aba Sustentação
- Comportamento: na aba Sustentação, escolher um setor mostra só as equipes dele e manda `setor` às métricas.
- Arquivos que contam (7): `web/src/features/filtros/paineis.ts` (`setor` em `filtros` e `params` da Sustentação), `web/src/features/filtros/cascataSetor.ts` (`OpcaoEquipe` dos dois domínios, cada um com as suas opções), `web/src/features/filtros/useFiltros.ts` (`comCascata` e chips também no Acelerato, com as opções do Acelerato), `web/src/features/filtros/BarraFiltros.tsx` (opções de setor do domínio da aba; `equipesDoSetor` também no Acelerato), `web/src/features/filtros/codec.ts` (`lerSustentacao`, `escreverSustentacao`, `colapsarTodos`, `idsDe('setores')` no Acelerato), `web/src/features/filtros/contarAtivos.ts`, `web/src/features/exportar/modelo.ts` (setor no texto do arquivo, com o nome vindo das opções do Acelerato).
- Não contam: `web/src/features/filtros/setor.test.tsx` (o caso `:372` "Sustentação não sofre a cascata" passa a "Sustentação tem a própria cascata, com as opções do Acelerato"), `web/src/features/filtros/cascataSetor.test.ts`, E2E da Sustentação.
- Teto: 80 linhas de produção e 250 de teste.
- Testes: setor X na Sustentação deixa só as equipes de X no filtro; equipe de Y escolhida sai e o anúncio a cita; 2 setores mostram o aviso de consolidado; resposta sem `setores` (servidor antigo) esconde o Setor e não restringe as equipes; `setor` da URL do fluxo não aparece na Sustentação, e vice-versa; a query enviada leva `setor=x` (o `filtrosParaQuery` já serializa `setor`, `web/src/data/http/filtrosParaQuery.ts:13`).
- Oráculo: vitest da web verde; E2E da aba Sustentação com o mock: setor escolhido, lista de equipes reduzida e S3 igual à soma das equipes do setor; `pnpm run pronto`. Depois, revisão de UX.

### F2 (react-frontend): Setor no bloco Sustentação do Resumo (só se P-116-4 = b)
- Comportamento: o bloco Sustentação do Resumo aplica o setor (`sust_setor`) a S1, S2, S3 e à tendência, como o bloco Fluxo faz.
- Arquivos que contam (até 5): `web/src/features/operacional/resumo/BlocoSustentacao.tsx`, `web/src/features/operacional/resumo/consultas.ts` (`filtrosTendencia` com setor para a Sustentação), `web/src/features/operacional/resumo/FiltroEquipeBloco.tsx` (se a UX pedir o controle de setor no bloco), `web/src/app/RedirecionaSustentacao.tsx` (leva `sust_setor`), `web/src/features/filtros/LinhaFiltrosGuardados.tsx`.
- Teto: 60 linhas de produção e 150 de teste. O controle visual depende da especificação curta da UX (o bloco Fluxo não tem controle de setor próprio, só lê da URL).
- Oráculo: vitest da web e E2E do Resumo: com `sust_setor=x` na URL, o S3 do bloco é igual ao da aba Sustentação com o mesmo setor e período; `pnpm run pronto`.

### QA (qa-engineer)
Parecer em `docs/qa/116-*.md` por lote. Oráculo externo na base de homologação, depois do `ac:ref-sync`: para um setor, o S3 de 12 semanas é igual à soma dos S3 de cada equipe dele, consultadas uma a uma; e "Todos" é igual ao de antes da release.

## 5. Riscos e dependências
- **R1, nome divergente:** `dim_chamado.equipe` vem do Acelerato e o rótulo de `equipe` vem do arquivo. Se divergirem (ex.: "PROJETO NOVA ERA " com espaço no fim), o slug absorve espaço e caixa, mas um nome renomeado no Acelerato perde o setor. Mitigação: aviso estruturado com o slug e um teste "real" no padrão de `server/tests/dominio-acelerato-real.test.ts`, que confere se toda equipe do recorte tem slug igual ao dos chamados na base de homologação.
- **R2, cache da base:** o servidor reaproveita a base do Acelerato enquanto a marca d'água da coleta não muda (`servico.ts:215`). O mapa lido na carga só vale depois da próxima coleta ou de um reinício, como já acontece com o setor do fluxo. O changelog do B1 avisa o operador. Se isso incomodar o dono, vira cartão próprio (não está neste pedido).
- **R3, ordem de publicação:** front novo contra servidor antigo leva 400 em `setor`. A ordem B → publica → F0 → F1 evita isso, e a homologação valida.
- **R4, conteúdo do dono:** sem a P-116-2 respondida, a lista fica vazia e o Setor não aparece na Sustentação (opções sem `setores`). O código pode ir à `develop` assim, sem efeito visível.
- **Dependência:** nenhuma com o K-215. O F1 mexe em `BarraFiltros.tsx` e `useFiltros.ts`; se outro cartão do `react-frontend` estiver neles (pedido 113 ou 115), o F1 espera (1 cartão por agente).

## 6. Perguntas ao dono

Texto pronto para o Jarvis registrar no pedido. Nenhuma está decidida neste documento.

- **P-116-1, quais setores existem na Sustentação.** (a) os mesmos 6 setores do BusinessMap (Sistemas Corporativos, Escritório de Processos e Projetos, Sistemas de Vendas e Operações, Plataformas, Ciência de Dados, Marketing e Vendas), só como nomes, numa lista guardada do lado do Acelerato, sem ler o BusinessMap; (b) uma lista própria da Sustentação, com os nomes que o dono der; (c) os 6 do BusinessMap mais setores que só a Sustentação tem. **Recomendação: (a)**, porque o pedido diz "como o Setor e Equipe do BusinessMap" e o mesmo nome evita duas leituras do mesmo setor. A equipe que não couber em nenhum dos 6 é tratada pela P-116-3. Afrouxa: não.
- **P-116-2, o setor de cada equipe do recorte.** Preencher a coluna "Setor" (um setor por equipe, ou "nenhum"):

  | Código | Equipe (rótulo do recorte) | Setor |
  |---|---|---|
  | 7 | SSSC TOTVS | ? |
  | 202 | SSSC INTERNO | ? |
  | 9 | SSSC SENIOR | ? |
  | 8 | UNIFIQUE MÓVEL - BTV | ? |
  | 332 | SSSC FLUIG | ? |
  | 145 | SEPR - PROJETOS | ? |
  | 259 | SEPR - SSSC | ? |
  | 165 | SSVO - MELHORIAS - INTEGRADOR PROTHEUS | ? |
  | 194 | SSSC PROJETOS | ? |
  | 103 | PROJETO NOVA ERA | ? |
  | 6 | TI INFRAESTRUTURA | ? |
  | 318 | GOVERNANÇA DE TI | ? |
  | 27 | SEGURANÇA DA INFORMAÇÃO - GOVERNANÇA DE SI E PRIVACIDADE | ? |
  | 129 | PROJETO NOVA ERA - FLUIG | ? |
  | 196 | SSSC INFRA | ? |
  | 205 | SSVO - UPDATES | ? |
  | 229 | SSVO - SERVICEDESK - MINHA UNIFIQUE | ? |
  | 261 | SEPR - SI | ? |
  | 342 | SSSC PAYTRACK | ? |
  | 343 | SSSC GUPY | ? |

  Os nomes têm prefixos (SSSC, SEPR, SSVO) que parecem siglas de setor, mas o desenho não usa isso: deduzir o setor do nome seria resolver regra de negócio por inferência. **Recomendação:** o dono preenche, e o time grava no arquivo versionado. Afrouxa: não.
- **P-116-3, equipe sem setor quando um setor está escolhido.** (a) a equipe só aparece com Setor = "Todos" e sai quando há setor escolhido, como no fluxo; (b) o filtro ganha a opção "Sem setor", que reúne essas equipes, como o apontamento faz (`sem-setor`). **Recomendação: (a)**, porque é o comportamento que o pedido manda copiar e não cria uma opção que só existe na Sustentação. Afrouxa: não.
- **P-116-4, onde o Setor aparece.** (a) só na aba Sustentação; (b) na aba Sustentação e no bloco "Chamados de suporte · Acelerato" do Resumo (S1, S2, S3 e a tendência), como o bloco Fluxo já recorta por setor. **Recomendação: (b)**, porque o pedido fala em "métricas do Acelerato", e o Resumo mostra métricas do Acelerato. O F2 fica atrás de uma especificação curta da UX. Afrouxa: não.
- **P-116-5, qual equipe vale para o chamado.** (a) a equipe atual do chamado, como o fluxo usa o quadro atual do card; (b) a equipe na abertura do chamado (pede ler o histórico `dim_chamado_versao`, mais esforço). **Recomendação: (a)**, porque é o que a base guarda hoje e o que o filtro de equipe já usa. Afrouxa: não.
