Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l3-pacotes   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: codigo   Cobre: E2.25

## Objetivo
Volta 3 do passo 2: o coletor não sai no pacote publicado.

## Entregar
- "E2.25 (node-backend): volta 3 do passo 2: tirar ./coletor do publishConfig.exports de metricas (ADR 0020: o coletor não pode ser público; o servidor segue no workspace) e ajustar o roteiro e o provar-empacotado.mjs para não importar metricas/coletor." (E2.25)
- (E2.25, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3 (seu diff segue sem commit), só com Edit: o pnpm run pronto reprovou 3 testes de privacidade da ADR 0020 (src/coletor/classificarApontamento.test.ts, houveTroca.test.ts e faixaConcentracao.test.ts em packages/metricas), porque o publishConfig.exports de packages/metricas/package.json acrescentou ./coletor e o pacote publicado exporia o comentário e a contagem de identidade a qualquer consumidor (/home/rodrigoisensee/pedidos-assistente/fila368-ASSISTENTE-l3-adr0020.txt). Tire ./coletor do publishConfig.exports (o servidor continua usando o pacote pelo workspace, no próprio repositório do back-end), sem tocar nos testes da ADR 0020; ajuste packages/provar-empacotado.mjs e o roteiro docs/architecture/110-prova-passo2-pacotes.md para não importar metricas/coletor e para conferir que o .tgz de metricas NÃO tem a entrada coletor no exports. Anote no roteiro a regra: nada do coletor sai no pacote publicado. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox. Sem commit.
- arquivos: packages/, docs/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d378a1cb66d14fcaa05a59dedc5a15ace9388707735f97a7af99ad0feaeeeb3a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e packages/metricas/package.json`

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
