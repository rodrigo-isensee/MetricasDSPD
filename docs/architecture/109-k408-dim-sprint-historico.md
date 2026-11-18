# K-408: o histórico das datas da Sprint (`dim_sprint`) está protegido?

Pedido 109, etapa E1.1 (`software-architect`). Análise, sem código. Código lido na worktree `/home/rodrigoisensee/MetricasDSPD-065`, branch `feat/105-t8-sprint-real` (aprovada, ainda fora da `develop`). Os caminhos abaixo são dessa worktree, salvo indicação.

Afrouxa regra: não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda.

## Resumo

- A base **não perde** a história da Sprint: o staging `stg_card` é versionado e append-only e guarda `first_start_time`, `first_end_time`, `type_id` e `linked_cards` de cada versão. Qualquer estado passado da `dim_sprint` pode ser reconstruído.
- O **número publicado** do T8 (e do T15, que usa a mesma janela) **pode mudar** depois de publicado se a janela, o descarte ou o tipo do card Sprint mudarem na fonte. Isso não é exclusivo do T8: todas as métricas são recalculadas a partir da projeção atual, e as datas de execução do `dim_card` também não são versionadas.
- Recomendação: **manter como está, com este registro**, e medir com uma consulta no staging se a janela de uma Sprint muda na prática (oráculo abaixo). Uma `dim_sprint_versao` só vale a pena se o dono decidir que o passado fica congelado (pergunta P-1). Sem essa decisão, a tabela não muda nenhum número.

## 1. Se a Sprint muda no BusinessMap, o que acontece com o T8 e o T15 de períodos passados?

Como o dado chega ao cálculo:
- A janela é o `first_start_time` e o `first_end_time` do próprio card Sprint, e não uma data planejada editável (prazo ou campo customizado): `server/src/modulos/businessmap/normalizador.ts:381-385` e `packages/metricas/src/businessmap/t8.ts:20-23`. Mudar o prazo ou um campo de data da Sprint no BusinessMap **não** afeta o T8.
- A `dim_sprint` é apagada e reinserida por card a cada projeção: `server/src/modulos/businessmap/projetor.ts:313-317` (DELETE na 314). Um card que deixou de ser Sprint sai da tabela (comentário em `projetor.ts:310`), porque `sprint` só existe quando `type_id = 12` e `eh_item = false` (`normalizador.ts:373`).
- A API lê só a Sprint não descartada (`server/src/modulos/metricas/repositorio.ts:74`) e só os filhos de Sprint não descartada (`repositorio.ts:76-78`).
- Não existe fotografia do resultado publicado: o serviço recarrega a base e descarta o cache quando a marca d'água muda (`server/src/modulos/metricas/servico.ts:195`).

Consequência, caso a caso (o número **muda** depois de publicado em todos):

| Mudança na fonte | Efeito na base | Efeito no T8 de um período passado |
|---|---|---|
| `first_start_time` ou `first_end_time` da Sprint muda (se a fonte permitir; ver P-2) | `dim_sprint.inicio_em`/`fim_em` passam a ter o valor novo (`projetor.ts:314-317`) | A Sprint pode sair ou entrar no período, pois o recorte é pelo `first_end` (`t8.ts:50-51`); filho planejado ou não planejado e entregue ou não são reclassificados (`t8.ts:81-88`); a Sprint pode ir para "fora da conta" (`t8.ts:52-65`) |
| Sprint descartada ou excluída | a linha fica com `descartada = true` (`normalizador.ts:384`) | A Sprint e os filhos somem do T8 (`repositorio.ts:74,77-78`); pode cruzar o mínimo de 20 e despublicar o agregado (`t8.ts:105`) |
| Card deixa de ser do tipo Sprint | a linha sai da `dim_sprint` (`projetor.ts:314`, sem reinserção) | igual ao descarte; o vínculo continua em `fato_sprint_filho`, mas o JOIN o ignora (`repositorio.ts:77`) |
| Vínculo filho-Sprint desfeito | nada: `fato_sprint_filho` é append-only (`server/migrations/0042_bm_sprint.ts:11-13,32`; `projetor.ts:320-321`) | nenhum: o filho continua contando para a Sprint |
| Entrega ou criação do filho muda | `dim_card` refeita (`projetor.ts:290-295`) | reclassifica o filho (`t8.ts:84,87`), como em qualquer métrica de fluxo |

