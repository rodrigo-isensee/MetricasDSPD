Agente destino: forge:security-engineer
Pedido: 110-ship-to-production
Tipo: review
Branch: feature/110-l1-env-e-docs   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: review   Cobre: E2.12
Revisar-sha: e31d20818351e17c4e61296282fdc7bcd56aa0b3

## Objetivo
segurança: segredos, valores de exemplo, logs sem conteúdo de certificado, falha na partida do lote 1 do plano 110.

## Entregar
- "E2.12 (security-engineer): segurança do lote 1 (gatilho .env.example) no mesmo head." (E2.12)
- (E2.12, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l1, faça o segurança: segredos, valores de exemplo, logs sem conteúdo de certificado, falha na partida do lote 1 (exemplos de configuração .env.example e server/.env.example, notas em docs/devops/105-implantacao-vm.md e docs/engineering/fluxo-homologacao.md) no commit e31d2081 (git diff ab7c0dae..e31d2081, só leitura) e grave o parecer em docs/security/110-l1-env-e-docs.md da própria worktree, com o commit e31d2081. Base: origin/develop ab7c0dae; plano em docs/devops/110-plano.md do repositório principal. Ainda não há pipeline no GitDev: use a medida do assistente (/home/rodrigoisensee/pedidos-assistente/fila360-ASSISTENTE-lotes-110.txt e fila363-ASSISTENTE-l2-enviado.txt) e diga o que o CI deve conferir quando existir. Nunca abra .env real; leia os .example só por git show. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até fc511f006ce69d37a9823fe85c575cc838506e46468e8ba2c1184e44fd3f19a5 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034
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
- "E2.13"
- "E2.14"
- "E2.15"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/110-l1-env-e-docs.md`
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
