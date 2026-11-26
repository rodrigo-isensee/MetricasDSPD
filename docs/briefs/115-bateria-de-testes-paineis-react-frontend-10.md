Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.38

## Objetivo
Volta dos textos do Apontamento: 4 erros de lint no teste.

## Entregar
- "E2.38 (react-frontend): volta dos textos do Apontamento pelo lote do front: 4 erros de lint no-unnecessary-condition em textos-plural-telas.test.tsx." (E2.38)
- (E2.38) O lote do front (develop mais K-661 e textos do Apontamento) ficou vermelho no pronto por 4 erros de lint em web/src/features/apontamento/textos-plural-telas.test.tsx, linhas 40, 81, 93 e 117: @typescript-eslint/no-unnecessary-condition, o lado esquerdo do ?? nunca é nulo. Log em /tmp/lote113b/pronto.log, linhas 78 a 84. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont (branch fix/115-k660-textos-apont, head 2a6e2193 (outro repositório)), corrija só esses 4 pontos sem afrouxar o teste (troque o ?? por uma asserção de que o elemento existe, por exemplo). Rode eslint e vitest só desse arquivo com --maxWorkers=1, e pnpm run typecheck do web. Commit local, sem push. (O e2e do mesmo lote caiu por timeout de 30 s com a máquina carregada, não é deste arquivo.)
- (E2.38) Nada além dos 4 pontos. (E3) nada aqui.
- arquivos: web/src/features/apontamento/textos-plural-telas.test.tsx

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.38` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont/web/package.json · existe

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
