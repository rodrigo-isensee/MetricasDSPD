Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k343-restauracao-pg   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E1.51

## Objetivo
A rodada de restauração da CI espera o banco pronto de verdade antes de migrar.

## Entregar
- "E1.51 (devops-engineer): K-343, o workflow restauracao.yml (linha 50) tem a mesma corrida do K-143 (pg_isready por socket com o init montado, migração por TCP); na fix/k343-restauracao-pg." (E1.51)
- (E1.51, E1) (E2), (E3) e (E4) nada aqui: outras etapas. K-343 na worktree /home/rodrigoisensee/MetricasDSPD-056d (limpa, HEAD destacado; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -c fix/k343-restauracao-pg origin/develop; confira com git branch --show-current antes de cada commit. O workflow de restauração (pasta de workflows do repositório, arquivo restauracao.yml, perto da linha 50) espera o banco com docker exec pgci pg_isready -U postgres -d metricas_test, por socket, com o init montado; o passo seguinte migra por TCP. Aplique a mesma correção do K-143 (branch fix/k143-compose, ainda não na develop): checar por TCP em 127.0.0.1 no banco que a migração usa, sem aumentar tentativas como solução. Procure no mesmo diretório outros workflows com docker exec e pg_isready por socket e trate os que tiverem a mesma corrida. Valide a sintaxe com actionlint ou zizmor se existirem no PATH; senão, por leitura, e diga. Não rode banco local. Parecer de devops em docs/devops/102-k343.md; CHANGELOG em Corrigido. Commits pequenos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k343-restauracao-pg. Para o forge-check use o PATH normal da sessão. Não abra PR. Nada em /tmp fora do scratchpad.
- arquivos: .github/workflows/restauracao.yml, docs/devops/102-k343.md, CHANGELOG.md

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k343-restauracao-pg` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
