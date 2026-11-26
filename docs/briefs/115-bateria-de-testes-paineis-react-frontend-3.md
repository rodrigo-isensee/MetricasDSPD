Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.11

## Objetivo
Volta única dos textos da Sustentação: review, UX e QA.

## Entregar
- "E2.11 (react-frontend): volta única dos textos da Sustentação (review A1 e A2, UX A1 a A4, QA A1)." (E2.11)
- (E2.11) Pareceres sobre o commit ee0acd6a (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust (branch fix/115-k660-textos-sust): review em /home/rodrigoisensee/Metricas/MetricasDSPD/docs/reviews/115-k660-textos-sust.md (reprovado), UX em docs/ux/revisoes/115-k660-textos-sust.md e QA em docs/qa/115-sustentacao-textos.md (na worktree, aprovados). Numa volta só: review A1 (bloqueante) notas.ts:9, qualquer pendência é falso: o cálculo desconta só Pendente, Aguardando validação e as esperas decididas (pausaOSla, totalizadores.ts:85-95 no back); diga nas pendências e liste as que contam; review A2 (bloqueante) testes do texto novo: ramo do zero do CartaoS1.tsx:200, nota S7 x S6, singular de S3 e S7, pergunta do S7 e frase nova do CartaoMotivos; UX A1 frase da mediana no Pede atenção (atencao.ts:134: metade ou mais acima do prazo), A2 rótulo Mediana alinhado a tempo típico, A3 quebrar o Como é calculado do S1 em parágrafos, A4 e QA A1 plural foi ou foram no CartaoS3.tsx:32. Fica de fora (cartão): A3, A4 e A5 do review e A5 da UX. Só texto e teste, nenhum número muda. Vitest dos arquivos tocados com --maxWorkers=1, eslint e prettier; NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.11) (E1) nada aqui. (E2) aqui, textos. (E3) aqui, volta.
- arquivos: web/src/features/sustentacao/, web/src/features/operacional/atencao.ts, web/src/content/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust/package.json · existe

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
