Agente destino: forge:qa-engineer
Pedido: 110-ship-to-production
Tipo: review
Branch: feature/110-marco-zero-criterio   Base: develop   Base-sha: 1e8a014cf74170d3cde5c2d4c4a2daf93ad80242
Etapa: review   Cobre: E2.114
Revisar-sha: 78fee612ba16b392389ab2245db3a6694f39f69c

## Objetivo
QA do marco zero da T2.6.

## Entregar
- "E2.114 (qa-engineer): QA do marco zero no mesmo head." (E2.114)
- (E2.114, E2) (E1) nada aqui. (E2) Faça o QA do marco zero na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-marco-zero (head 78fee612) contra a P-110-29 = A: rode packages/metricas (vitest, TZ=UTC) e os 4 testes do server que mudaram (corte-serie-o1-075, painel-real-f6, tendencia-fluxo-real-l5, tendencia-sust-real-l7); confira os casos de fronteira (versão em 2026-11-18 não marca; em 2026-11-19 marca; série de outubro a dezembro que cruza só versões antigas fica sem aviso; o catálogo e as notas ainda listam as versões antigas); e prove que o teste do marco falharia se o marco fosse ignorado (cópia mutada em $TMPDIR, sem mudar o repositório). Cole as saídas com rc e grave docs/qa/110-marco-zero.md com o commit 78fee612. Pode usar pnpm só para esses testes. Write, git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.114` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d906573577b16e1c9a224b54ddbbae35a9dde6fc4c74e0ae194f78e9ab83b208 (33 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033, ADR 0003
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.115, E2.116, E2.117, E2.118, E2.119, E2.120 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/110-marco-zero-criterio` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
