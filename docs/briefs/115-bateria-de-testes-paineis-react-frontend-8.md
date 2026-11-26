Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.30

## Objetivo
Voltas únicas do K-662 e dos textos do Tático.

## Entregar
- "E2.30 (react-frontend): voltas únicas do K-662 e dos textos do Tático (review E2.26, QA E2.27, UX E2.28)." (E2.30)
- (E2.30) (1) K-662, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662 (head b3c5da56 (outro repositório)): review A1 (bloqueante) web/src/data/http/contrato-0-6-0.test.ts:84 cai com o mock 0.6.0 (foraDoCalculo já vem no O22): ajuste o caso ao dado novo sem afrouxar; review A2 (bloqueante) e QA A1: a pergunta e a meta do O9 em catalogo-metricas.ts:90 e :94 e em notas.ts:76 com os relógios da decisão 32a; QA A2: teste da nota do O9; UX: glossário termos.ts:198 e :201 coerentes com o O9. (2) Textos do Tático, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico (head c1e0cf89 (outro repositório)): review A1 (bloqueante) complementares/notas-sem-simulado.test.ts:22 com o texto novo do T3; review A2 (bloqueante) CartaoT3.tsx:26 compara q === 1 com tempo fracionário (use o valor arredondado como exibido); QA A1 (bloqueante) o plural do T4 (chegam 1 itens) em CartaoT4.tsx:29, só o plural, sem mudar o restante do T4 (o F1a cuida do resto); QA A3 (bloqueante) testes dos plurais novos do T3 e do T7; QA A4 testes da casa decimal do T1 e do rótulo do T9; UX: o rádio Tempo em execução do T3 coerente com a nota. Pareceres de review, QA e UX em docs/reviews, docs/qa e docs/ux/revisoes de cada worktree. Rode o vitest INTEIRO do web com --maxWorkers=1 em cada worktree no fim (os vermelhos do review estavam fora dos arquivos tocados); NÃO rode o pnpm run pronto inteiro. Commit local por worktree (fix(web)), sem push.
- (E2.30) (E1) aqui, versão. (E2) aqui, textos. (E3) aqui, voltas.
- arquivos: web/src/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.30` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.31 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662/package.json · existe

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
