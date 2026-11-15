Agente destino: forge:qa-engineer
Pedido: 037-pr-131-release-com-falhas
Tipo: qa
Branch: fix/037-k355-corrida-testes   Base: develop   Base-sha: ceea4b095a9d9533b37cfbb4fea2a93c3d455266
Etapa: qa   Cobre: E2.27
Revisar-sha: 28cdeb60ba75108ef5fe42d343b083dc203b5831

## Objetivo
Os testes da aba Apontamento não falham por corrida sob carga.

## Entregar
- "E2.27 (qa-engineer): QA do K-355 no mesmo head (CLAUDE.md: todo desenvolvimento passa pelo QA)." (E2.27)
- (E2.27, E2) (E1) nada aqui. QA do K-355 na worktree /home/rodrigoisensee/MetricasDSPD-052h (reservada), branch fix/037-k355-corrida-testes (ponta 28cdeb60, um commit sobre a develop). Só testes: os auxiliares pronto, aba, renderizar e esperar de web/src/features/apontamento/ passam a esperar data-estado="ok" em todos os cartões metrica-* antes de ler, porque cada cartão tem o próprio tempo mínimo de esqueleto. Confira que nenhuma asserção foi afrouxada e que nenhum código de produção mudou. Rode a pasta web/src/features/apontamento 3 vezes com --maxWorkers=1 para simular carga, e um mutante tirando a espera de um auxiliar (restaure por cópia) para ver se a falha aparece. Parecer novo em docs/qa/037-k355.md. Git fora do sandbox: git fetch; git switch --detach origin/fix/037-k355-corrida-testes. Só os testes tocados, --maxWorkers=2; sem banco nem git stash. Commit do parecer na branch e push sem -u nem force, chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/037-k355-corrida-testes; se recusado, git fetch e git merge --no-edit. Achados com no máximo 300 caracteres, em arquivo:linha. Sem PR.

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (d…" · outra
- "E1.2 (f…" · outra
- "E1.3 (f…" · outra
- "E1.4 (f…" · outra
- "E1.5 (f…" · outra
- "E2.1 (f…" · outra
- "E2.2 (f…" · outra
- "E2.2b (f…" · outra
- "E2.3 (f…" · outra
- "E2.3b (f…" · outra
- "E2.3c (f…" · outra
- "E2.4 (f…" · outra
- "E2.4a (f…" · outra
- "E2.4b (f…" · outra
- "E2.5 (d…" · outra
- "E2.5b (f…" · outra
- "E2.5c (f…" · outra
- "E2.6 (f…" · outra
- "E2.6b (f…" · outra
- "E2.7 (f…" · outra
- "E2.8 (f…" · outra
- "E2.9 (f…" · outra
- "E2.10 (r…" · outra
- "E2.11 (t…" · outra
- "E2.12 (q…" · outra
- "E2.13 (r…" · outra
- "E2.14 (t…" · outra
- "E2.15 (q…" · outra
- "E2.16 (r…" · outra
- "E2.17 (t…" · outra
- "E2.18 (q…" · outra
- "E2.19 (t…" · outra
- "E2.20 (r…" · outra
- "E2.21 (t…" · outra
- "E2.22 (r…" · outra
- "E2.23 (r…" · outra
- "E2.24 (r…" · outra
- "E2.25 (r…" · outra
- "E2.26 (t…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/qa/037-k355.md` · espera: contém 'resultado:'
- PQ-2 (push): `git ls-remote origin refs/heads/fix/037-k355-corrida-testes` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
