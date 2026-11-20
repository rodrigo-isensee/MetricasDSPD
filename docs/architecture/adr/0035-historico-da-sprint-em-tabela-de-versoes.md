# 0035 - Histórico das datas da Sprint: tabela de versões append-only ao lado da `dim_sprint`

Estado: proposta adiada pela decisão do dono P-110-38 (2026-11-19 08:57, opção A: T8 e T15 de períodos passados recalculam, como as outras métricas). A migração não é escrita; o desenho D1 a D5 fica guardado para se o dono mudar a decisão. Data: 2026-11-19.
Propósito: guardar na base analítica cada estado da janela de execução das Sprints, sem sobrescrever o anterior, sem mudar nenhum número publicado até o dono decidir como o passado é lido. Público: tech-lead, node-backend, qa-engineer, security-engineer, devops-engineer. Revisão: 2026-12-19.

- Origem: K-408, pedido 110 (E2.265, lote 1 de `docs/engineering/110-backlog-lotes.md`). Análise anterior: `docs/architecture/109-k408-dim-sprint-historico.md` (pedido 109, E1.1), que recomendou manter a projeção e perguntou ao dono (P-1). Esta ADR não contradiz aquela análise: ela desenha a guarda que a análise deixou como esboço e separa **guardar** (técnico, esta ADR) de **ler como estava** (regra de negócio, do dono).
- Relacionadas: ADR 0016 (SCD2 só onde muda o significado; padrão `*_versao` sem `vigente_ate`), ADR 0011 (biblioteca única T2.5), ADR 0020 (proteção de pessoa: nenhuma coluna de pessoa nova).
- Afrouxa regra? Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai ou muda; a tabela nova acrescentaria uma guarda, e com o adiamento nada muda.
- Revisão de modelagem: aprovada pelo tech-lead no review E2.277 (`docs/reviews/110-bl1-dim-sprint.md`), com A3 e A4 a incorporar antes de a migração ser escrita (A4 já no texto de D3; A3 anotado em D1). Vale para quando a ADR reabrir.

## Decisão do dono

DECISÃO DO DONO (2026-11-19 08:57): P-110-38 (pergunta K-408 do pedido 109, de 2026-11-17 22:34), registrada em `docs/pedidos/110-ship-to-production.md` (`## Decisões`) → "A": quando o início ou o fim real de uma Sprint muda depois no BusinessMap, T8 e T15 de períodos passados recalculam, como as outras métricas; a ADR 0035 fica como proposta guardada e a migração não é escrita · reabre se: o dono pedir que T8 ou T15 de período passado fiquem congelados (resposta B à P-1 da análise 109), por exemplo depois de o oráculo da análise 109 (§3) contar mais de 0 Sprints com a janela alterada.

Efeito no projeto hoje: vale a alternativa A (manter só a projeção, com a história no staging `stg_card`, append-only). A `dim_sprint` continua projeção refeita por card; nenhuma migração, nenhuma linha de código, nenhum teste, nenhuma mudança em `grants.ts` nem em `data-model.md`. O que segue abaixo (D1 a D5, impacto, testes) é o desenho guardado, sem efeito até a reabertura.

## Contexto

Código lido na `develop` `d6b64938` (worktree `bl1-dim-sprint`):

- `server/src/modulos/businessmap/projetor.ts:313-317`: `projetarSprints` faz `DELETE FROM dim_sprint WHERE sprint_id = ANY($1)` para todo card do lote e reinsere só os que ainda são Sprint (`normalizador.ts:373`, `type_id = 12` e `eh_item = false`). As colunas `inicio_em` (`first_start_time`), `fim_em` (`first_end_time`), `descartada` e `quadro_id` ficam com o valor da última projeção.
- `server/migrations/0042_bm_sprint.ts:9-10`: a `dim_sprint` é declarada projeção, "a história fica no staging append-only".
- `fato_sprint_filho` já é append-only (`0042_bm_sprint.ts:11-13,32`); o problema é só a `dim_sprint`.

