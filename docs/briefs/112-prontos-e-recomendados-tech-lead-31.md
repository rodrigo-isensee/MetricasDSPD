Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: docs/112-k486-natureza-e4   Base: develop   Base-sha: 633041726557815362a82f66d7aa47347b8bf565
Etapa: review   Cobre: E1.57
Revisar-sha: f680386ecf39a5c86af74aee541e2743d2c905fa

## Objetivo
K-486: review da natureza do projeto no plano de métricas complementares.

## Entregar
- "E1.57 (tech-lead): review do K-486." (E1.57)
- (E1.57, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k486-docs (branch docs/112-k486-natureza-e4, head f680386ecf39a5c86af74aee541e2743d2c905fa, base 633041726557815362a82f66d7aa47347b8bf565): o K-486 atualizou docs/architecture/features/metricas-complementares.md nas linhas perto de 26 (o E4 deriva a proporção manter e evoluir das fatias do T3), 48 (natureza_projeto riscado na tabela Faltam no modelo, com nota do L5 e das decisões Q-9, Q-13 C e Q-13b) e 128 (natureza fora das fontes inexistentes); prettier e docs:check rodados pelo assistente. Confira contra o código (packages/metricas/src/businessmap/e4.ts e packages/metricas/src/core/natureza-projeto.ts) e contra as decisões do dono no pedido 111, e que o resto do diff é só formatação. Bloqueante só o que impede o merge. Rode o forge-check docs dentro desta worktree. Grave o parecer na worktree, em docs/reviews/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.57` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 7bb72ccbfb0d6532bbc1ffffdaf4c78a8ee9bf2eac29703fb43164c18fea3a4b (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33 · outras delegações
- E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k486-docs/docs/architecture/features/metricas-complementares.md` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
