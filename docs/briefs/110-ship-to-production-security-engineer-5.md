Agente destino: forge:security-engineer
Pedido: 110-ship-to-production
Tipo: review
Branch: feature/110-apm   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: review   Cobre: E2.34
Revisar-sha: d6e29b4b0d587f33009f5953f5f06e2070bd6ea5

## Objetivo
Portão do lote 4 (APM): revisão de segurança.

## Entregar
- "E2.34 (security-engineer): segurança do APM no mesmo head (dependência nova e configuração obrigatória)." (E2.34)
- (E2.34, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l5-apm, faça a revisão de segurança: a implementação contra cada item obrigatório do parecer prévio, a dependência e o lockfile do commit d6e29b4b (git diff ab7c0dae..d6e29b4b, só leitura) e grave o parecer em docs/security/110-apm.md da própria worktree, com o commit d6e29b4b. A mudança é o lote 4 do plano: agente elastic-apm-node 4.18.0 (versão exata) no server pela configuração obrigatória do parecer prévio docs/security/110-elastic-apm.md do repositório principal (módulo próprio de partida, só carrega com ELASTIC_APM_SERVER_URL, opções fixas, sanitizeFieldNames ampliado, filtros de erro e de span, limpeza das ELASTIC_APM_*). Ainda não há pipeline no GitDev: use a medida do assistente (/home/rodrigoisensee/pedidos-assistente/fila371-ASSISTENTE-apm-131646.txt: tsc, lint, unit 2613, cobertura de apm.ts 100%, pg 361, API sem as variáveis em /health/live e zero linhas do APM no log) e diga o que o CI deve conferir. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d378a1cb66d14fcaa05a59dedc5a15ace9388707735f97a7af99ad0feaeeeb3a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/110-apm.md`
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