O que se perde **na base analítica** (o staging `stg_card` guarda o payload de cada versão, então nada se perde no banco como um todo):
1. O valor anterior de `inicio_em`, `fim_em`, `descartada` e `quadro_id` some da camada analítica a cada reprojeção.
2. O card que deixa de ser Sprint **some** da `dim_sprint` (sem reinserção), e os vínculos dele em `fato_sprint_filho` ficam invisíveis pelo `JOIN` de `repositorio.ts:77`.
3. Reconstruir "como a `dim_sprint` estava em `t`" a partir do staging exige rodar o normalizador de hoje sobre o payload antigo com a `ref_tipo_card` de hoje (`eh_item`), o que não reproduz necessariamente o que a projeção disse em `t`.

A regra inviolável do `CLAUDE.md` ("carga incremental: nunca sobrescrever histórico") é cumprida hoje só pelo staging. O padrão do projeto para atributos que mudam é a tabela `*_versao` (`dim_card_versao`, `0005_bm_historico.ts:14-29`, gravada em `projetor.ts:263-288` só quando algum atributo mudou).

## Decisão

Desenho guardado (não implementar enquanto vale a decisão A do dono; ver "Decisão do dono").

**Numeração da migração.** A migração prevista é `server/migrations/NNNN_bm_sprint_versao.ts` (e `deploy/sql/NNNN_bm_sprint_versao.sql`), com `NNNN` = o próximo número livre na `develop` no dia em que o `node-backend` a escrever. Esta ADR não fixa número: a 0043 já é usada por `server/migrations/0043_bm_nomes_times.ts` (pedido 098, B1, `origin/feature/098-b1-nomes-times`), e outra branch pode tomar o seguinte antes. Abaixo, "a migração" designa esse arquivo.

**D1. Criar `businessmap.dim_sprint_versao`, append-only, na migração `NNNN_bm_sprint_versao.ts`.** A `dim_sprint` continua como está (projeção refeita por card); a tabela nova guarda cada estado distinto.

Esqueleto do DDL (o `node-backend` escreve com os auxiliares de `ddl.ts`, como na 0042):

```ts
tabela(S, B, 'dim_sprint_versao', `${IDENT('sprint_versao_sk')} PRIMARY KEY,
  ${ID('sprint_id')}, ${DT('vigente_de')}, stg_card_sk bigint NOT NULL,
  eh_sprint boolean NOT NULL,            -- false: versão de saída (o card deixou de ser Sprint)
  ${ID('quadro_id', true)}, ${DT('inicio_em', true)}, ${DT('fim_em', true)},
  descartada boolean NOT NULL,
  ${DT('coletado_em')}, coleta_id bigint NOT NULL,
  CONSTRAINT uq_dim_sprint_versao UNIQUE (sprint_id, vigente_de),
  CONSTRAINT fk_dim_sprint_versao_stg FOREIGN KEY (stg_card_sk) REFERENCES ${s}.stg_card (stg_sk),
  ${COLETA_FK(s, 'dim_sprint_versao')}`),
indice(s, 'ix_dim_sprint_versao_coleta', 'dim_sprint_versao', 'coleta_id'),
...appendOnly(S, s, 'dim_sprint_versao'),
// down: drop(`${s}.dim_sprint_versao`)
```

Só ids, instantes e booleanos: nenhuma coluna de pessoa, nenhum título, nenhum texto livre.

Anotado do review E2.277 (A3, recomendado, a aplicar quando a migração for escrita): a FK `stg_card_sk` não tem índice no esqueleto, contra "Toda FK indexada" (`docs/engineering/praticas.md:78`); acrescentar `indice(s, 'ix_dim_sprint_versao_stg', 'dim_sprint_versao', 'stg_card_sk')`.

