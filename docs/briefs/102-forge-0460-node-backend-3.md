Agente destino: forge:node-backend
Pedido: 102-forge-0460
Tipo: volta
Branch: fix/k236-k243-testes-tecnicos   Base: develop   Base-sha: 7cb86b2690418692de0ad605a4c7b17072e29161
Etapa: codigo   Cobre: E1.28
Volta-de: docs/briefs/102-forge-0460-node-backend-2.md sha256 2368944feb59f19f1733f77399ed42d6ac59468c464014e5f585702e55d517cf

## Objetivo
Lote técnico de testes: K-236 (um teste geral garante que nenhuma tabela de projeção com GRANT ao dspd_api deixa coluna de pessoa ou coluna não liberada visível) e K-243 (constante repetida e dublê incompleto no controle da coleta).

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review do lote, arquivo 102-k236-k243-testes-tecnicos.md da pasta de reviews da worktree (commit b553651)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1.28).
- (review b553651 A1) requisito "toda tabela com GRANT ao dspd_api" não cumprido: varre só bm e ac, e o dspd_api tem SELECT no dspd_core (ref_, pesq_, vw_pesq_). Sugestão: incluir `${prefixo}dspd_core` no array e no comentário da linha 7. [server/tests/grants-api-colunas.pg.test.ts:32]
- (E1.28) Worktree /home/rodrigoisensee/MetricasDSPD-052h (branch fix/k236-k243-testes-tecnicos, head b553651b). Acrescente o schema dspd_core à varredura de server/tests/grants-api-colunas.pg.test.ts (array e comentário). NÃO suba banco local nem docker (regra do dono de 12/11: a prova de banco é o job banco do CI); rode só lint-alterados, typecheck-alterados e os testes sem banco tocados, e cite o job banco do CI do head novo quando concluir. Push sem -u nem force, git fora do sandbox, PATH do nvm literal. Nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review b553651 A2) nomes de coluna e tabela interpolados sem aspas no `SELECT ... LIMIT 0`; uma coluna com nome reservado ou maiúscula daria erro diferente de 42501 e um falso vermelho. Sugestão: citar com aspas duplas (`"${c.coluna}"`, `"${c.schema}"."${c.tabela}"`). [server/tests/grants-api-colunas.pg.test.ts:73] · entra: aspas nos identificadores do SELECT

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.17 …" · outra
- "E1.18 …" · outra
- "E1.19 …" · outra
- "E1.20 …" · outra
- "E1.21 …" · outra
- "E1.22 …" · outra
- "E1.23 …" · outra
- "E1.24 …" · outra
- "E1.25 …" · outra
- "E1.26 …" · outra
- "E1.27 …" · outra
- "E1.29 …" · outra
- "E1.30 …" · outra
- "E1.31 …" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k236-k243-testes-tecnicos` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/k236-k243-testes-tecnicos --base develop --base-sha 7cb86b2690418692de0ad605a4c7b17072e29161 --etapa codigo` · espera: rc=0
- PQ-3 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/k236-k243-testes-tecnicos --base develop --base-sha 7cb86b2690418692de0ad605a4c7b17072e29161 --etapa codigo --desde d4feb4495cbbd69461ac6bef9e9595787142c054` · espera: rc=0
- PQ-4 (cmd, do autor): `bin/forge-mutante --cobertura --base 7cb86b2690418692de0ad605a4c7b17072e29161` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
