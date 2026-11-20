Agente destino: forge:tech-lead
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: fix/098-k439-sql-por-migracao   Base: develop   Base-sha: abafe76728a42a81edd55e37c53375415c359434
Etapa: review   Cobre: E1.45
Revisar-sha: d38b39f0e237047afd897654a2143cc5b8899a36

## Objetivo
Review do K-439.

## Entregar
- "E1.45 (tech-lead): review do K-439." (E1.45)
- (E1.45, E2) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k439-sql-migracao (branch fix/098-k439-sql-por-migracao, empilhada no B1), revise o diff contra o B1 (git diff a5f8a5ff HEAD, só leitura; o commit pode ainda não existir, então use git diff HEAD). A mudança está em server/tests/migracoes.estatico.test.ts, no describe SQL de implantação: todo server/migrations/NNNN_*.ts exige um deploy/sql com o mesmo nome; o consolidado.sql registra todas as migrações no formato de scripts/gerar-sql-migracoes.mjs; e há o mapa SEM_SQL_DE_IMPLANTACAO de exceções, vazio, com teste. Confira que o teste pega a falta que passou na E1.43 e que não quebra quando a 0043, reservada e sem arquivo, continua vaga. Grave docs/reviews/098-k439-sql-por-migracao.md na worktree. Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.45` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023, ADR 0035
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E1.46 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-k439-sql-por-migracao` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
