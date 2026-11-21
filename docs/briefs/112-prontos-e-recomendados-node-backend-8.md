Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k478-grants   Base: develop   Base-sha: 39ac8ed7eb07efd0648400b3ca8fc3cd8641a228
Etapa: codigo   Cobre: E2.21

## Objetivo
K-478: a leitura parcial por coluna não pode deixar passar coluna de pessoa, e o teste não pode tirar o esperado do próprio mapa.

## Entregar
- "E2.21 (node-backend): K-478, filtro de colunas de pessoa no mapa novo e lista fixa no teste K-236." (E2.21)
- (E2.21, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k478-grants (repositório do back, branch fix/112-k478-grants, a partir da develop com o K-471), faça os dois recomendados do review E2.19 do K-471: (A1) em server/src/plataforma/db/grants.ts, as colunas de COLUNAS_API_VERSAO passam pelo filtro de colunas de pessoa (COLUNAS_PESSOA) antes de virar GRANT, e uma coluna de pessoa posta por engano no mapa faz a geração falhar com mensagem clara (teste unitário que cai sem o filtro); (A2) em server/tests/grants-api-colunas.pg.test.ts, o caso que exige exatamente as colunas liberadas compara com uma lista fixa no próprio teste (card_id, data_acordada, vigente_de), não com o mapa, para que alargar o mapa reprove. Não mude as colunas liberadas nem o deploy/sql. Rode typecheck, eslint e o vitest do server sem pg com --maxWorkers=2; o pg o assistente roda. O sandbox pode não deixar gravar o índice: sem git add e sem commit; diga a lista de arquivos. Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: server/src/plataforma/db/, server/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.21` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd server && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k478-grants/server/src/plataforma/db/grants.ts` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
