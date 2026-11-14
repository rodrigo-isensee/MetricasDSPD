Agente destino: forge:react-frontend
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: feature/087-k215-tela   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.23

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.23 (react-frontend): volta do K-215 tela: trazer os pareceres locais de review e QA, corrigir os erros de tipo de recorte.test.tsx, trazer a base formatada por merge, R1 e R2 da UX; na feature/087-k215-tela." (E3.23)
- (E3.23, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. Volta do K-215 tela na worktree /home/rodrigoisensee/MetricasDSPD-052b (sua; reservada a esta etapa; não toque nos 3 arquivos sem rastreio do pedido 060). Ela tem também sem rastreio a revisão de UX docs/ux/087-revisao-k215-tela.md: commit só dela primeiro (docs(ux): revisão do K-215 tela implementada). Fora do sandbox, nesta ordem, sem rebase: git fetch; confira com git branch --show-current que está na feature/087-k215-tela; traga os dois pareceres que ficaram só locais porque o pre-push barrou o envio: o commit do HEAD da worktree /home/rodrigoisensee/MetricasDSPD-052f (parecer de review docs/reviews/087-k215-tela.md; pegue o sha com git -C /home/rodrigoisensee/MetricasDSPD-052f rev-parse HEAD) e o commit do HEAD da worktree /home/rodrigoisensee/MetricasDSPD-056d (parecer de QA docs/qa/087-k215-tela.md, mesmo jeito), por git merge --no-edit de cada sha; depois git merge --no-edit origin/feature/087-k215-recorte (traz a base formatada, A3 do review e A2 do QA). Corrija os bloqueantes: os erros de tsc em web/src/features/sustentacao/recorte.test.tsx perto das linhas 30 (TS2339) e 194 (TS2345), conferindo com tsc -b em web/ (o vitest não checa tipos). Achados da UX: R1 médio, o summary com flex remove a seta nativa: use display list-item ou uma seta própria aria-hidden; R2 baixo, use onToggle lendo currentTarget.open no lugar do open controlado pelo onClick. Recomendados que entram se couberem: prova de Enter e Espaço no summary e 375 px num e2e curto contra o preview do mock. Testes, mutantes das guardas mudadas (restaure copiando o original), cobertura web 100%; até 2 suítes pesadas ao mesmo tempo (espere só se já houver 2, ou use scripts/suite-unica.sh); vitest --maxWorkers=2. Commits pequenos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-tela (o pre-push roda lint e typecheck: não use --no-verify). Espere o CI do head novo terminar (gh run list --branch feature/087-k215-tela, PATH normal) e diga o resultado de cada job. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: docs/ux/087-revisao-k215-tela.md, web/src/features/sustentacao/, e2e/tests/

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E3.7 (softwa…" · outra
- "E3.8 (node-b…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (qa-eng…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (ux-des…" · outra
- "E3.13 (tech-l…" · outra
- "E3.14 (qa-eng…" · outra
- "E3.15 (react-…" · outra
- "E3.16 (tech-l…" · outra
- "E3.17 (node-b…" · outra
- "E3.18 (tech-l…" · outra
- "E3.19 (qa-eng…" · outra
- "E3.20 (tech-l…" · outra
- "E3.21 (qa-eng…" · outra
- "E3.22 (ux-des…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k215-tela` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter web exec tsc -b` · espera: rc=0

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
