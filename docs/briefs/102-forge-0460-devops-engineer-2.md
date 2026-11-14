Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k319-lint-nao-ascii   Base: develop   Base-sha: acf421e86314cce922a26cc89717d41559909311
Etapa: codigo   Cobre: E1.15

## Objetivo
K-319: os scripts de lint e typecheck dos arquivos alterados passam a aceitar nome de arquivo não ASCII (hoje o git cita o caminho em octal e o eslint cai num falso vermelho) e ganham teste do ramo sem merge-base.

## Entregar
- "E1.15 (devop…" (E1.15)
- (E1.15) Na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (branch fix/k319-lint-nao-ascii, em acf421e8 = develop com o K-317; tem node_modules): em scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, liste os arquivos sem a citação em octal (git -c core.quotePath=false ou -z com leitura por NUL) para que caminho com acento case com server/* e chegue inteiro ao eslint (K317-001, parecer de QA do K-317 em docs/qa/102-k317-prepush.md e o bug em docs/qa/bugs/). Acrescente aos testes dos dois scripts (scripts/lint-alterados.test.sh e scripts/typecheck-alterados.test.sh) um caso com arquivo de nome acentuado e um caso de branch órfã (git switch --orphan) que prova a guarda sem merge-base (A1 do review do K-317). Rode os dois testes e o scripts/pre-push.test.sh. O hook de pre-push do usuário (pasta githooks) não entra: é do dono. Commit e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k319-lint-nao-ascii). Parecer de devops em docs/devops/ conforme o forge-check. Repositórios descartáveis dos testes só sob node_modules/.cache, nada em /tmp. Um pesado por vez na máquina (pgrep -a node).
- arquivos: scripts/, docs/devops/

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k319-lint-nao-ascii` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/k319-lint-nao-ascii --base develop --base-sha acf421e86314cce922a26cc89717d41559909311 --etapa codigo` · espera: rc=0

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
