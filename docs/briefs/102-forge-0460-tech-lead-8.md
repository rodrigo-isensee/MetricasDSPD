Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: fix/k319-lint-nao-ascii   Base: develop   Base-sha: acf421e86314cce922a26cc89717d41559909311
Etapa: review   Cobre: E1.16
Revisar-sha: c316e6900edbf93765f49c4b594493613813d2d9

## Objetivo
Code review do K-319: os scripts de lint e typecheck dos arquivos alterados aceitam nome não ASCII e têm teste do ramo sem merge-base.

## Entregar
- "E1.16 (tech-…" (E1.16)
- (E1.16) Review do diff de fix/k319-lint-nao-ascii contra a develop (head 4c1c0b06, código em c316e690) na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041: core.quotePath=false nas listagens, casos novos 3f, 3g, 8c e 8d, repositórios descartáveis sob node_modules/.cache. Rode os dois testes e o pre-push.test.sh com o PATH do nvm. Confira o CI do head pelos check-runs do commit. Parecer de review conforme o forge-check, commit só dele e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k319-lint-nao-ascii). Não abra PR. Um pesado por vez na máquina (pgrep -a node), nada em /tmp.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.17 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k319-lint-nao-ascii` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