**D2. Regra de gravação (no `projetarSprints`, mesma transação da projeção).**
- Vigente = a versão de maior `vigente_de` por `sprint_id` (sem `vigente_ate`, como `dim_card_versao`; nada de UPDATE).
- Grava versão nova só quando `(eh_sprint, quadro_id, inicio_em, fim_em, descartada)` difere da vigente, ou quando não há vigente e o card é Sprint. `ON CONFLICT ON CONSTRAINT uq_dim_sprint_versao DO NOTHING`.
- `vigente_de` = `coletado_em` da versão do staging, nunca menor ou igual à vigente (`max(coletado_em, vigente_de_anterior + 1 ms)`), a mesma regra de `projetor.ts:282-284`.
- Card do lote que tem vigente com `eh_sprint = true` e não é mais Sprint: grava a versão de saída (`eh_sprint = false`, datas e quadro nulos, `descartada` da vigente). Card que nunca foi Sprint não grava nada.
- A reconstrução (`reconstruir: true`) **não** limpa a tabela: `TABELAS_LIMPAS_NA_RECONSTRUCAO` continua só `['dim_card']` (`projetor.ts:31`); a idempotência vem da comparação com a vigente.
- `ResultadoProjecao.sprints` ganha `versoes: number` (só contagem).

**D3. Carga inicial a partir do staging.** Um passo único e idempotente (função do projetor chamada por comando, não SQL na migração, porque precisa do normalizador) percorre, em ordem de `coletado_em`, todas as versões de `stg_card` dos cards que alguma vez tiveram `type_id = 12`, aplica o normalizador e a regra D2. Rodado duas vezes, a segunda não grava nada. O caminho exato do `type_id` no payload é conferido no normalizador antes (a consulta da análise 109, §3, marca isso como a conferir).
- Colunas de carga dessas versões: `coletado_em` = o `coletado_em` da versão de `stg_card` de origem (a mesma que dá o `vigente_de`); `coleta_id` = **uma coleta própria da carga inicial**, registrada no início do comando, na mesma tabela de coletas a que a `COLETA_FK` aponta, e não a coleta original da versão do staging. Assim toda versão gravada pela carga inicial se distingue das gravadas pela projeção corrente por `coleta_id`.
- Limite (item 3 do Contexto): essas versões são reconstruídas com o normalizador e a `ref_tipo_card` **do dia da carga**, não com os de quando o staging foi coletado; dizem o que a projeção de hoje diria sobre aquele payload, não necessariamente o que a projeção disse na época. O `coleta_id` próprio é o que permite separá-las numa leitura futura.

**D4. A leitura não muda.** `lerSprints` e `lerSprintFilhos` (`server/src/modulos/metricas/repositorio.ts:73-78`) continuam lendo a `dim_sprint`. O T8 e o T15 recalculam pela janela atual, como hoje e como todas as outras métricas. Nenhum número muda, então não há registro de critério nem marca T2.6 nesta ADR.

**D5. Se o dono responder B à pergunta K-408 (passado congelado)**, fica preparado, sem decidir aqui: `lerSprints` passa a ler, por período, a versão vigente na data de referência a partir de `dim_sprint_versao`; o T8 e o T15 ganham registro de critério e marca T2.6; a API passa a ter SELECT em `dim_sprint_versao` (exceção explícita em `paraApi`, `grants.ts:113`, como a do `fato_sprint_filho`), o que é gatilho de segurança (banco/GRANT) e volta ao `security-engineer`. Isso é outra entrega, com plano próprio. O dono respondeu A em 2026-11-19 (P-110-38): por decisão dele, com A a migração não é escrita e D1 a D4 ficam guardados junto com D5.

### Impacto em quem lê ou escreve `dim_sprint` (se a ADR reabrir)

| Ponto | Hoje | Com a migração `NNNN_bm_sprint_versao` |
|---|---|---|
| `projetor.ts:313-322` (`projetarSprints`) | DELETE + INSERT em `dim_sprint`; INSERT em `fato_sprint_filho` | igual, mais a comparação com a vigente e o INSERT em `dim_sprint_versao` |
| `repositorio.ts:73-78` (`lerSprints`, `lerSprintFilhos`) | lê `dim_sprint` | sem mudança (D4) |
| `servico.ts:179,345` (T8, T15) | `extensaoSprints` sobre `dim_sprint` | sem mudança |
| `mapa.ts:121`, `packages/metricas/src/businessmap/extensao.ts` | converte as linhas para a biblioteca | sem mudança |
| `grants.ts:57-58,95,112-113` | `dim_sprint` em `PROJECAO` | `dim_sprint_versao` cai em `IMUTAVEL` (`_versao$`): `dspd_coletor` com SELECT e INSERT; `dspd_api` sem acesso ("nunca `*_versao`", `grants.ts:112`). Nenhuma linha de `grants.ts` muda |
| `server/tests/pg/esquema.snapshot.json`, `migracoes.estatico.test.ts` | lista as migrações já na `develop` | ganham a tabela e a migração `NNNN` |
| `deploy/sql/NNNN_*.sql`, `deploy/sql/consolidado.sql`, `deploy/sql/9000_grants.sql` | até a última migração da `develop` | regenerados pelo mesmo caminho que gerou os da 0042 (o `node-backend` confere qual; o `devops-engineer` revisa) |
| `docs/architecture/data-model.md` (linha da `dim_sprint`) | projeção | ganha a `dim_sprint_versao` quando a migração `NNNN` for mesclada |
| Metabase, web, contratos | não leem `dim_sprint` | sem mudança |