T15: o pedido 105 registra que o T15 "usa a mesma janela" do T8 (`/home/rodrigoisensee/Metricas/MetricasDSPD/docs/pedidos/105-melhorias-15-11.md:707`). O código do T15 não está nesta worktree e não foi lido. O efeito acima vale para ele por essa linha do pedido, sem conferência no código.

## 2. O staging basta, ou falta uma dimensão com vigência?

O staging guarda tudo o que é preciso para reconstruir:
- `stg_card` é versionado (`server/migrations/0004_bm_staging.ts:13-15`), só aceita INSERT, encadeia as versões por `anterior_sk` e tem gatilhos que barram UPDATE, DELETE e TRUNCATE (`server/src/plataforma/db/ddl.ts:49-52,58-81`).
- A allow-list da fronteira deixa passar `first_start_time` e `first_end_time` (`server/src/modulos/businessmap/allow-list.ts:21`), além de `type_id` e `linked_cards` reduzido a `card_id` e `link_type` (`0042_bm_sprint.ts:14`).
- O estado da `dim_sprint` em um instante `t` = a versão de `stg_card` do card com o maior `coletado_em <= t`, passada pelo mesmo normalizador. Limite: a granularidade é a da coleta (uma mudança desfeita entre duas coletas não aparece), o que é aceitável para instantes de execução.

Isso basta para a regra "nunca sobrescrever histórico"? **Sim, na leitura que o projeto já aplica:**
- O briefing liga a regra a não perder as demandas canceladas, arquivadas e excluídas (`docs/briefing-execucao-metricas.md:59` e `:202`, no repositório principal). A Sprint descartada continua na `dim_sprint` com `descartada = true`, e tudo continua no staging.
- O mesmo padrão já vale para o `dim_card`: projeção refeita por card, com a história no staging (`projetor.ts:290-291`). O `dim_card_versao` versiona atributos de classificação, mas **não** as datas de execução: não há `iniciado_em` nem `concluido_em` em `server/migrations/0005_bm_historico.ts:15-29`. Nenhuma métrica lê `dim_card_versao` (zero ocorrências em `server/src/modulos/metricas/`).
- A ADR 0016 conta as projeções reconstruíveis entre o que "não muda" (`docs/architecture/adr/0016-historico-de-dimensoes-scd-tipo-2.md:5`). A vigência (SCD2) foi adotada para **referências** que reclassificam o passado (`ref_tipo_card` e outras, `0018_bm_referencia_workflow_tipo_times.ts:39`), e não para fatos de execução.

Uma `dim_sprint_versao` (com `vigente_de`/`vigente_ate`) **só muda um número publicado** se o cálculo passar a ler a janela "como estava em" uma data. Ler "como estava" é regra de negócio (P-1). Sem ela, a tabela nova repetiria o staging e não mudaria nenhum número.

## 3. Recomendação

**Manter como está, com este registro** (o achado A1 da segurança em `docs/security/105-t8-sprint-real.md:34`, na worktree, fica confirmado pela arquitetura). Motivos: a história não se perde (staging), o T8 se comporta como todas as outras métricas (recalcula pela projeção atual), e a janela vem de instantes registrados pela fonte, não de datas digitadas.

Oráculo para confirmar o pressuposto (o `node-backend` ou o `devops-engineer` roda, só leitura, papel com SELECT no staging):

```sql
-- Sprints cujo first_start_time ou first_end_time mudou entre duas versões do staging
SELECT count(DISTINCT v.id_origem)
FROM businessmap.stg_card v
JOIN businessmap.stg_card a ON a.stg_sk = v.anterior_sk
WHERE v.payload->>'type_id' = '12'
  AND (v.payload->>'first_start_time' IS DISTINCT FROM a.payload->>'first_start_time'
    OR v.payload->>'first_end_time'   IS DISTINCT FROM a.payload->>'first_end_time');
```

