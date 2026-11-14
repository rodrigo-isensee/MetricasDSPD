Agente destino: forge:qa-engineer
Pedido: 011-metricas-tambem-disponiveis
Tipo: qa
Branch: fix/k086-erro-sem-payload   Base: develop   Base-sha: ec4a7995b0336257a9dd866b74d638ca29f42c51
Etapa: qa   Cobre: E3.6
Revisar-sha: da85b16917f505a71d37c7148b4d3e746f840577

## Objetivo
O coletor nunca deixa dado de pessoa vazar por log, erro ou campo fora da lista permitida.

## Entregar
- "E3.6 (qa-engineer): QA do K-086, no mesmo head." (E3.6)
- (E3.6) QA do K-086 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041b (limpa; há um stash antigo, não o recupere; reservada a esta etapa), branch fix/k086-erro-sem-payload (head da85b169, sobre a develop): o coletor do BusinessMap já não levava valor de payload para log nem ctl_coleta_falha (B-4 da ADR 0020), e ganhou o teste de não vazamento por marcador; o receptor do webhook vazava (tratarErro em server/src/plataforma/erros.ts logava o erro cru em 5xx, e um erro de banco com valor do payload na mensagem ia para o log): na rota /webhooks/businessmap o log de 5xx passa a levar só tipo e código; testes de marcador em coleta-businessmap.test.ts e webhook.test.ts; CHANGELOG em Corrigido. O autor viu que as outras rotas seguem logando o erro cru em 5xx (diga se isso deve virar cartão próprio). CI do head verde (run 43633222346). Antes, fora do sandbox: git fetch; git switch --detach origin/fix/k086-erro-sem-payload. Prove com os testes de marcador, vermelho antes do verde na base para o webhook e mutantes das guardas (restaure copiando o original). Parecer em docs/qa/011-k086.md (bloco ## Achados vazio se não houver achado); commit só dele. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k086-erro-sem-payload; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit, sem rebase. Para o forge-check e o gh use o PATH normal da sessão. Rode localmente só os arquivos tocados; banco local proibido; até 2 suítes pesadas ao mesmo tempo. Só aprove com o CI do head concluído e verde. Não abra PR. Arquivos temporários só no scratchpad da sessão.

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
- "E3.7 (securi…" · outra
- "E9.2 (dono…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k086-erro-sem-payload` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
