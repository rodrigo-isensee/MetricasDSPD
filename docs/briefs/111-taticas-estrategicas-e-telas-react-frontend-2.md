Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-adr34-publicacao   Base: develop   Base-sha: 8bd7f7e81ec711b7b342e37a41ccea72a1af3737
Etapa: codigo   Cobre: E2.6

## Objetivo
F5: o e2e F2-A1 volta a passar.

## Entregar
- "E2.6 (react-frontend): F5, o e2e F2-A1 de ocultar-lembrado cai na branch da F5 (faixa de ocultas segue depois de Mostrar todas)." (E2.6)
- (E2.6, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f5 (branch feature/ux-sem-sugestao-por-papel do front, head 2d5ad93 (outro repositório); o selo é só carimbo), o e2e F2-A1 de e2e/tests/ocultar-lembrado-k074-f2.spec.ts:79 falha: depois de Mostrar todas, faixa-ocultas segue com 1 elemento (esperado 0). Passava no fim da F2. Ache a causa nas mudanças da F5 (Mostrar todas com Desfazer) e diga se o comportamento novo é o que a F5 pediu (o teste fica velho) ou um defeito (o código volta). Corrija o lado errado, com teste. Leia a nota de bug em /home/rodrigoisensee/MetricasDSPD-wt/front-f2b/docs/qa/bugs/K445-f2a1-mostrar-todas-faixa.md. Rode de dentro de e2e/, com 1 worker no chromium, ocultar-lembrado-k074-f2, preferencias e sem-sugestao-por-papel-k074-f5; de dentro de web/, typecheck e o vitest de src/features/preferencias com 2 workers. Commit na branch, sem push. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/preferencias/, web/src/features/painel/, e2e/tests/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E2.6 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f5/e2e/tests/ocultar-lembrado-k074-f2.spec.ts`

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
