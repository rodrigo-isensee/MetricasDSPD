---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-times-fluxos-ativos
commit: b2e11a94cb8e7c74ff930e220dc3e9fb4207854e
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-19
---
# Review de segurança: 110, times de fluxos ativos (E2.392)

Escopo: `git diff origin/develop...HEAD` no head `b2e11a94` (um commit, 11 arquivos), só leitura. Cobre E2.389 pelo lado da segurança.

Gatilhos: R-SEGURANCA (migração de banco com GRANT por papel; allow-list de coleta externa; regra de dado de pessoa do CLAUDE.md).

## Verificado
- **Migração 0043** (`server/migrations/0043_bm_ref_workflow_habilitado.ts:14`): só `ADD COLUMN IF NOT EXISTS habilitado boolean NULL` em `ref_workflow`; `down` simétrico. Nenhuma linha reescrita, nenhum dado. O nome não casa com `SEGMENTO_PESSOA` (`server/src/plataforma/db/lgpd.ts:7`), então a guarda LGPD não precisa de exceção. O gatilho de vigência da tabela compara `to_jsonb(NEW) - 'vigente_ate'` com o OLD (`server/migrations/0018_bm_referencia_workflow_tipo_times.ts:28`): a coluna nova entra na comparação sozinha, e UPDATE dela fora do fechamento continua recusado (append-only mantido).
- **GRANT por papel** (`server/src/plataforma/db/grants.ts:78-132`): `ref_workflow` não tem coluna de pessoa nem de `COLUNAS_FORA_DA_API`, então `dspd_api` recebe `SELECT` de tabela (cobre `habilitado`, lido por `lerTimesAtivos` e `lerTimesOpcoes`); `dspd_ref` mantém `SELECT, INSERT` e `UPDATE (vigente_ate)` só, coerente com a escrita por vigência nova do `bm:ref-sync`; `dspd_api_apontamento` não ganha nada (`ref_workflow` fora de `COLUNAS_API_APONTAMENTO`). Os GRANTs são reaplicados a partir do catálogo depois de migrar (`server/src/plataforma/db/migrar.ts:95`). O teste PG novo lê como `api` (`server/tests/opcoes-equipes-nome-setor.pg.test.ts:104`), o que prova o acesso pelo papel certo no CI.
- **Allow-list do diagnóstico** (`server/src/modulos/businessmap/diagnostico.ts:20`): entra só `is_enabled`, escalar (`reduzir` copia só string, número, booleano ou nulo, `diagnostico.ts:197`). Nenhum campo de pessoa adicionado; o teste novo trava `email` e `username` fora (`server/tests/diagnostico-businessmap.test.ts:124-130`).
- **Coleta da referência** (`server/src/modulos/businessmap/referencia.ts:33,92`): `is_enabled` normalizado para `true`/`false`/`null` por igualdade estrita; nenhuma outra forma (texto livre, objeto) chega ao banco. Caminho lido é o já permitido `GET /boards/{id}/workflows`; o cliente segue só GET (`diagnostico.ts:111`), sem método novo no diff.
- **Consultas** (`server/src/modulos/referencia/repositorio.ts:18-22,45`): SQL estático, nomes de schema vindos de `Esquemas`, sem entrada do usuário interpolada; nenhuma coluna de pessoa selecionada.
- **Credenciais**: nenhuma no diff; a string `KEY` do teste do diagnóstico é fixture pré-existente, não segredo real. `.env` não foi lido.
- **Regras invioláveis**: só BusinessMap, sem mistura com Acelerato; o filtro tira opção do seletor e não apaga nem sobrescreve histórico (teste em `opcoes-equipes-nome-setor.pg.test.ts:116-119`); nenhuma visão por pessoa.

## Detalhe
Sem achado de segurança. Observação de proporcionalidade: `habilitado` nulo conta como habilitado (o filtro falha aberto). Não é controle de acesso, só a lista de opções do seletor de times, então não há caminho de ataque; é decisão de produto já registrada no comentário (`repositorio.ts:33-35`).

## Riscos aceitos e ferramentas
Nenhum risco aceito. Suíte: a completa roda no CI do PR; aqui rodei os dois arquivos de unidade tocados (60 testes): 3 de 4 execuções verdes, uma falha isolada na 1ª execução do teste E2.389 de referência, não reproduzida depois (sem efeito de segurança; registrada ao QA no relatório). O teste PG não rodou aqui (sem banco na estação do revisor); fica para o CI. Ferramentas de varredura de segredo, SAST e dependências ausentes no PATH (lacuna registrada; o diff não muda dependência).
