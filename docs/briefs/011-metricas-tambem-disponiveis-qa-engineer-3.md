Agente destino: forge:qa-engineer
Pedido: 011-metricas-tambem-disponiveis
Tipo: qa
Branch: fix/k347-log-5xx-sem-erro-cru   Base: develop   Base-sha: f30d9b6ad43542af1d3c27912e8f23273576d70b
Etapa: qa   Cobre: E3.15
Revisar-sha: 257027f135c8dc6b97864c4e76cb8829699a0509

## Objetivo
Nenhuma rota da API grava em log valor de linha do banco num erro.

## Entregar
- "E3.15 (qa-engineer): QA do K-347, no mesmo head." (E3.15)
- (E3.15) QA do K-347 na worktree /home/rodrigoisensee/MetricasDSPD-052f (limpa; reservada a esta etapa), branch fix/k347-log-5xx-sem-erro-cru (head fbb90d95; meça só o diff de origin/fix/k086-erro-sem-payload até o head: server/src/plataforma/erros.ts, server/tests/erros-log-5xx.test.ts e uma linha no CHANGELOG). O que muda: todo 5xx e o ramo de resposta fora do schema do tratarErro logam só tipo e código, em todas as rotas, sem a constante ROTA_WEBHOOK_BM (A3 do review e do QA e A1 e A2 da segurança do K-086); teste com marcador num erro de banco numa rota qualquer, no fora do schema e no webhook. Nota do PR: um expect de erros-log-5xx.test.ts perto da linha 45 pode passar sempre; confira. Antes, fora do sandbox: git fetch; git switch --detach origin/fix/k347-log-5xx-sem-erro-cru. CI do head: consulte uma vez (gh run list --branch fix/k347-log-5xx-sem-erro-cru --limit 1) e só aprove se estiver concluído e verde; se ainda rodar, diga isso. Prove com o teste de marcador, vermelho antes do verde na base (o erros.ts do K-086) e mutantes das guardas (restaure copiando o original). Parecer em docs/qa/011-k347.md (bloco ## Achados vazio se não houver achado). Commit só do parecer (edite com Write ou Edit). Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k347-log-5xx-sem-erro-cru; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit, sem rebase. Rode só os arquivos tocados; banco local proibido. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E3.1 (forge:…" · outra
- "E3.2 (forge:…" · outra
- "E3.3 (node-b…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (tech-l…" · outra
- "E3.6 (qa-eng…" · outra
- "E3.7 (securi…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (node-b…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (node-b…" · outra
- "E3.13 (node-b…" · outra
- "E3.14 (tech-l…" · outra
- "E3.16 (securi…" · outra
- "E9.2 (dono…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k347-log-5xx-sem-erro-cru` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
