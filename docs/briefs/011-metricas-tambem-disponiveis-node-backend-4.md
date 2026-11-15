Agente destino: forge:node-backend
Pedido: 011-metricas-tambem-disponiveis
Tipo: codigo
Branch: fix/k086-erro-sem-payload   Base: develop   Base-sha: ec4a7995b0336257a9dd866b74d638ca29f42c51
Etapa: codigo   Cobre: E3.12

## Objetivo
O coletor nunca deixa dado de pessoa vazar por log, erro ou campo fora da lista permitida.

## Entregar
- "E3.12 (node-backend): PR 430 (K-086) DIRTY: trazer a develop de novo (entraram o K-332 e o K-324 A+B) e resolver o CHANGELOG mantendo as entradas. - E1.2/" (E3.12)
- (E3.12) Na worktree /home/rodrigoisensee/MetricasDSPD-052d (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -C k086-dev2-e312 origin/fix/k086-erro-sem-payload; confira com git branch --show-current; git merge origin/develop (sem rebase). O PR 430 está DIRTY: a develop recebeu o K-332 e o K-324 A+B. Resolva o conflito do CHANGELOG.md mantendo todas as entradas na seção certa; se houver conflito em código de outro autor, pare e relate. git diff origin/develop deve mostrar só o K-086. Commit do merge. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k086-erro-sem-payload; se recusado, git fetch e git merge --no-edit, sem rebase. Consulte o CI uma vez (gh run list --branch fix/k086-erro-sem-payload --limit 1) e diga o estado; o Jarvis acompanha. Rode localmente só os arquivos que o merge tocou. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: CHANGELOG.md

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
- "E3.11 (node-b…" · outra
- "E9.2 (dono…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k086-erro-sem-payload` igual ao head local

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
