Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.11

## Objetivo
K-684: prazo seguro na faixa certa do histograma do O3.

## Entregar
- "E5.11 (react-frontend): K-684, histograma do O3 com o prazo seguro na faixa certa." (E5.11)
- (E5.11) (E5) Defeito da triagem do exploratório 118, seção S1 (achado N6, cartão K-684), no arquivo de triagem 118 em docs/qa: no histograma do O3 o prazo seguro (P85) aparece na faixa errada. Leia a seção S1 da triagem e o achado em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S1-operacional.md. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k684 (branch fix/118-k684-histograma-o3, base develop do front b4c8465 (outro repositório)): a marca do P85 cai na faixa que contém o valor (atenção aos limites inclusivos e exclusivos das faixas e ao arredondamento em dias úteis), com teste que falha antes e passa depois, inclusive com o valor exatamente no limite de uma faixa. O cálculo do percentil é do servidor (biblioteca compartilhada): não recalcule no front, só posicione. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; pnpm run typecheck do web, eslint e prettier dos tocados; não rode a suíte inteira nem o pronto. Commit local, sem push.
- (E5.11) Os outros cartões da triagem ficam para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/operacional/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.12 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k684/web/package.json · existe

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
