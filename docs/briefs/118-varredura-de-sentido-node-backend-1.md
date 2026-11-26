Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E4.1

## Objetivo
K-670: limite do O1 com pessoas por time ligado no servidor.

## Entregar
- "E4.1 (node-backend): K-670, ligar a leitura de pessoas_por_time no servidor para o limite do O1 (SUS-7)." (E4.1)
- (E4.1) (E3) Leia SUS-7 em docs/architecture/118-varredura-de-sentido.md (neste repositório MetricasDSPD): o limite de 2 por pessoa do time do O1 (decisões do dono 12a e 20a de 23/11, ver pedido 113) depende de pessoas_por_time, que o servidor desta develop não lê (RefBM.pessoasPorTime nunca é preenchido em carregarBM). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k670 (branch fix/118-k670-limite-o1, base develop c41d51b99 (outro repositório)): ligue a leitura, com teste que falha antes e passa depois (O1 hoje.limite com uma equipe e sem filtro). Só a contagem de pessoas por time, nunca nome nem id de pessoa na resposta. Se a leitura precisar de coluna sem GRANT para dspd_api, pare e diga (não mexa em GRANT). Vitest dos arquivos tocados com --maxWorkers=1, só com 3 GB ou mais na coluna available do free -g; typecheck; o .pg roda pelo assistente (diga qual). Commit local, sem push.
- (E4.1) K-671 fica com o arquiteto. (E1) (E2) (E4) (E5) nada aqui.
- arquivos: server/src/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E4.2 · outras delegações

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
