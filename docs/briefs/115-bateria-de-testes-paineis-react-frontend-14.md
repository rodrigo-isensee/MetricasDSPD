Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.41

## Objetivo
K-659: Fila separada no mapa de calor do T2.

## Entregar
- "E2.41 (react-frontend): lote F3 do desenho, K-659: Fila separada no mapa de calor do T2 (P-115-1 = 1b)." (E2.41)
- (E2.41) (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-f3-t2 (branch fix/115-f3-mapa-calor-t2, saída da develop do front 0ac6217 (outro repositório)), faça o lote F3 descrito em docs/architecture/115-consertos-calculo.md (neste repositório MetricasDSPD, seção F3) para o K-659. Decisão do dono P-115-1 = 1b: a etapa Fila conta no mapa de calor do T2, mas aparece separada das etapas do relógio, com a frase antes de o relógio começar. Só front, sem mudança de contrato: MapaCalor ganha a separação opcional de colunas (sem a opção renderiza como hoje), CartaoT2 usa a separação e o comoLer do T2 em notas.ts explica a Fila em frase simples para leigo. Contagens das colunas iguais às da API, sem alteração. Teto do desenho: 50 linhas de produção e 80 de teste. Testes do desenho (Fila separada e a frase; contagens da base fictícia em 12s na Média: Fila 129, Espera 22, Execução 10, Homologação 0; MapaCalor sem a opção igual a hoje) e o E2E do painel Tático com a frase e o 129. Antes de cada vitest confira uptime e só rode com o load1 abaixo de 9; vitest com --maxWorkers=1; pnpm run typecheck, eslint e prettier --check no diff. Se precisar instalar dependências, use store dentro da worktree e apague depois. Commit local, sem push; diga quais checagens o lote do assistente roda.
- (E2.41) Os demais lotes do front do 115 (F0, F1a, F1b, F1c) ficam fora. (E1) (E3) nada aqui.
- arquivos: web/src/components/charts/MapaCalor.tsx, web/src/features/tatico/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.41` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-f3-t2/web/package.json · existe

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
