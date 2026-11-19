# 110 · E2.387 · Filtro de times só de fluxos ativos (levantamento)

Ordem do dono (2026-11-19 19:47, pedido 110 l.503): no filtro de times (Equipe) do fluxo BusinessMap só aparecem times de workflows ativos. Levantamento só por leitura; nenhuma decisão aqui. Qual leitura de "ativo" vale é pergunta ao dono (regra de negócio não se infere).

Código lido na worktree `MetricasDSPD-wt/visao-geral-real` (tem o `lerTimesOpcoes` descrito no brief; o Jarvis confere contra `origin/develop`).

## Hoje
- `server/src/modulos/referencia/repositorio.ts:32-43` (`lerTimesOpcoes`): `ref_time` vigente com `ativo = true`, `LEFT JOIN ref_time_workflow` (vigente, `situacao = 'time'`) e `ref_workflow` (vigente) só para o rótulo. Nada olha o estado do workflow.
- `ref_time.ativo` nasce `true` para os 50 times da carga (`migrations/0019_bm_carga_inicial_times.ts:55`) e só muda por nova vigência manual (tela do 057). Não acompanha o BusinessMap.

## (A) Workflow habilitado no BusinessMap
- **API:** o projeto não guarda a OpenAPI do BusinessMap (só `docs/api/openapi.json`, que é a nossa; `docs/integracao/businessmap-api-configuracao.md:45` cita `GET /boards/{board_id}/workflows` sem campos). Pela documentação pública da API v2, o item de workflow traz `is_enabled` (0/1) ao lado de `type`, `position` e `name`. Não há "arquivado" por workflow (arquivado é de card e de quadro). **[INF, a confirmar]** com uma leitura de `/boards/{id}/workflows` antes de codar.
- **Coleta:** o coletor já chama esse endpoint (`modulos/businessmap/referencia.ts:69`), mas `linhasWorkflow` (`:80-93`) só grava `workflow_id`, `name`, `type`; `ref_workflow` (`migrations/0018...ts:35-38`) não tem coluna de estado. O diagnóstico também descarta o campo (`diagnostico.ts:18-21`, `CAMPOS_PERMITIDOS` sem `is_enabled`; plano 052 l.132 registra só `type`). Não está em tabela nenhuma.
- **Menor mudança:** (1) migração `ALTER TABLE bm.ref_workflow ADD COLUMN habilitado boolean NULL` (nulo = não lido ainda; o gatilho de vigência aceita); (2) `linhasWorkflow` lê `is_enabled` e `ESP` de `ref_workflow` (`referencia.ts:163`) ganha `habilitado` em `valores`, fora de `sem` e `auto` (não muda cálculo, sem marca T2.6); (3) `lerTimesOpcoes` filtra `AND w.habilitado IS DISTINCT FROM false` (vira `JOIN` efetivo no workflow do time); (4) `diagnostico.ts` aceita `is_enabled`.
- **Esforço:** pequeno (1 migração, 3 pontos de código, testes de referência e do filtro). **Risco:** baixo; campo sem dado pessoal; risco real é o nome ou a semântica do campo diferirem do documentado (por isso a confirmação). Time com mais de um workflow não existe hoje (H-21), mas o `DISTINCT ON` precisaria de regra se existir.
- **Front:** nenhum; a lista já vem pronta de `/referencia` (opções de equipe).
- **Histórico:** workflow desabilitado fecha a vigência e abre outra com `habilitado = false`; nada se apaga. Cards e métricas do time seguem na base e nos cálculos de períodos passados; só a opção some do filtro. Um link antigo com esse time na URL precisa de comportamento definido (sugestão: ignorar o filtro inválido, como hoje para nome desconhecido).

## (B) Fluxo com movimento recente (evento nas últimas 12 semanas)
- **Dados existentes:** `bm.fato_transicao` (`card_id`, `ocorrido_em`, índice `ix_fato_transicao_ocorrido`, `migrations/0005_bm_historico.ts:35-60`), `bm.evt_card` (criado, arquivado...) e `bm.dim_card.equipe` (= `ref_time.nome`, `normalizador.ts:342`). Consulta: times de `lerTimesOpcoes` com `EXISTS` de transição ou `evt_card` com `ocorrido_em >= now() - interval '12 weeks'` em card cuja `equipe` é o nome do time.
- **Esforço:** pequeno (só a consulta e testes; sem migração nem coleta). **Risco:** médio; `dim_card.equipe` é o time atual do card, não o da data do evento; time novo ou parado (férias, fim de projeto) some e volta sozinho; 12 semanas é parâmetro de negócio a confirmar; custo da consulta com o índice é baixo, medir no orçamento da ADR 0003.
- **Front:** nenhum.
- **Histórico:** nada se grava nem apaga; o filtro é derivado na leitura.

## Para o dono
Escolher: (A) workflow habilitado no BusinessMap, (B) movimento nas últimas 12 semanas, ou A e B juntos. Recomendação: A (fato da fonte, estável, auditável pela vigência), depois de confirmar `is_enabled` numa leitura real.
