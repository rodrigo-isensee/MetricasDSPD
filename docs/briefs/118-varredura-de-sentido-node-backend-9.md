Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E4.11

## Objetivo
K-621/K-670: snapshot de esquema com a view nova.

## Entregar
- "E4.11 (node-backend): K-621/K-670, snapshot de esquema com as 2 colunas da view nova (catalogo.pg vermelho no lote do assistente)." (E4.11)
- (E4.11) (E3) A suíte pg do assistente no head dfcc29f12 (worktree /home/rodrigoisensee/MetricasDSPD-wt/k670, branch fix/118-k670-limite-o1) ficou com 1 falha: catalogo.pg.test.ts, teste snapshot de esquema: colunas, tipos e nulidade iguais ao versionado, esperado 803 contra 801 (faltam no snapshot versionado as 2 colunas da view nova vw_pessoas_por_time: equipe e pessoas). O pessoas-por-time.pg passou. Logs em /home/rodrigoisensee/pedidos-assistente/k621-catalogo-pg.log. Atualize o snapshot de esquema versionado pelo caminho documentado no próprio teste (a variável ATUALIZAR_SN... que a mensagem de erro cita), com Postgres descartável como no db:sql que você já rodou, e confira que o diff do snapshot tem só as 2 colunas novas. Rode catalogo.pg e pessoas-por-time.pg contra o Postgres descartável, se conseguir. Commit local, sem push.
- (E4.11) Nada além do snapshot. (E1) (E2) (E4) (E5) nada aqui.
- arquivos: server/tests/, server/pg/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k670/package.json · existe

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
