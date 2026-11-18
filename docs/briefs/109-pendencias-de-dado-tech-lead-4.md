Agente destino: forge:tech-lead
Pedido: 109-pendencias-de-dado
Tipo: review
Branch: fix/109-k416-alvo-toque   Base: develop   Base-sha: 790a136a6e73a75ee2d46a1e053b7e3f1384b435
Etapa: review   Cobre: E1.13
Revisar-sha: 910cbab7598c3c4f71fd1f2cef541fb62f94dc63

## Objetivo
Delta do review do K-416 depois da volta 2.

## Entregar
- "E1.13 (tech-lead): delta do review do K-416 depois da volta 2 (9ebb7c6e..910cbab7)." (E1.13)
- (E1.13, E5) (E1) (E2) (E3) (E4) (E6) nada aqui. (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-092, revise só o delta 9ebb7c6e..910cbab7 (git diff, só leitura): índice fixo só no Apontamento (prop fixo), Operacional e Sustentação como na develop, contra a falha do CI do #553 (/home/rodrigoisensee/pedidos-assistente/fila326-ASSISTENTE-k416-ci.txt) e a medida (/home/rodrigoisensee/pedidos-assistente/fila-assistente-k416-081008.txt: vitest 7/7, tsc ok, e2e 71/71). Grave docs/reviews/109-k416-alvo-toque-r4.md na worktree com o commit 910cbab7 e o veredito. Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox. Classe T. Sem commit.

## Ler
- comece por `forge-check proximo 109-pendencias-de-dado` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/109-pendencias-de-dado.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 109-pendencias-de-dado até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/109-pendencias-de-dado.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.5"
- "E1.6"
- "E1.7"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"
- "E1.12"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/reviews/109-k416-alvo-toque-r4.md`
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
