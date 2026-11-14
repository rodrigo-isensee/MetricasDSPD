Agente destino: forge:qa-engineer
Pedido: 102-forge-0460
Tipo: qa
Branch: fix/k343-restauracao-pg   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: qa   Cobre: E1.54
Revisar-sha: 325efacf365aa0284430f47de1d9c13195c4fb87

## Objetivo
A rodada de restauração da CI espera o banco pronto de verdade antes de migrar.

## Entregar
- "E1.54 (qa-engineer): QA do K-343, no mesmo head." (E1.54)
- (E1.54, E1) (E2), (E3) e (E4) nada aqui: outras etapas. QA do K-343 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041b (limpa; há um stash antigo de outro agente, não o recupere), branch fix/k343-restauracao-pg (head 3a31f95a, sobre a develop: no workflow de restauração, arquivo restauracao.yml perto da linha 50, a espera do banco passa de pg_isready por socket em metricas_test para pg_isready -h 127.0.0.1 -U postgres -d metricas, a mesma correção do K-143; CHANGELOG; parecer de devops docs/devops/102-k343.md). Antes, fora do sandbox: git fetch; git switch --detach origin/fix/k343-restauracao-pg. Sem banco local e sem rodar o workflow, prove por leitura que a espera só passa depois do init e que a migração seguinte usa o mesmo banco; escreva como provar no próximo disparo do workflow (o que olhar no log do run). Parecer em docs/qa/102-k343.md (bloco ## Achados vazio se não houver achado); commit só dele. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k343-restauracao-pg; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit da ponta, sem rebase. Para o forge-check use o PATH normal da sessão. Não abra PR. Nada em /tmp fora do scratchpad. Banco local proibido.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assist…" · outra
- "E1.2 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (tech-l…" · outra
- "E1.5 (agile-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (node-b…" · outra
- "E1.8 (tech-l…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (devops…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (qa-eng…" · outra
- "E1.13 (tech-l…" · outra
- "E1.14 (tech-l…" · outra
- "E1.15 (devops…" · outra
- "E1.16 (tech-l…" · outra
- "E1.17 (qa-eng…" · outra
- "E1.18 (securi…" · outra
- "E1.19 (tech-l…" · outra
- "E1.20 (devops…" · outra
- "E1.21 (tech-l…" · outra
- "E1.22 (securi…" · outra
- "E1.23 (qa-eng…" · outra
- "E1.24 (devops…" · outra
- "E1.25 (tech-l…" · outra
- "E1.26 (securi…" · outra
- "E1.27 (qa-eng…" · outra
- "E1.28 (node-b…" · outra
- "E1.29 (tech-l…" · outra
- "E1.30 (qa-eng…" · outra
- "E1.31 (node-b…" · outra
- "E1.32 (tech-l…" · outra
- "E1.33 (agile-…" · outra
- "E1.34 (devops…" · outra
- "E1.35 (devops…" · outra
- "E1.36 (node-b…" · outra
- "E1.37 (devops…" · outra
- "E1.38 (devops…" · outra
- "E1.39 (node-b…" · outra
- "E1.40 (tech-l…" · outra
- "E1.41 (securi…" · outra
- "E1.42 (tech-l…" · outra
- "E1.43 (securi…" · outra
- "E1.44 (devops…" · outra
- "E1.45 (devops…" · outra
- "E1.46 (devops…" · outra
- "E1.47 (tech-l…" · outra
- "E1.48 (securi…" · outra
- "E1.49 (qa-eng…" · outra
- "E1.51 (devops…" · outra
- "E1.52 (tech-l…" · outra
- "E1.53 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k343-restauracao-pg` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
