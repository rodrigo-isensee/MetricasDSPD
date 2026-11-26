Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.31

## Objetivo
Volta única do K-679.

## Entregar
- "E5.31 (node-backend): volta única do K-679 pelo review E5.25 (A1 só voltar a trabalho reabre a entrega; A2 O11 e T6 no afeta) e pelo QA E5.26 (A1)." (E5.31)
- (E5.31) (E3) (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k679 (branch fix/118-k679-data-entrega, head 65d611575), leia o review docs/reviews/118-k679.md e o QA docs/qa/118-k679.md (na worktree). DECISÃO DO TIME pelo literal do dono (P-K679-1 = 1a: só muda se voltou a trabalho): A1 do review e do QA, card entregue que vai para backlog ou compromisso e volta à entrega sem passar por trabalho mantém a data da primeira entrega; só coluna de papel trabalho reabre; teste das sondas S1 e S2 do review (esperado 10/08). A2: O11 e T6 entram no afeta da versão de critério (leem a entrega pela vazão semanal). Recomendados baratos: A3 teste de marcação cruzando 26/11, A4 contagem certa no texto, A5 fixture do marco-zero com uma métrica sem versão na biblioteca. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; typecheck, docs:check (node_modules da worktree já instalado), prettier. Commit local, sem push.
- (E5.31) Lotes B e C ficam para depois. (E1) (E2) (E4) nada aqui.
- arquivos: packages/metricas/src/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.31` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até fb8aa5735a0927bcae2628ccd3396097de0695bd09006cb988208ee2a172f1dd (16 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- aplicáveis a E5.31 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-26 16:48): P-118-D, dono 26/11 via assistente: o E5 mostra a previsão do portfólio (54 frentes restantes, quando terminam) e não publica data por projeto enquanto não houver como dividir a vazão; some o 1 semana por projeto (versão de critério datada) → "4a: o E5 mostra a previsão do portfólio e não publica data por projeto" · atributos: confere=seguro; forge=0.47.18
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k679/package.json · existe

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
