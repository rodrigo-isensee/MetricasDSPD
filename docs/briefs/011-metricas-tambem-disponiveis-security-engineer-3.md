Agente destino: forge:security-engineer
Pedido: 011-metricas-tambem-disponiveis
Tipo: review
Branch: fix/k347-log-5xx-sem-erro-cru   Base: develop   Base-sha: f30d9b6ad43542af1d3c27912e8f23273576d70b
Etapa: seguranca   Cobre: E3.16
Revisar-sha: 257027f135c8dc6b97864c4e76cb8829699a0509

## Objetivo
Nenhuma rota da API grava em log valor de linha do banco num erro.

## Entregar
- "E3.16 (security-engineer): segurança do K-347 (dado de pessoa em log), no mesmo head. - E1.2/" (E3.16)
- (E3.16) Segurança do K-347 na worktree /home/rodrigoisensee/MetricasDSPD-052d (limpa; reservada): a instância anterior deixou o parecer sem achado pronto no rascunho /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/8d6fd14f-fc90-4151-b4fc-19ec09d74f34/scratchpad/011-k347.md, sem commit até o CI verde. Grave-o em docs/security/011-k347.md com a linha do CI verde, sem rever o código de novo; branch fix/k347-log-5xx-sem-erro-cru (head f762179e). O CI desse head fechou verde: run 43661010337. Antes, fora do sandbox: git fetch; git switch --detach origin/fix/k347-log-5xx-sem-erro-cru (a ponta pode ter commit de outro portão). Commit só do parecer, escrito com Write ou Edit (o hook barra parecer gravado pelo Bash). Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k347-log-5xx-sem-erro-cru; se recusado, git fetch e git merge --no-edit, sem rebase. Sem PR. Arquivos temporários só no scratchpad.

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (f…" · outra
- "E2.1 (f…" · outra
- "E2.2 (f…" · outra
- "E2.3 (f…" · outra
- "E2.4 (f…" · outra
- "E3.1 (f…" · outra
- "E3.2 (f…" · outra
- "E3.3 (n…" · outra
- "E3.4 (q…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E3.7 (s…" · outra
- "E3.8 (t…" · outra
- "E3.9 (t…" · outra
- "E3.10 (n…" · outra
- "E3.11 (n…" · outra
- "E3.12 (n…" · outra
- "E3.13 (n…" · outra
- "E3.14 (t…" · outra
- "E3.15 (q…" · outra
- "E9.2 (d…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k347-log-5xx-sem-erro-cru` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
