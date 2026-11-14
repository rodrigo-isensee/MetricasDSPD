Agente destino: forge:qa-engineer
Pedido: 104-release-2026-11-14
Tipo: qa
Branch: docs/104-release   Base: develop   Base-sha: b544000dd65bf6df1f1c840602c29743e69138e8
Etapa: qa   Cobre: E1.3
Revisar-sha: 71f9ff8ef7c9e5075e623966806b0cb7b8f315b2

## Objetivo
Release 104 até a main, autorizada pelo dono (ordem no pedido 104). Review e segurança já aprovaram a release; falta o QA na ponta da develop, que é o que vai para a homolog e a main.

## Entregar
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/104-release." (E1.3)
- (E1.3, E2) QA da release (E2). (E3) Nada aqui: as ações do dono estão no CHANGELOG. QA da release 104 sobre a ponta da origin/develop (o PR 402, K-295, já entrou; 412 e o lote K-236/K-243 NÃO entram). Worktree /home/rodrigoisensee/MetricasDSPD-052d, HEAD destacado na ponta da origin/develop: confira com git rev-parse HEAD origin/develop e, se a develop andou, avise no relatório em vez de trocar. Rode da raiz pnpm install --frozen-lockfile se preciso e depois pnpm run pronto (é o único comando pesado da máquina agora: antes dele, pgrep -a node e espere se houver eslint, vitest, tsc ou playwright de outro agente; vitest com --maxWorkers=2 se rodar à parte). Banco local proibido: a prova de banco e do e2e é o CI da develop nesse head (gh run list --branch develop) e o job banco. Amostre por risco as mudanças desde a main (git diff origin/main...origin/develop): migração 0037, contratos do O17 e do K-287, filtros do K-295, recolher L8a/L8b; regras invioláveis do CLAUDE.md (nada de métrica individual, BM e AC nunca juntos, abaixo de 20 itens não publica). Parecer em docs/qa/104-release.md com o head testado e o resultado do pronto. Grave o parecer na branch docs/104-release pela worktree /home/rodrigoisensee/MetricasDSPD-052c, só no fim: git -C nela pull --no-rebase origin docs/104-release, commit só do parecer, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release); se o push for recusado porque o remoto andou, pull --no-rebase e envie de novo (o tech-lead e a segurança gravam outros arquivos nela). Não abra PR nem mescle. Nada em /tmp.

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
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra main) na branch docs/104-release (worktree /home/rodrigoisensee/MetricasDSPD-052c), com as ações do dono na base real em ordem." · etapa de outra delegação; continua no pedido
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/104-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/104-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit; ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local da worktree 052c
- PQ-2 (cmd, do autor): `pnpm run pronto` · espera: rc=0
- PQ-3 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