### Testes que provam (se a ADR reabrir; o `qa-engineer` prepara em paralelo; "vermelho antes do verde" pelos mutantes indicados)

| Id | Onde | O que prova | Mutante que precisa derrubar |
|---|---|---|---|
| V1 | `server/tests/projetor-sprint.pg.test.ts` | primeira projeção: uma versão por Sprint; reprojeção idêntica não grava nada | tirar a comparação com a vigente |
| V2 | idem | `fim_em` muda no staging: versão nova; a versão antiga continua com o valor antigo; `dim_sprint` com o novo | trocar o INSERT por DELETE + INSERT na tabela de versões |
| V3 | idem | card deixa de ser Sprint: versão de saída `eh_sprint = false`; `dim_sprint` sem a linha; versões antigas intactas | não gravar a versão de saída |
| V4 | idem | `descartada` vira `true` e depois volta: duas versões novas | comparar sem `descartada` |
| V5 | idem | UPDATE, DELETE e TRUNCATE em `dim_sprint_versao` falham, inclusive pelo `dspd_coletor` | tirar `appendOnly` da migração |
| V6 | idem | `dspd_api` não lê `dim_sprint_versao` | incluir a tabela em `paraApi` |
| V7 | idem | nenhuma coluna de pessoa ou título (`x::text LIKE '%TITULO-DA-SPRINT%'` = 0, como `projetor-sprint.pg.test.ts:61`) | — |
| V8 | idem | `reconstruir: true` não apaga versões; a carga inicial (D3) rodada duas vezes grava só na primeira e produz a mesma sequência que as projeções sucessivas; as versões da carga inicial têm o `coleta_id` próprio dela | limpar a tabela na reconstrução; gravar a carga inicial com o `coleta_id` da versão do staging |
| V9 | idem | `vigente_de` estritamente crescente por Sprint, mesmo com `coletado_em` igual | tirar o `+1 ms` |
| V10 | `server/tests/projetor-businessmap.test.ts:198-215` | a lista de DELETE continua a mesma (nenhum DELETE em `dim_sprint_versao`) | — |
| V11 | `server/tests/painel-real-f6.test.ts`, paridade do servidor | T8 e T15 com os mesmos números antes e depois (D4) | — |

## Alternativas

- **A. Manter só a projeção, com a história no staging** (recomendação da análise 109). Custo zero e coerente com `dim_card`. Contra: a camada analítica não guarda o estado anterior; o card que deixa de ser Sprint some; reproduzir o que a projeção disse em `t` depende do código e da referência de hoje. **Vigente por decisão do dono (P-110-38, 2026-11-19, opção A).**
- **B. SCD2 na própria `dim_sprint`** (`vigente_de`/`vigente_ate`, chave `sprint_id + vigente_de`). Recusada: fechar a vigência é UPDATE, o que impede o gatilho de imutabilidade e foi o que a ADR 0016 apontou como obstáculo à correção; muda a chave da tabela que a API lê; todo leitor (`lerSprints`, o `JOIN` de `lerSprintFilhos`, o recorte de `PROJECAO` em `grants.ts`) precisaria do filtro de vigente, e esquecer o filtro duplica Sprint no T8.
- **C. Tabela de versões append-only ao lado da projeção** (D1). Proposta por esta ADR e **adiada** pela decisão do dono: mesmo padrão do `dim_card_versao`, leitores sem mudança, imutável por gatilho, grant herdado pelo nome. É o desenho a retomar se a decisão reabrir.
- **D. Fotografia do resultado publicado do T8/T15.** Recusada: guarda número, não dado; cria uma segunda fonte de verdade fora da biblioteca T2.5.