(O caminho exato no `payload` deve ser conferido no normalizador antes de rodar; o esquema real vem de `Esquemas`.)

**Critério de reversão** (fato observável): o oráculo devolve mais de 0 Sprints com a janela alterada **e** o dono responde B em P-1; ou o dono responde B em P-1 mesmo com 0.

Esboço, se for revertido (não implementar agora):
- `businessmap.dim_sprint_versao`: `sprint_versao_sk` identity PK, `sprint_id`, `vigente_de` timestamptz, `stg_card_sk` (FK `stg_card`), `inicio_em`, `fim_em`, `descartada`, `eh_sprint`, `coletado_em`, `coleta_id`; `UNIQUE (sprint_id, vigente_de)`; append-only (`appendOnly`). Só ids e instantes, sem pessoa e sem título. Mesmo padrão do `dim_card_versao` (`projetor.ts:281-288`: grava versão nova só quando muda).
- Carga inicial reconstruída do staging (todas as versões dos cards `type_id = 12`).
- `lerSprints` passa a ler a versão vigente na data de referência, e não a atual. O T15 segue a mesma leitura.
- Mudança de critério do T8 e do T15 registrada e marcada nos gráficos (T2.6).
- Custo: 1 migração, cerca de 20 linhas no projetor, ajuste em `repositorio.ts` e no T15, testes pg (versão nova só quando muda; reconstrução do staging; leitura "como estava"), review, QA e UX (marca T2.6). Esforço relativo: M. GRANT: `dspd_coletor` com INSERT e SELECT, `dspd_api` com SELECT (sem coluna de pessoa).

## 4. Perguntas ao dono (regra de negócio; não decidido aqui)

**P-1. Quando a janela de uma Sprint muda (ou a Sprint é descartada) depois de o T8 ou o T15 de um período já ter sido publicado, qual valor vale para o passado?**
- A) O valor atual: o número do período passado é recalculado, como em todas as outras métricas hoje. **Recomendado**: é consistente com o lead time e a vazão, que também usam datas de execução atuais do `dim_card`, e não exige mecanismo novo.
- B) O valor como estava na publicação (passado congelado): exige a `dim_sprint_versao` acima, leitura "como estava" só no T8 e no T15 (as outras métricas continuam recalculando) e marca T2.6.

**P-2 (só se a resposta for B, ou para fechar o pressuposto).** Na prática do DSPD, o `first_start_time` ou o `first_end_time` de um card Sprint chegam a mudar (por exemplo, a Sprint volta da conclusão para a execução e é concluída de novo)? A recomendação é não responder de memória: rodar o oráculo da seção 3, que responde com o dado.

## Leituras

| Fonte | Trecho |
|---|---|
| `server/src/modulos/businessmap/projetor.ts` | 280-321 |
| `server/src/modulos/businessmap/normalizador.ts` | 168-177, 365-389 |
| `server/migrations/0042_bm_sprint.ts` | inteiro |
| `server/migrations/0004_bm_staging.ts` | inteiro |
| `server/migrations/0005_bm_historico.ts` | 1-32 |
| `server/src/plataforma/db/ddl.ts` | 49-87 |
| `server/src/modulos/metricas/repositorio.ts` | 64-79 |
| `packages/metricas/src/businessmap/t8.ts` | inteiro |
| `docs/security/105-t8-sprint-real.md` (worktree) | linhas 19, 29 e 34 (busca) |
| `docs/architecture/adr/0016-historico-de-dimensoes-scd-tipo-2.md` (principal) | linhas 5, 23, 27 e 95 (busca) |
| `docs/briefing-execucao-metricas.md` (principal) | 55-60 e linha 202 (busca) |
| `docs/pedidos/105-melhorias-15-11.md` (principal) | linha 707 (busca) |
