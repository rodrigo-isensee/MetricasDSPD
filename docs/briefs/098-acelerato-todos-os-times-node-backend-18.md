Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-b1-nomes-times   Base: develop   Base-sha: e35334516d94ecf5446936882607e2547a3484c8
Etapa: codigo   Cobre: E1.40

## Objetivo
B1 com a develop nova: conflito e migração renumerada para 0045.

## Entregar
- "E1.40 (node-backend): B1 com a develop nova: conflito em checksums.json e migracoes.ts e a migração dos nomes dos times renumerada para 0045." (E1.40)
- (E1.40, E2) (E1) nada aqui. (E2) Esta etapa entrega o item E4 do escopo (nomes reais dos times, migração do B1); o item E3 fica fora deste brief. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-b1 (HEAD destacado no remoto da feature/098-b1-nomes-times, 9ba4d7d8), o assistente deixou em andamento o merge da origin/develop atual, com conflito em server/migrations/checksums.json e server/tests/migracoes.ts. A develop já tem a 0043_bm_nomes_times? Confira: na develop as migrações vão até 0044_bm_ref_workflow_habilitado (times ativos), e a do B1 era 0043_bm_nomes_times. Se a develop não tem a migração do B1, renumere a do B1 para 0045_bm_nomes_times (arquivo, nome interno, deploy/sql se houver, checksums.json e a lista de server/tests/migracoes.ts), mantendo a 0042 e a 0044 da develop; resolva os conflitos sem perder nenhuma das duas listas e sem marcadores. Regere o checksum só pelo script do projeto (procure no package.json do server). Rode, um de cada vez, os testes de migração do server (o de ordem e o de checksum) e o tsc e o eslint dos tocados; o pg fica para o assistente. Não use git add nem commit. Write e Edit em server/migrations/, server/tests/ e deploy/sql/, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/migrations/ server/tests/ deploy/sql/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.40` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/098-b1-nomes-times` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 098-acelerato-todos-os-times --branch feature/098-b1-nomes-times --base develop --base-sha e35334516d94ecf5446936882607e2547a3484c8 --etapa codigo` · espera: rc=0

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
