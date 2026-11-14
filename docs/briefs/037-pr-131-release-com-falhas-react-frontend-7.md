Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: volta
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E2.10
Volta-de: docs/briefs/037-pr-131-release-com-falhas-react-frontend-6.md sha256 2d5196c4c632f4eb44fdbbbba286c39d7b3c388310f95da0afa101335214dad5

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review na branch da entrega (pasta docs/reviews, arquivo 037-k126 em markdown, lido de f6b8473): o A1 abaixo vem dele, com arquivo e linha
- o parecer de QA na branch da entrega (pasta docs/qa, arquivo 037-k126 em markdown, lido de f6b8473)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1, E2, E2.10).
- (review f6b8473 A1) pendente: o A1 do review do 037 não foi corrigido; `self.postMessage(resposta)` sem catch deixa o pedido pendente para sempre se a resposta não for clonável (ver Detalhe). [web/src/data/mock/nucleoMock.worker.ts:11]
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review f6b8473 A2) nenhum teste observa o `pendentes.delete`; o mutante que o tira sobrevive (M2). [web/src/data/mock/MockFonteMetricas.ts:75] · entra
- (qa f6b8473 A1) o mutante M1 (sem `pendentes.delete` no catch) sobrevive; afirmar que o pedido não fica pendente ou renomear o teste. [web/src/data/mock/MockFonteMetricas.transporte.test.ts:180] · entra
- (E2.10, E2) Volta na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (sua; reservada a esta etapa): fora do sandbox, git fetch e git merge --no-edit origin/fix/k126-worker-mock, sem rebase; confira com git branch --show-current. O A1 é o do review do 037 com arquivo e linha: o self.postMessage(resposta) do invólucro do Worker em web/src/data/mock/nucleoMock.worker.ts perto da linha 11 precisa de try/catch que responda ao cliente um erro com o id do pedido, para a promessa do cliente rejeitar; teste no bloco do invólucro do Worker. A2 e o A1 do QA: um teste que perceba a remoção do pendentes.delete. Mutantes das guardas (restaure copiando o original); tsc -b em web/ antes do push; rode localmente só os arquivos tocados. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock. Espere o CI do head e diga o resultado. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (dono)" · outra
- "E1.2 (forge:qa-engineer)" · outra
- "E1.3 (forge:dono)" · outra
- "E1.4 (forge:devops-engineer)" · outra
- "E1.5 (forge:software-architect)" · outra
- "E2.1 (forge:qa-engineer)" · outra
- "E2.2 (forge:react-frontend)" · outra
- "E2.2b (forge:react-frontend)" · outra
- "E2.3 (forge:qa-engineer)" · outra
- "E2.3b (forge:qa-engineer)" · outra
- "E2.3c (forge:qa-engineer)" · outra
- "E2.4 (forge:tech-lead)" · outra
- "E2.4a (forge:tech-lead)" · outra
- "E2.4b (forge:tech-lead)" · outra
- "E2.5 (dono)" · outra
- "E2.5b (forge:tech-lead)" · outra
- "E2.5c (forge:qa-engineer)" · outra
- "E2.6 (forge:qa-engineer)" · outra
- "E2.6b (forge:tech-lead)" · outra
- "E2.7 (forge:tech-lead)" · outra
- "E2.8 (forge:tech-lead)" · outra
- "E2.9 (forge:devops-engineer)" · outra
- "E2.11 (tech-lead)" · outra
- "E2.12 (qa-engineer)" · outra
- "E2.13 (react-frontend)" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k126-worker-mock` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter web exec tsc -b` · espera: rc=0
- PQ-3 (cmd, do autor): `forge-check entrega 037-pr-131-release-com-falhas --branch fix/k126-worker-mock --base develop --base-sha a3ad43bd5b04171495543063a602972ab2685cbe --etapa codigo --desde 221782feaeb416f2eca3f3259204547a42494cf1` · espera: rc=0
- PQ-4 (cmd, do autor): `bin/forge-mutante --cobertura --base a3ad43bd5b04171495543063a602972ab2685cbe` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
