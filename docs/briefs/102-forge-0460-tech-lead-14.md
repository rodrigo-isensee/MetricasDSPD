Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: fix/k327-playwright   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: review   Cobre: E1.40
Revisar-sha: aa13957397beaf6848d27ae35a5e0918e7118d52

## Objetivo
Decisão 2a do dono: o Playwright sobe como uma peça só (pacote, override e imagem do CI na mesma versão), para o e2e não quebrar como no PR 410.

## Entregar
- "E1.40 (tech-lead): review do K-327 (fix/k327-playwright)." (E1.40)
- (E1.40, E2) K-327 (E2). (E3) Nada aqui: é o K-309. Review na worktree /home/rodrigoisensee/MetricasDSPD-052d, branch fix/k327-playwright (head aa139573, 3 commits sobre a develop): o devops trocou a imagem mcr.microsoft.com/playwright para v1.65.1-noble com digest nos 4 jobs dos workflows ci.yml e homolog.yml e gravou o parecer de devops (docs/devops/102-k327.md); o node-backend subiu @playwright/test para 1.65.1 exato em e2e/package.json e o override de playwright-core para 1.65.1 no pnpm-workspace.yaml, com o lockfile do pnpm. Confira que as três peças estão na mesma versão, que o lockfile só mudou o necessário, que nenhum spec depende de comportamento que mudou entre 1.64 e 1.65 (leia as notas de versão), e o A1 recomendado do devops (check que compare lockfile e tag da imagem). Só leitura; não rode o e2e inteiro (vai no CI do PR). A segurança grava na mesma branch em paralelo: antes do commit, git pull --no-rebase origin fix/k327-playwright (fora do sandbox). Parecer em docs/reviews/102-k327.md; commit só dele; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k327-playwright); se recusado, pull --no-rebase e envie de novo. Não abra PR. Nada em /tmp.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 0af45d52c02e7e511670453c977465c7c04de09b00a8a0c23e878ffe84ddd77c (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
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
- "E1.41 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k327-playwright` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
