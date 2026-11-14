Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: docs/k309-pre-push-proposto   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.37

## Objetivo
Decisão 5a do dono: a trava de envio do repositório ganha a política de refs e a recusa de envio que reescreve história, do modelo do Forge 0.46.0. O arquivo é do dono; o time entrega a proposta pronta e testada num documento para ele aplicar.

## Entregar
- "E1.37 (devops-engineer): K-309, proposta do .githooks/pre-push com política de refs e recusa de não fast-forward, arquivo proposto e roteiro de teste em docs/devops, na branch docs/k309-pre-push-proposto." (E1.37)
- (E1.37, E3) K-309 (E3). (E2) Nada aqui: é o K-328, de outra delegação. na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041, branch docs/k309-pre-push-proposto (da develop, só local). O arquivo .githooks/pre-push é do dono: você NÃO o altera. Escreva a proposta num documento: docs/devops/102-k309-pre-push-proposto.md, com (1) o arquivo pre-push proposto inteiro, num bloco de código, que mantém tudo o que o atual faz (bloqueio da main, lint dos alterados do K-317 e K-322) e acrescenta a política de refs do modelo do Forge 0.46.0 (PREPUSH-REFS: só feature/*, fix/*, docs/*, chore/*, develop e homolog; nunca main) e a recusa de envio que não é fast-forward; (2) o roteiro de teste com os casos (a proposta perdida tinha 11; refaça e diga quais), cada um com o comando e o resultado esperado; (3) o comando único que o dono roda para aplicar e o de voltar atrás. Leia o .githooks/pre-push atual, o scripts/pre-push.test.sh e o modelo do Forge (em /home/rodrigoisensee/.claude/plugins/cache/forge/forge/0.46.0, procure pre-push). Valide a proposta numa cópia fora do repositório (no seu TMPDIR do sandbox, nunca em /tmp nem em .githooks). Commit só do documento; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/k309-pre-push-proposto). Nada pesado. Não abra PR.
- arquivos: docs/devops/102-k309-pre-push-proposto.md

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 0af45d52c02e7e511670453c977465c7c04de09b00a8a0c23e878ffe84ddd77c (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/k309-pre-push-proposto` igual ao head local
- PQ-2 (arquivo): `test -e docs/devops/102-k309-pre-push-proposto.md`
- PQ-3 (cmd): `forge-check docs` · espera: rc=0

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
