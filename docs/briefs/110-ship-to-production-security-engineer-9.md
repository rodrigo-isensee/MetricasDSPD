Agente destino: forge:security-engineer
Pedido: 110-ship-to-production
Tipo: review
Branch: feature/110-l3-pacotes   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: review   Cobre: E2.52
Revisar-sha: 26eb28520b5b73571ab8de7a154be831994a2ee2

## Objetivo
Portão dos pacotes da biblioteca: security-engineer.

## Entregar
- "E2.52 (security-engineer): segurança dos pacotes no mesmo head (pacotes públicos, ADR 0020, nada do coletor no .tgz)." (E2.52)
- (E2.52, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3, faça o revisão de segurança (pacotes públicos no registro, nada do coletor nem de pessoa no .tgz, ADR 0020) do commit 26eb2852 (git diff ab7c0dae..26eb2852, só leitura) e grave o parecer em docs/security/110-l3-pacotes.md da própria worktree, com o commit 26eb2852. O lote empacota contratos, metricas e mock em JS e .d.ts (tsconfig.build.json por pacote, packages/empacotar.mjs, provar-empacotado.mjs, packages/tsconfig.json, eslint.config.js), tira o private dos 3 package.json por ordem do dono e deixa o coletor fora do pacote pela ADR 0020 (exclude no build de metricas, sem o nome no package.json). Referências no repositório principal: docs/architecture/110-divisao-repositorios.md, ADR 0034 e o roteiro docs/architecture/110-prova-passo2-pacotes.md. A prova: as rodadas anteriores deram oráculo igual (web 119 arquivos e 1928 testes, os três hashes da base mock iguais); esta versão foi enviada por ordem do dono sem rodar de novo o pnpm run pronto (os 3 testes da ADR 0020 em src/coletor/*.test.ts). Diga o que o CI e o assistente ainda precisam rodar. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 62677c6993696879eabfa14a51068b62ff2b441d09de2d2524a7be9ab24525f5 (12 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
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
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/110-l3-pacotes.md`
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
