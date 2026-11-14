Agente destino: forge:node-backend
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: feature/087-k330-d1-comment   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E7.1

## Objetivo
Decisão 4a do dono: antes de ler os 40% de horas "não classificadas" do Apontamento como retrato, confirmar na fonte se o BusinessMap entrega o comentário dos lançamentos. O time faz um comando que só lê e só conta; o dono roda com a chave dele.

## Entregar
- "E7.1 (node-backend): K-330, comando só de leitura do D1 (uma página de worklogs da API do BusinessMap; imprime só as duas contagens), na branch feature/087-k330-d1-comment." (E7.1)
- (E7.1, E7) K-330 na worktree /home/rodrigoisensee/MetricasDSPD-052b (HEAD destacado de outro QA; crie a branch nova: git fetch e git switch -c feature/087-k330-d1-comment --no-track origin/develop, fora do sandbox; a 052b tem rascunhos antigos do 060 sem rastreio: não os toque). Decisão 4a do dono: um comando só de leitura que lê UMA página de worklogs da API do BusinessMap (o mesmo cliente HTTP e a mesma apikey do .env que a coleta usa; só GET) e imprime só duas contagens: quantos worklogs têm a chave comment com texto não vazio e quantos não têm (ausente, nula ou vazia), mais o total. Nunca imprime nem grava nome, e-mail, id de usuário, texto do comentário, título ou qualquer campo do worklog além das contagens; nada vai para o banco; erro sai como código fechado, sem eco do valor. Script em server/src/entradas/ seguindo o padrão dos outros, com entrada no package.json do server (por exemplo bm:d1-comment); diga no relatório o comando exato que o dono roda (o devops o põe no roteiro depois). Teste com dublê do cliente HTTP: as contagens e a prova de que nada além delas sai na saída (mutante que imprime um campo do worklog morre). Sem banco local. Cobertura do server 100% (vitest com --maxWorkers=2; pgrep -a node antes). Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k330-d1-comment). Não abra PR. Nada em /tmp. Não rode o comando contra a API real.
- arquivos: server/src/entradas/, server/package.json, server/tests/

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E7.2 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k330-d1-comment` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter @metricas-dspd/server exec vitest run --coverage --maxWorkers=2` · espera: rc=0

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
