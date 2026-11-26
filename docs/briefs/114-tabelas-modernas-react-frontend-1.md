Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.2

## Objetivo
Lote L1 das tabelas modernas: seletor Linhas visíveis no componente comum.

## Entregar
- "E2.2 (react-frontend): lote L1 do plano 114: seletor Linhas visíveis no componente comum." (E2.2)
- (E2.2) Siga a linha L1 de docs/architecture/114-tabelas-modernas.md (neste repositório MetricasDSPD; arquivos, teto e testes do lote) e a especificação docs/ux/114-tabelas-modernas.md (CA de linhas visíveis), com as decisões do dono no bloco Decisões (protótipo aprovado 3a; ordenação 1b com as condições do time, que é o L2, não este lote). Seletor Linhas visíveis (5, 10 padrão, 25, 50, Todas) e rodapé Mostrando N de T; some com 5 linhas ou menos; não aparece onde há limite (Expandir) nem ordemFixa (a P1 da UX segue aberta); reaproveita alturaParaLinhas do K-651, já na develop. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, base develop do front a8f62b82 (outro repositório)). Vitest dos arquivos tocados com --maxWorkers=1, eslint, prettier e a checagem de tamanho do ADR 0003 (pnpm run size, se couber); NÃO rode o pnpm run pronto inteiro. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox). Sem commit.
- (E2.2) (E1) aqui, linhas visíveis. (E2) nada aqui. (E3) nada aqui. (E4) aqui, componente comum.
- arquivos: web/src/components/ui/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/package.json · existe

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
