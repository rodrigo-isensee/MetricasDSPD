Agente destino: forge:node-backend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-o3-faixas   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E12.2

## Objetivo
K-594, faixas de dias úteis do O3 na biblioteca e no contrato.

## Entregar
- "E12.2 (node-backend): K-594, faixas de dias úteis do O3 na biblioteca e no contrato." (E12.2)
- (E12.2) (E12) aqui, só a parte do back (faixas do O3). (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k594-faixas (branch feature/113-o3-faixas) (base origin/develop ce224f15). Decisão 6a do dono: o O3 Tempo de ciclo vira barras de quantos itens ficaram prontos em cada faixa de dias úteis, com Tempo típico (P50) e Prazo seguro (P85), sem o P95 no gráfico. Proposta do UX: /home/rodrigoisensee/MetricasDSPD-wt/k594-o3/docs/ux/113-o3-grafico.md, seção 2 (lacuna técnica 2) e CA-8 e CA-11. Faça só o back: na biblioteca compartilhada (packages/metricas, reuse histograma.ts se servir), as faixas do O3 por tipo, lista de rotulo, de, ate e contagem, largura fixa escolhida para no máximo 10 barras e a última aberta (por exemplo 24+), em dias úteis; no contrato do O3 (packages/contratos, campo novo opcional, nenhum consumidor quebra) e no servidor que monta o O3. Nenhum percentil, n ou série muda (CA-8: teste de igualdade com o mesmo conjunto de dados). Story, frente e projeto nunca na mesma faixa; abaixo de 20 itens segue a regra vigente no código. Antes de testar, pnpm install --frozen-lockfile --prefer-offline nesta worktree. Testes com 2 workers, carga abaixo de 4 conferida antes de cada rodada; não rode o pronto nem e2e. Não commite. O back não sobe hoje. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/, packages/contratos/src/, server/src/, server/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E12.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 3b5db011da3b90f66615e5cc1e8237b8b3a776a9ff5bf5b5215e8b63681b1e72 (14 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E9.1, E9.2, E10.1 · outras delegações
- E10.2, E12.1, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E16.1, E16.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k594-faixas/packages/metricas/src/core/histograma.ts` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
