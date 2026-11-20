Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-k439-sql-por-migracao   Base: develop   Base-sha: abafe76728a42a81edd55e37c53375415c359434
Etapa: codigo   Cobre: E1.44

## Objetivo
K-439: teste estático que exige o SQL de implantação de cada migração.

## Entregar
- "E1.44 (node-backend): K-439, teste estático que exige o SQL de implantação de cada migração." (E1.44)
- (E1.44, E2) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k439-sql-migracao (branch fix/098-k439-sql-por-migracao, que sai do B1 aprovado), escreva o cartão K-439, a melhoria vista da E1.43: a falta de deploy/sql/0045 passou em dois reviews porque só a leitura pegava. Em server/tests/migracoes.estatico.test.ts, acrescente um teste que exija um deploy/sql/<nome>.sql para cada server/migrations/NNNN_*.ts, com o mesmo nome, e que o deploy/sql/consolidado.sql registre a última migração, conforme o que o pnpm run db:sql gera (leia o script que gera). Se alguma migração antiga não tiver SQL por decisão registrada, liste-a como exceção com o motivo. Prove por mutante (renomeie um .sql numa cópia temporária) que o teste cai. Rode de dentro de server/ o vitest de migracoes.estatico.test.ts. Sem commit: o assistente do app faz o commit e o push. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/tests/migracoes.estatico.test.ts

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.44` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023, ADR 0035
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `pnpm --filter @metricas-dspd/server exec vitest run tests/migracoes.estatico.test.ts` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k439-sql-migracao/server/tests/migracoes.estatico.test.ts`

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
