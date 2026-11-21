Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k459-e2e-develop   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E2.4

## Objetivo
K-459: os e2e que já estavam vermelhos na develop do front voltam a passar, sem afrouxar o que provam.

## Entregar
- "E2.4 (react-frontend): K-459, e2e vermelhos herdados na develop do front (b12-fluxo, LV-10, CT-51 e alvos de toque de 44 px no apontamento a 375 px)." (E2.4)
- (E2.4, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k459 (repositório do front, branch fix/112-k459-e2e-develop, a partir da develop do front bdec22a6 (outro repositório)), rode de dentro de e2e/, com 1 worker no chromium e numa porta própria (E2E_PORTA=4391 e E2E_SEM_ALT=1, para não disputar a 4173 dos lotes do assistente), as specs que o cartão K-459 lista como vermelhas herdadas: b12-fluxo (OP-04, OP-21, ST-03, FIL-12, TAT-09, TAT-10, EST-03, EST-04, EST-05), lacuna-de-valor LV-10, sustentacao-no-operacional-qa CT-51, apontamento-incompleto-063.spec.ts:60 e apontamento-qa.spec.ts:643 (alvos de toque de 24 e 34 px contra 44 px a 375 px). Para cada uma: diga se ainda cai; se cai, ache a causa (código da tela ou teste que ficou para trás de uma decisão já tomada) e corrija o lado certo. Botão de toque menor que 44 px no celular é defeito da tela, não do teste: corrija a tela (mesma regra da F9b e do CA-20). Nunca afrouxe asserção para passar; se um teste esperar algo que contraria decisão aprovada, diga qual decisão. Rode também o vitest das telas tocadas com 2 workers, typecheck, eslint e prettier. Commit seu na branch (o front aceita), sem push. Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k459/e2e/tests/apontamento-qa.spec.ts` · existe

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
