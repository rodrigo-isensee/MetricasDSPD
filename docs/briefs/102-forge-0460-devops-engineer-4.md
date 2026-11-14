Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k322-pre-push-nomes   Base: develop   Base-sha: 7cb86b2690418692de0ad605a4c7b17072e29161
Etapa: codigo   Cobre: E1.24

## Objetivo
K-322: endurecer os scripts do pre-push depois do K-319, com as recomendações da segurança e do QA do K-319.

## Entregar
- "E1.24 (devop…" (E1.24)
- (E1.24) Na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (branch fix/k322-pre-push-nomes, em 7cb86b26 = develop com o K-319; tem node_modules): em scripts/lint-alterados.sh, -- antes da lista de arquivos no eslint (nome começando por traço); nos dois scripts (lint e typecheck), listagem com -z e leitura por NUL (read -r -d) para nome com quebra de linha, aspas ou barra não dar falso verde; nos dois testes, unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE no começo, como em scripts/pre-push.test.sh; no typecheck-alterados.test.sh, caso de .ts acentuado não rastreado em server/ (mata o mutante do ls-files). Veja os pareceres de segurança e de QA do K-319 (docs/security e docs/qa 102-k319-lint-nao-ascii.md). Rode os três testes com o PATH do nvm e mate à mão um mutante de cada mudança. O hook de pre-push do usuário (pasta githooks) não entra. Parecer de devops em docs/devops/ conforme o forge-check. Commit e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k322-pre-push-nomes). Repositórios descartáveis só sob node_modules/.cache, nada em /tmp.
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
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.17 …" · outra
- "E1.18 …" · outra
- "E1.19 …" · outra
- "E1.20 …" · outra
- "E1.21 …" · outra
- "E1.22 …" · outra
- "E1.23 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k322-pre-push-nomes` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/k322-pre-push-nomes --base develop --base-sha 7cb86b2690418692de0ad605a4c7b17072e29161 --etapa codigo` · espera: rc=0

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
