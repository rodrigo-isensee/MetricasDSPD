Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E2.10

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.10 (react-frontend): K-126, Worker do mock: pedido pendente para sempre se o postMessage lançar, e guarda para pedido antes do iniciar (A1 e A2 do review do 037); na fix/k126-worker-mock." (E2.10)
- (E2.10, E2) (E1) nada aqui: outras etapas. K-126 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -c fix/k126-worker-mock origin/develop; confira com git branch --show-current antes de cada commit. Primeiro confira se o cartão ainda vale na develop atual (o review do 037 apontou A1 e A2 no Worker do mock: web/src/data/mock/MockFonteMetricas.ts e nucleoMock.worker.ts): A1, se o postMessage lançar, o pedido fica pendente para sempre; A2, falta guarda para pedido feito antes do iniciar. Se já estiver resolvido, pare sem commit e diga onde. Se valer, corrija rejeitando a promessa do pedido quando o postMessage lançar e recusando com erro claro o pedido antes do iniciar, sem mudar o comportamento normal; testes que provem os dois casos (MockFonteMetricas.transporte.test.ts), mutantes das guardas (restaure copiando o original), tsc -b em web/ antes do push. CHANGELOG em Corrigido. Commits pequenos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock; se recusado, git fetch e git merge --no-edit, sem rebase. Para o forge-check e o gh use o PATH normal da sessão. Até 2 suítes pesadas ao mesmo tempo (espere só se já houver 2, ou use scripts/suite-unica.sh); vitest --maxWorkers=2; a suíte inteira e o .pg ficam para o CI (decisão M8): rode localmente só os pacotes e arquivos tocados. Espere o CI do head terminar (gh run list --branch fix/k126-worker-mock) e diga o resultado de cada job. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: web/src/data/mock/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (dono…" · outra
- "E1.2 (forge:…" · outra
- "E1.3 (forge:…" · outra
- "E1.4 (forge:…" · outra
- "E1.5 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.2b (forge:react-frontend): corrigir o W037-001 (101 E2E vermelhos com o Worker) sem afrouxar teste nem limite." · etapa de outra delegação; continua no pedido
- "E2.3 (forge:…" · outra
- "E2.3b (forge:qa-engineer)" · outra
- "E2.3c (forge:qa-engineer): verificar se os 101 E2E vermelhos do PR #137 também falham na develop (794b982), com porta própria (`E2E_PORTA`) e sem preview de outra worktree; registrar no parecer de QA se são regressão do Worker ou defeito antigo." · etapa de outra delegação; continua no pedido
- "E2.4 (forge:…" · outra
- "E2.4a (forge:tech-lead): code review da branch (inclusive o que o QA acrescentar), parecer em docs com o commit do head." · etapa de outra delegação; continua no pedido
- "E2.4b (forge:tech-lead): PR para a develop (squash), com D1 e D2 listados como pendências, e merge com os checks verdes; limpeza da branch e da worktree -037 depois do merge." · etapa de outra delegação; continua no pedido
- "E2.5 (dono…" · outra
- "E2.5b (forge:tech-lead): no PR de documentação do Jarvis (branch `docs/jarvis-2026-10-20-noite`) para a develop, corrigir a linha 57 do parecer `docs/reviews/037-c6-operacional.md` (achado da conferência de 2026-10-22 15:02), revisar o diff só de documentação, abrir o PR e mesclar." · etapa de outra delegação; continua no pedido
- "E2.5c (forge:qa-engineer): parecer de QA só de documentação (`docs:check`) da branch do Jarvis, antes do merge do E2.5b." · etapa de outra delegação; continua no pedido
- "E2.6 (forge:…" · outra
- "E2.6b (forge:tech-lead): PR dos pareceres da promoção (QA e review, branch `docs/promocao-2026-10-23`) para a develop, por squash, antes do PR develop → homolog, como no pedido 023 (#115). Decisão técnica do Jarvis de 2026-10-23: o fluxo de homologação (§4, item 4) pede o parecer do QA da candidata em `docs/qa/`." · etapa de outra delegação; continua no pedido
- "E2.7 (forge:…" · outra
- "E2.8 (forge:…" · outra
- "E2.9 (forge:…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k126-worker-mock` igual ao head local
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
