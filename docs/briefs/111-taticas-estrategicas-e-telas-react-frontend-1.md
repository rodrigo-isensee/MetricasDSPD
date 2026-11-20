Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-bl9-ca52   Base: develop   Base-sha: 9e311de0efe61318ba1c5dbd9165046c604c8e9a
Etapa: codigo   Cobre: E2.1

## Objetivo
K-445 (F2b): item Marcadores de métricas ocultas nas Preferências, retomado.

## Entregar
- "E2.1 (react-frontend): K-445, F2b, marcadores de ocultas nas Preferências, retomada depois da queda da sessão." (E2.1)
- (E2.1, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f2b (branch feature/ux-marcadores-ocultas do front, head 2d5ad93 (outro repositório), que sai da F5; o selo é só carimbo), retome o trabalho parcial sem commit da instância anterior (leia o git diff; não descarte sem motivo) e termine o item Marcadores de métricas ocultas: mostrar / esconder nas Preferências (U2 da linha F2 de /home/rodrigoisensee/MetricasDSPD-wt/k443-isencao-link/docs/ux/110-k074-k075-fatias.md): padrão mostrar, valor ausente na preferência salva = mostrar; com esconder, os marcadores das métricas ocultas somem dos painéis e a linha do topo segue com a contagem. Testes unitários dos dois estados e um e2e. Rode de dentro de web/ o typecheck, o eslint e o prettier nos arquivos mudados e o vitest de src/features/preferencias e src/features/painel com 2 workers; de dentro de e2e/, o spec novo e preferencias no chromium com 1 worker. Faça um commit na branch do front, sem push. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/preferencias/, web/src/features/painel/, web/src/components/ui/, e2e/tests/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até a399d2c22b82efd94187d053af78269a166d94987e075e0dd45536700f4467a7 (27 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E2.1 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f2b/web/src/features/preferencias/PreferenciasPage.tsx`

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
