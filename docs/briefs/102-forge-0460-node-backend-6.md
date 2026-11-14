Agente destino: forge:node-backend
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k327-playwright   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E1.57

## Objetivo
O Playwright do projeto fica numa versão só (1.65.1), sem conflito com a develop.

## Entregar
- "E1.57 (node-backend): K-327, trazer a develop para a fix/k327-playwright e resolver o conflito do pnpm-lock.yaml (depois do PR 415 do K-328) regenerando o lockfile pelo pnpm, sem mudar as versões do Playwright." (E1.57)
- (E1.57, E1) (E2), (E3) e (E4) nada aqui: outras etapas. K-327 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --detach origin/fix/k327-playwright; git merge --no-edit origin/develop (sem rebase). O pnpm-lock.yaml conflita depois do PR 415 (K-328, atualizações de desenvolvimento). Resolva regenerando o lockfile com o pnpm (pnpm install --lockfile-only a partir dos package.json já mesclados), sem mudar as versões do K-327: @playwright/test 1.65.1 exato no e2e e override de playwright-core 1.65.1; confira com pnpm install --frozen-lockfile e e2e playwright --version. Diga no relatório o que mudou no lockfile além do Playwright (deve ser só o que veio da develop). Rode o spec curto contra o mock que você rodou na E1.39, se couber. Commit do merge; push. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k327-playwright. Para o forge-check use o PATH normal da sessão. Até 2 suítes pesadas ao mesmo tempo na máquina: espere só se já houver 2 (pgrep -f no padrão de node vitest.mjs, bin/tsc ou eslint); vitest --maxWorkers=2. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: pnpm-lock.yaml

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assist…" · outra
- "E1.2 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (tech-l…" · outra
- "E1.5 (agile-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (node-b…" · outra
- "E1.8 (tech-l…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (devops…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (qa-eng…" · outra
- "E1.13 (tech-l…" · outra
- "E1.14 (tech-l…" · outra
- "E1.15 (devops…" · outra
- "E1.16 (tech-l…" · outra
- "E1.17 (qa-eng…" · outra
- "E1.18 (securi…" · outra
- "E1.19 (tech-l…" · outra
- "E1.20 (devops…" · outra
- "E1.21 (tech-l…" · outra
- "E1.22 (securi…" · outra
- "E1.23 (qa-eng…" · outra
- "E1.24 (devops…" · outra
- "E1.25 (tech-l…" · outra
- "E1.26 (securi…" · outra
- "E1.27 (qa-eng…" · outra
- "E1.28 (node-b…" · outra
- "E1.29 (tech-l…" · outra
- "E1.30 (qa-eng…" · outra
- "E1.31 (node-b…" · outra
- "E1.32 (tech-l…" · outra
- "E1.33 (agile-…" · outra
- "E1.34 (devops…" · outra
- "E1.35 (devops…" · outra
- "E1.36 (node-b…" · outra
- "E1.37 (devops…" · outra
- "E1.38 (devops…" · outra
- "E1.39 (node-b…" · outra
- "E1.40 (tech-l…" · outra
- "E1.41 (securi…" · outra
- "E1.42 (tech-l…" · outra
- "E1.43 (securi…" · outra
- "E1.44 (devops…" · outra
- "E1.45 (devops…" · outra
- "E1.46 (devops…" · outra
- "E1.47 (tech-l…" · outra
- "E1.48 (securi…" · outra
- "E1.49 (qa-eng…" · outra
- "E1.51 (devops…" · outra
- "E1.52 (tech-l…" · outra
- "E1.53 (securi…" · outra
- "E1.54 (qa-eng…" · outra
- "E1.56 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k327-playwright` igual ao head local
- PQ-2 (cmd, do autor): `pnpm install --frozen-lockfile` · espera: rc=0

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
