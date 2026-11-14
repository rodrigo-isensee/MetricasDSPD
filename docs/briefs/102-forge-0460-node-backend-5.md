Agente destino: forge:node-backend
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k327-playwright   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E1.39

## Objetivo
Decisão 2a do dono: o Playwright sobe como uma peça só. A imagem do CI já está na 1.65.1; falta o pacote e o override na mesma versão.

## Entregar
- "E1.39 (node-backend): K-327, segunda parte: @playwright/test e o override de playwright-core na mesma versão da imagem, com o lockfile pelo pnpm, na branch fix/k327-playwright." (E1.39)
- (E1.39, E2) K-327 (E2). (E3) Nada aqui: é o K-309, de outra delegação. Segunda parte, na worktree /home/rodrigoisensee/MetricasDSPD-052d, branch fix/k327-playwright (head 4fd144e4, com a imagem v1.65.1 já nos workflows e o parecer de devops). Suba @playwright/test (e2e/package.json e onde mais estiver declarado) e o override de playwright-core no pnpm-workspace.yaml (hoje 1.64.0) para 1.65.1, exatamente a versão da imagem, numa mudança só, com o lockfile gerado pelo pnpm (CI=true pnpm install --no-frozen-lockfile, porque o override muda; sem editar à mão). Arquivos que esta etapa toca: e2e/package.json, package.json se declarar o pacote, pnpm-workspace.yaml e pnpm-lock.yaml. Não mexa em .github (é do devops). Prove que o Playwright local é 1.65.1 (pnpm --filter ./e2e exec playwright --version) e rode um spec e2e curto contra o preview do mock (comando pesado: confira FORA do sandbox com ps -eo pid,etime,cmd se há vitest, eslint, tsc ou playwright rodando e espere; o pgrep de dentro do sandbox não vê). O e2e completo fica para o CI do PR. Banco local proibido. Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k327-playwright). Não abra PR. Nada em /tmp.
- arquivos: e2e/package.json, package.json, pnpm-workspace.yaml, pnpm-lock.yaml

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 0af45d52c02e7e511670453c977465c7c04de09b00a8a0c23e878ffe84ddd77c (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k327-playwright` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter ./e2e exec playwright --version` · espera: contém '1.65.1'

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
