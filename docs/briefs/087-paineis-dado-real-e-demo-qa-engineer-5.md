Agente destino: forge:qa-engineer
Pedido: 087-paineis-dado-real-e-demo
Tipo: qa
Branch: feature/087-k330-d1-comment   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: qa   Cobre: E7.4
Revisar-sha: f480e21ccaf475712a3959caacb4cd51ba32ce58

## Objetivo
QA do K-330: o comando só de leitura que conta lançamentos de horas com e sem comentário no BusinessMap, para o dono saber se os 40% não classificados do Apontamento são reais.

## Entregar
- "E7.4 (qa-engineer): QA do K-330." (E7.4)
- (E7.4, E7) QA do K-330 na worktree /home/rodrigoisensee/MetricasDSPD-052h, HEAD destacado em origin/feature/087-k330-d1-comment (f480e21c). Comando só de leitura bm:d1-comment (decisão 4a do dono): GET de /cards (uma página, só card_id, até 200) e de uma página de /loggedTime, saída JSON só com comComentario, semChave, comentarioVazio e total; erro só como código. Prove com dublê do cliente HTTP (nunca a API real; nunca leia o .env): as quatro contagens em casos de borda (lista vazia, comentário só com espaços, chave nula, item que não é objeto, card_id não inteiro), que nenhum campo do worklog (nome, e-mail, id de usuário, texto, título) aparece na saída nem no erro, que erro de rede ou HTTP sai como código fechado, e que só há GET. Mutantes nas guardas (restaure copiando o arquivo original, não por git checkout). Testes do server do arquivo e cobertura do server (vitest com --maxWorkers=2; um comando pesado por vez: pgrep -a node antes). Banco local proibido. Parecer docs/qa/087-k330.md: commit sobre o HEAD destacado e push HEAD:refs/heads/feature/087-k330-d1-comment, sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k330-d1-comment); o review grava na mesma branch: antes do commit, git fetch e, se o remoto andou, git merge --no-edit origin/feature/087-k330-d1-comment no HEAD destacado (sem rebase). Não abra PR. Nada em /tmp.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k330-d1-comment` igual ao commit do parecer
- PQ-2 (cmd, do autor): `pnpm --filter @metricas-dspd/server exec vitest run --coverage --maxWorkers=2` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
