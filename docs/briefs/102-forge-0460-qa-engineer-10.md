Agente destino: forge:qa-engineer
Pedido: 102-forge-0460
Tipo: qa
Branch: fix/k327-playwright   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: qa   Cobre: E1.58
Revisar-sha: aa13957397beaf6848d27ae35a5e0918e7118d52

## Objetivo
O Playwright do projeto fica numa versão só (1.65.1), sem conflito com a develop.

## Entregar
- "E1.58 (qa-engineer): QA do K-327 (fix/k327-playwright, 6f2759a4, Playwright 1.65.1 depois do merge da develop)." (E1.58)
- (E1.58, E1) (E2), (E3) e (E4) nada aqui: outras etapas. QA do K-327 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (limpa; reservada a esta etapa), branch fix/k327-playwright (head 6f2759a4: Playwright 1.65.1 como uma peça só, com @playwright/test exato no e2e, override de playwright-core, imagem dos workflows ci.yml e homolog.yml; agora com a develop trazida por merge e o pnpm-lock.yaml regenerado pelo pnpm, que difere da develop só nas 26 linhas do Playwright). Antes, fora do sandbox: git fetch; git switch --detach origin/fix/k327-playwright. Prove: pnpm install --frozen-lockfile; playwright --version 1.65.1 no e2e; uma rodada curta do e2e contra o preview do mock (os specs que o review citou como risco: details fechado no nome acessível); o CI do head roda o e2e completo. Parecer em docs/qa/102-k327.md (bloco ## Achados vazio se não houver achado); commit só dele. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k327-playwright; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit, sem rebase. Para o forge-check e o gh use o PATH normal da sessão. Até 2 suítes pesadas ao mesmo tempo na máquina: espere só se já houver 2 (pgrep -f no padrão de node vitest.mjs, bin/tsc, eslint ou playwright); vitest --maxWorkers=2. Só aprove com o CI do head concluído e verde (gh run list --branch fix/k327-playwright); se algum job falhar, reprove e diga qual. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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
- "E1.57 (node-b…" · outra
- "E1.59 (devops…" · outra
- "E1.60 (tech-l…" · outra
- "E1.61 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k327-playwright` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
