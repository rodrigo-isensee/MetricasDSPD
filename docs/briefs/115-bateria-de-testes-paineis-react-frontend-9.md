Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.31

## Objetivo
Voltas únicas do K-661 e dos textos do Apontamento.

## Entregar
- "E2.31 (react-frontend): voltas únicas do K-661 e dos textos do Apontamento (QA E2.27 e recomendados baratos de review e UX)." (E2.31)
- (E2.31) (1) K-661, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661 (commits 683abd0c (outro repositório) e 81b45651 (outro repositório)): QA A1 (bloqueante) a tabela alternativa descarta a célula zero sem teste (mutante K2 vivo, CartaoDiario.tsx:261): teste que prova; UX: rótulo de leitor de tela do dia útil vazio (não 0,0 horas, faixa 0 h; CartaoDiario.tsx:179) e o Como ler sem a faixa 0 h (textos.ts:215). (2) Textos do Apontamento, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont (commits 63f62f04 (outro repositório) e b75e9001 (outro repositório)): QA A2 (bloqueante) testes dos plurais do KPI e da matriz (mutantes P2 e P3 vivos); QA A1 o plural de CartoesQualidade.tsx:119 (0 de 1 apontamentos); QA A3 testes da legenda e das notas; UX: jargão heurística, dicionário e worklog (textos.ts:154, :161, :168, :185) em linguagem de leigo. Pareceres de review, QA e UX em docs/reviews, docs/qa e docs/ux/revisoes de cada worktree. Rode o vitest INTEIRO do web com --maxWorkers=1 em cada worktree no fim (os vermelhos do review estavam fora dos arquivos tocados); NÃO rode o pnpm run pronto inteiro. Commit local por worktree (fix(web)), sem push.
- (E2.31) (E1) nada aqui. (E2) aqui, textos. (E3) aqui, voltas.
- arquivos: web/src/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.31` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661/package.json · existe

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
