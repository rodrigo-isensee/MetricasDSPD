Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-marco-zero-criterio   Base: develop   Base-sha: 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a
Etapa: codigo   Cobre: E2.92

## Objetivo
O aviso de mudança de critério deixa de aparecer pelas mudanças feitas durante o desenvolvimento (P-110-29 = A).

## Entregar
- "E2.92 (node-backend): marco zero da T2.6 em 2026-11-19 (P-110-29 = A): versões de critério anteriores ao marco não geram marcação nos gráficos; o registro delas fica; a partir do marco, toda mudança volta a marcar." (E2.92)
- (E2.92, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-marco-zero (branch feature/110-marco-zero-criterio, head 709e15e2, pnpm install feito), cumpra a decisão P-110-29 = A: 2026-11-19 é o marco zero da T2.6. Na biblioteca (packages/metricas/src/core/criterios.ts, onde nascem as marcações de critério, e onde mais as marcações são calculadas para BusinessMap, Acelerato, pesquisa e apontamento, inclusive versões lidas do banco em ref_versao_criterio), uma constante única e documentada MARCO_ZERO_CRITERIO = '2026-11-19' faz que versões de critério com data anterior ao marco não gerem marcação (nem a de série nem a de janela de percentis), enquanto versões com data igual ou posterior ao marco continuam marcando como hoje. Nada é apagado: as VersaoCriterio e as linhas de ref_versao_criterio ficam como estão (nunca sobrescrever histórico) e continuam aparecendo onde a lista de versões é mostrada (catálogo, notas), só sem a faixa de aviso nos gráficos. Testes: versão antiga não marca, versão no marco e depois do marco marca, série que cruza só versões antigas sem aviso. Não toque no front. Rode os testes da biblioteca e o pnpm run pronto e cole as saídas finais com rc, na mesma chamada, sem segundo plano. Git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: packages/metricas/src/, packages/metricas/tests/, server/src/modulos/, server/tests/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 2e85f8c3855d877d9f6dc19f4019f786ffad1e314df4896a032829406a70a6c6 (32 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"
- "E2.56"
- "E2.57"
- "E2.58"
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"
- "E2.65"
- "E2.66"
- "E2.67"
- "E2.68"
- "E2.69"
- "E2.70"
- "E2.71"
- "E2.72"
- "E2.73"
- "E2.74"
- "E2.75"
- "E2.76"
- "E2.77"
- "E2.78"
- "E2.79"
- "E2.80"
- "E2.81"
- "E2.82"
- "E2.83"
- "E2.84"
- "E2.85"
- "E2.86"
- "E2.87"
- "E2.88"
- "E2.89"
- "E2.90"
- "E2.91"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/110-marco-zero-criterio` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch feature/110-marco-zero-criterio --base develop --base-sha 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a --etapa codigo` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