## Consequências

Com o adiamento (vale hoje):
- **Fica:** a `dim_sprint` como projeção; a história da Sprint só no staging `stg_card` (append-only), como a das datas de execução do `dim_card`; T8 e T15 recalculam períodos passados, como as outras métricas. O card que deixa de ser Sprint continua sem rastro na camada analítica (só no staging).
- **Custo:** nenhum (sem migração, sem código, sem gatilho de segurança acionado).

Se a ADR reabrir (desenho guardado):
- **Melhora:** o estado anterior da Sprint fica na base analítica, imutável; a Sprint que deixa de ser Sprint deixa rastro; a resposta B do dono vira só uma mudança de leitura.
- **Piora:** uma tabela e uma comparação a mais por lote de projeção (custo pequeno: só cards Sprint; um SELECT `DISTINCT ON` por lote, como o de `projetor.ts:264-266`); a carga inicial (D3) percorre o staging dos cards Sprint uma vez.
- **A manter:** a `dim_sprint` continua projeção; nenhuma métrica lê `*_versao` enquanto o dono não responder B; nenhuma coluna de pessoa em tabela de versões.
- **Segurança (`R-SEGURANCA`):** gatilho **banco** (migração nova). Sem pessoa, sem credencial, sem GRANT novo para a API. O plano da migração passa pelo `security-engineer` antes do merge (confere V5 a V7). `gatilhos_seguranca: [banco]`.

## Por que o existente não basta

O que já existe para a mesma necessidade: o staging `stg_card`, versionado e append-only, com `first_start_time`, `first_end_time`, `type_id` e `linked_cards` (análise 109, §2).

Por que não basta, pela leitura do código: o estado da projeção em `t` não é guardado; a reconstrução depende do normalizador e da `ref_tipo_card` de hoje; o card que deixou de ser Sprint some da camada analítica (`projetor.ts:314`, sem reinserção).

**Evidência de execução: ainda não produzida** (esta etapa não tem shell). Com a decisão A do dono, o existente basta para a regra de leitura vigente (recalcular), e o oráculo deixa de ser condição de nada agora. **Condição para escrever a migração, se a ADR reabrir:** o `node-backend` ou o `devops-engineer` roda, só leitura, o oráculo da análise 109 (§3), estendido a três contagens, e registra a saída na tabela de Leituras:
1. Sprints cujo `first_start_time` ou `first_end_time` mudou entre duas versões do staging;
2. Sprints cujo descarte (arquivado ou excluído) mudou entre versões;
3. cards que tiveram `type_id = 12` numa versão e outro `type_id` numa versão posterior.

## Critério de reversão

Do adiamento (fato que reabre esta ADR): o dono pede que T8 ou T15 de período passado fiquem congelados (resposta B à P-1 da análise 109), o que se registra numa nova linha DECISÃO DO DONO; então a ADR volta a "proposta" ativa, roda o oráculo e segue D1 a D5.
Antes da implementação (se reaberta): as três contagens do oráculo dão 0 e o dono aceita o passado recalculando; nesse caso a migração não é escrita e a ADR passa a "substituída" com o registro.
Depois da implementação: a consulta de paridade (versão vigente de `dim_sprint_versao` com `eh_sprint = true` contra a linha da `dim_sprint`, mesmo `sprint_id`) mostra divergência em qualquer Sprint numa leitura do QA; a gravação volta ao desenho e a tabela fica (nunca se apaga histórico).

## Leituras

| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-11-19 | Resposta do dono à pergunta K-408: "A" (P-110-38, 08:57). Oráculo do staging não rodado (deixou de ser condição com o adiamento) | ajustar: proposta adiada, vale a alternativa A, migração não escrita |
| 2026-12-19 | Alguma nova decisão do dono sobre o passado do T8/T15 no pedido em curso (sim ou não) | pendente |
