Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.20

## Objetivo
K-660 (parte Apontamento): textos e plurais do Apontamento, sem o mapa diário.

## Entregar
- "E2.20 (react-frontend): K-660, textos do Apontamento da bateria (A3 a A8, sem o mapa diário)." (E2.20)
- (E2.20) Parecer docs/qa/115-apontamento.md (neste repositório MetricasDSPD): A3 plurais (1 dias com mais de 10 h em textos.ts:305; 1 apontamentos em textos.ts:263, CartaoMatriz.tsx:48 e CartaoKpis.tsx:53; use o fmtApontamentos que já existe), A4 o Como ler da capacidade mensal diz dias úteis do mês mas o cálculo usa os dias dentro do intervalo de cada pessoa, A5 os textos que ainda dizem só com 20 ou mais (decisão 18b e 11a: percentual a partir de 1 apontamento com aviso; confira o que a API já manda antes de mudar, sem cálculo próprio no front), A6 o texto das barras somam mais de 100%, A7 o KPI pessoas que apontaram exclui Outra área enquanto as horas dela entram no total (diga isso no texto), A8 o atalho do achado de concentração acha o projeto pelo rótulo (só se for apresentação; se exigir id do back, relate), e o jargão flags na legenda. NÃO mexa em CartaoDiario.tsx (outro cartão, K-661). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont (branch fix/115-k660-textos-apont, base develop do front a8f62b82 (outro repositório)). Só texto e apresentação, nenhum número muda. NÃO rode o pnpm run pronto inteiro: vitest dos arquivos tocados com --maxWorkers=1, eslint e prettier. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox, que barra o store do pnpm). Sem commit.
- (E2.20) (E1) nada aqui. (E2) aqui, textos do Apontamento. (E3) aqui, achados A3 a A8.
- arquivos: web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.20` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont/package.json · existe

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
