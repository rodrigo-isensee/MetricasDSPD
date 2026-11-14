Agente destino: forge:qa-engineer
Pedido: 104-release-2026-11-14
Tipo: qa
Branch: docs/104-release   Base: develop   Base-sha: 09c8d26919018b74d6a65d12a2aa0962a29d8e49
Etapa: qa   Cobre: E1.3
Revisar-sha: d4522fe31012a8522ade2506cf3d431b106f83a7

## Objetivo
Release 104 até a main, autorizada pelo dono. Os PRs 411 (bibliotecas de produção) e 412 (teste do server) entraram na develop depois do QA da release; falta o QA na ponta nova, que é a que vai para a homolog e a main.

## Entregar
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/104-release." (E1.3)
- (E1.3, E2) QA da release (E2), delta. (E3) Nada aqui: as ações do dono estão no CHANGELOG. Seu parecer aprovou a develop 61286dac; depois entraram o PR 411 (mariadb 3.5.5, driver do MySQL do Acelerato, e @tanstack/react-query 5.107.1) e o PR 412 (K-326, só teste do server). Worktree /home/rodrigoisensee/MetricasDSPD-052d, HEAD destacado na ponta da origin/develop (confira com git rev-parse HEAD origin/develop). Rode da raiz pnpm run pronto (CI=true pnpm install --frozen-lockfile antes, porque o lockfile mudou; é o comando pesado da máquina: pgrep -a node antes e espere se houver eslint, vitest, tsc ou playwright de outro agente). Banco local proibido: a prova do driver mariadb e do e2e é o CI do PR 411 e o da develop nesse head (gh pr checks 411; gh run list --branch develop). Amostre o uso do react-query na web (consultas, erro, recarregar) e do mariadb no coletor do Acelerato (conexão só de leitura). Acrescente a seção Delta em docs/qa/104-release.md com o head novo e o resultado. Grave pela worktree /home/rodrigoisensee/MetricasDSPD-052c, só no fim: git -C nela pull --no-rebase origin docs/104-release, commit só do parecer, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release); se recusado, pull --no-rebase e envie de novo. Não abra PR nem mescle. Nada em /tmp.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local da worktree 052c
- PQ-2 (cmd, do autor): `pnpm run pronto` · espera: rc=0
- PQ-3 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
