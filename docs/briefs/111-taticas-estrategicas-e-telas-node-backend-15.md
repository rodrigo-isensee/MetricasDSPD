Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: feature/111-te-l5   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: codigo   Cobre: E1.27

## Objetivo
Volta do L5: o E4 sai do mapa real até a tela mostrar o n fracionário e a contagem à parte.

## Entregar
- "E1.27 (node-backend): volta do L5, o E4 sai do mapa real até a tela estar pronta." (E1.27)
- (E1.27, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l5 (repositório do back, branch feature/111-te-l5, head 583c177a), corrija o A1 bloqueante do review (docs/reviews/111-te-l5.md) pela opção (a) que o Jarvis escolheu com o tech-lead: tire o E4 de METRICAS_ORIGEM_REAL (packages/contratos/src/origem.ts:109) e desfaça os testes que acompanhavam essa entrada (origem.test.ts, server/tests/metricas.test.ts e qa-f6-painel.test.ts voltam a tratar o E4 como sem dado real), mantendo toda a regra nova do cálculo, a constante, a versão de critério e o campo opcional iniciadosSemEntregaConcluida no contrato. O E4 entra no mapa real numa etapa própria, depois que o front mostrar o n com casas decimais e a contagem à parte. Rode typecheck, eslint e prettier nos tocados e, com --maxWorkers=2, os vitest de packages/contratos e packages/metricas e o server sem pg. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/contratos/src/, server/tests/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.27` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.27 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14 · outras delegações
- E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26 · outras delegações
- E4.27 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd packages/contratos && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l5/packages/contratos/src/origem.ts` · existe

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
