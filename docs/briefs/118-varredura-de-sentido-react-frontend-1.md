Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.3

## Objetivo
K-680: campos De e Até acessíveis e foco ao remover chip.

## Entregar
- "E5.3 (react-frontend): K-680, campos De e Até com nome acessível e foco mantido ao remover chip de filtro." (E5.3)
- (E5.3) (E5) Defeito de severidade alta da triagem do exploratório 118, seção S1 (achado N2, cartão K-680), no arquivo de triagem 118 em docs/qa: os campos De e Até do filtro de período não têm nome acessível, e o foco se perde ao remover um chip de filtro. Leia a seção S1 da triagem e o achado do assistente em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S1-operacional.md. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k680 (branch fix/118-k680-datas-acessiveis, base develop do front b4c8465 (outro repositório)): rótulo acessível nos dois campos (o mesmo texto visível), foco vai a um lugar previsível ao remover o chip (o próximo chip ou o botão do filtro), com teste de componente (getByRole com nome e foco depois da remoção). Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; pnpm run typecheck do web, eslint e prettier dos tocados; não rode a suíte inteira nem o pronto. Commit local, sem push.
- (E5.3) Os outros cartões da triagem ficam para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/filtros/, web/src/components/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k680/web/package.json · existe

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
