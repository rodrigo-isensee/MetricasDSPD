Agente destino: forge:node-backend
Pedido: 011-metricas-tambem-disponiveis
Tipo: codigo
Branch: fix/k347-log-5xx-sem-erro-cru   Base: develop   Base-sha: 7eb8f8a54a258919ce931ab27c4b7a26a8d93d9e
Etapa: codigo   Cobre: E3.11

## Objetivo
Nenhuma rota da API grava em log valor de linha do banco num erro.

## Entregar
- "E3.11 (node-backend): K-347, o tratarErro (server/src/plataforma/erros.ts) passa a logar só tipo e código em todo 5xx e no log de resposta fora do schema, em todas as rotas, sem exceção por caminho (A3 do review e QA e A1 e A2 da segurança do K-086); na fix/k347-log-5xx-sem-erro-cru, empilhada na fix/k086-erro-sem-payload. - E1.2/" (E3.11)
- (E3.11) K-347 na worktree /home/rodrigoisensee/MetricasDSPD-052d (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -c fix/k347-log-5xx-sem-erro-cru origin/fix/k086-erro-sem-payload; confira com git branch --show-current. Hoje o tratarErro em server/src/plataforma/erros.ts loga o erro cru em 5xx e no ramo de resposta fora do schema (perto da linha 44) em todas as rotas menos o webhook; a mensagem do Postgres pode trazer valor de linha. Faça todo 5xx e o ramo fora do schema logarem só tipo e código, sem exceção por caminho; com isso a constante ROTA_WEBHOOK_BM some (resolve o A1 do review e o A2 da segurança do K-086). Teste com marcador num erro de banco numa rota qualquer (o marcador não aparece no log) e mantenha os testes do webhook; mutantes das guardas (restaure copiando o original). CHANGELOG em Corrigido. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k347-log-5xx-sem-erro-cru. Não espere o CI em laço (a cota da API do GitHub é compartilhada): consulte uma vez com gh run view e diga o estado; o Jarvis confere depois. Rode localmente só os arquivos tocados; banco local proibido. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: server/src/plataforma/erros.ts, server/tests/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E9.2 (dono…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k347-log-5xx-sem-erro-cru` igual ao head local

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
