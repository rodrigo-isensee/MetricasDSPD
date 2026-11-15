Agente destino: forge:qa-engineer
Pedido: 037-pr-131-release-com-falhas
Tipo: qa
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: qa   Cobre: E2.18
Revisar-sha: 27a231653d02eecc401682455209ad8212532514

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.18 (qa-engineer): delta do QA do K-126 depois da volta 2 (d689264f, CI verde)." (E2.18)
- (E2.18, E2) Delta do QA do K-126 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (limpa; reservada a esta etapa), branch fix/k126-worker-mock (head d689264f: a volta 2 acrescentou o teste do valor que não é Error no invólucro do Worker, e nucleoMock.worker.ts ficou com 100% de branches; CI do head d689264f concluído em success, o Jarvis conferiu). Antes, fora do sandbox: git fetch; git switch --detach origin/fix/k126-worker-mock. Leia forge-check parecer delta do seu parecer e o diff desde ele; rode só o arquivo de teste tocado. Revalide o parecer (commit só dele). Parecer: docs/qa/037-k126.md (bloco ## Achados vazio se não sobrar achado). Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock; se recusado porque outro agente enviou antes, git fetch e git merge --no-edit, sem rebase. Não espere o CI em laço (a cota da API do GitHub é compartilhada): consulte uma vez com gh run view e diga o estado; o Jarvis confere depois. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (dono…" · outra
- "E1.2 (forge:…" · outra
- "E1.3 (forge:…" · outra
- "E1.4 (forge:…" · outra
- "E1.5 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.2b (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.3b (forge:…" · outra
- "E2.3c (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E2.4a (forge:…" · outra
- "E2.4b (forge:…" · outra
- "E2.5 (dono…" · outra
- "E2.5b (forge:…" · outra
- "E2.5c (forge:…" · outra
- "E2.6 (forge:…" · outra
- "E2.6b (forge:…" · outra
- "E2.7 (forge:…" · outra
- "E2.8 (forge:…" · outra
- "E2.9 (forge:…" · outra
- "E2.10 (react-…" · outra
- "E2.11 (tech-l…" · outra
- "E2.12 (qa-eng…" · outra
- "E2.13 (react-…" · outra
- "E2.14 (tech-l…" · outra
- "E2.15 (qa-eng…" · outra
- "E2.16 (react-…" · outra
- "E2.17 (tech-l…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k126-worker-mock` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
