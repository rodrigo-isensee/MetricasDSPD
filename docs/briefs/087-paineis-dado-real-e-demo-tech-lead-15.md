Agente destino: forge:tech-lead
Pedido: 087-paineis-dado-real-e-demo
Tipo: review
Branch: feature/087-k215-recorte   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: review   Cobre: E3.13
Revisar-sha: 0a250dcab3bbe0a4b522322d7980798bc5d6d1ee

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.13 (tech-lead): delta do review do K-215 depois das voltas 1 e 2 (0a250dca), conferindo por inteiro CHANGELOG.md e server/tests/opcoes-recorte.test.ts, fora da lista do brief da volta 2 (extensão 2a da regra 27a)." (E3.13)
- (E3.13, E3) Delta do review do K-215 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041b (HEAD destacado; há sujeira antiga de outro agente: rode git stash -u antes e não a recupere nesta worktree, deixe o stash), branch feature/087-k215-recorte (head 0a250dca). Antes, fora do sandbox: git fetch; git switch --detach origin/feature/087-k215-recorte. Leia só forge-check parecer delta docs/reviews/087-k215.md e o diff desde dc171ab1: A1 (.pg da rota sob dspd_api), A2 (tipo do contrato), A3 (CHANGELOG), mais os achados A1 e A2 do QA. Confira por inteiro CHANGELOG.md e server/tests/opcoes-recorte.test.ts, que ficaram fora da lista do brief da volta 2 (diga em linha própria que os conferiu). Revalide o parecer em docs/reviews/087-k215.md; commit só dele. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-recorte; se recusado porque o outro portão enviou antes, git fetch e git merge --no-edit da ponta, sem rebase. Para o forge-check use o PATH normal da sessão. Só uma suíte pesada por vez (confira antes, fora do sandbox, ps -eo pid,etime,cmd); vitest --maxWorkers=2. Banco local proibido. Não abra PR. Nada em /tmp fora do scratchpad.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E3.7 (softwa…" · outra
- "E3.8 (node-b…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (qa-eng…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (ux-des…" · outra
- "E3.14 (qa-eng…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k215-recorte` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
