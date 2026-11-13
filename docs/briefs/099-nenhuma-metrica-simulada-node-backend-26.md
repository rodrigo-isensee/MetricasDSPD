Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-d3b-dia-528   Base: develop   Base-sha: 4c4a7a33eabcd9559a844bd12c4b517fb50655d9
Etapa: codigo   Cobre: E3.111

## Objetivo
PR 371 (D3b, feature/099-d3b-dia-528, head deffa9b3) ficou com conflito depois que o PR 370 (D9, S12 real só com o volume, exceção de SLA nula com nota) entrou na develop. git merge-tree aponta conflito de conteúdo em docs/contratos/metricas/S12.md e server/src/modulos/metricas/servico.ts; openapi.json, data-model.md, schemas.ts, ramos.test.tsx e sustentacao.tsx juntam sozinhos. O ruleset da develop exige a branch em dia; o update-branch do GitHub recusou pelos conflitos.

## Entregar
- "E3.111 (node…" (E3.111)
- (E3.111) Na worktree /tmp/claude-1000/wt-d3b: git fetch origin, git merge --ff-only origin/feature/099-d3b-dia-528 (até deffa9b3) e git merge origin/develop (merge commit, sem rebase). Resolva os dois conflitos preservando os dois comportamentos: o do D9 (S12 real só com o volume, exceção de SLA nula com a nota excecao-sla-s12-sem-fonte) e o do D3b (dia útil de 528 min da Sustentação, horasPorDiaUtil no S1). Confira também os arquivos que juntaram sozinhos (schemas.ts, openapi.json, sustentacao.tsx, ramos.test.tsx). Rode, um por vez: os testes do server de metricas e do S12 e S1, o vitest da web de complementares e sustentacao com --maxWorkers=2, e scripts/lint-alterados.sh e scripts/typecheck-alterados.sh via bash. Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Se o push for recusado por não ser avanço: git fetch origin e git merge origin/feature/099-d3b-dia-528, e envie de novo (nunca rebase de merge, amend, reset nem force). Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d3b-dia-528; sem push -u, checkout -b nem git config. O push precisa do host github.com liberado; o git na worktree pode precisar rodar fora do sandbox (índice só leitura).
- (E1) (E2) (E4) Nada aqui.
- arquivos: docs/contratos/metricas/, server/src/modulos/metricas/, packages/contratos/src/, docs/api/, web/src/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até c7689a9d8a67de0288e445680c00e244de1aec28f45edf2d7fff3da49bcc8d4a (37 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0026, ADR 0028, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra delegação
- "E2.1 (react-…" · outra delegação
- "E2.2 (softwa…" · outra delegação
- "E2.3 (tech-l…" · outra delegação
- "E2.4 (qa-eng…" · outra delegação
- "E2.5 (tech-l…" · outra delegação
- "E2.6 (react-…" · outra delegação
- "E2.7 (tech-l…" · outra delegação
- "E2.8 (qa-eng…" · outra delegação
- "E2.9 (tech-l…" · outra delegação
- "E2.10 (react…" · outra delegação
- "E2.11 (node-…" · outra delegação
- "E2.12 (tech-…" · outra delegação
- "E2.13 (qa-en…" · outra delegação
- "E2.14 (tech-…" · outra delegação
- "E2.15 (react…" · outra delegação
- "E2.16 (ux-de…" · outra delegação
- "E2.17 (ux-de…" · outra delegação
- "E2.18 (react…" · outra delegação
- "E2.19 (ux-de…" · outra delegação
- "E2.20 (react…" · outra delegação
- "E2.21 (secur…" · outra delegação
- "E2.22 (ux-de…" · outra delegação
- "E2.23 (ux-de…" · outra delegação
- "E2.24 (ux-de…" · outra delegação
- "E3.1 (devops…" · outra delegação
- "E3.2 (securi…" · outra delegação
- "E3.3 (tech-l…" · outra delegação
- "E3.4 (qa-eng…" · outra delegação
- "E3.5 (devops…" · outra delegação
- "E3.6 (securi…" · outra delegação
- "E3.7 (qa-eng…" · outra delegação
- "E3.8 (tech-l…" · outra delegação
- "E3.9 (devops…" · outra delegação
- "E3.10 (qa-en…" · outra delegação
- "E3.11 (qa-en…" · outra delegação
- "E3.12 (react…" · outra delegação
- "E3.13 (react…" · outra delegação
- "E3.14 (react…" · outra delegação
- "E3.15 (node-…" · outra delegação
- "E3.16 (softw…" · outra delegação
- "E3.17 (softw…" · outra delegação
- "E3.18 (react…" · outra delegação
- "E3.19 (node-…" · outra delegação
- "E3.20 (node-…" · outra delegação
- "E3.21 (softw…" · outra delegação
- "E3.22 (qa-en…" · outra delegação
- "E3.23 (softw…" · outra delegação
- "E3.24 (devop…" · outra delegação
- "E3.25 (node-…" · outra delegação
- "E3.26 (ux-de…" · outra delegação
- "E3.27 (tech-…" · outra delegação
- "E3.28 (tech-…" · outra delegação
- "E3.29 (tech-…" · outra delegação
- "E3.30 (qa-en…" · outra delegação
- "E3.31 (secur…" · outra delegação
- "E3.32 (node-…" · outra delegação
- "E3.33 (node-…" · outra delegação
- "E3.34 (qa-en…" · outra delegação
- "E3.35 (tech-…" · outra delegação
- "E3.36 (secur…" · outra delegação
- "E3.37 (tech-…" · outra delegação
- "E3.38 (qa-en…" · outra delegação
- "E3.39 (secur…" · outra delegação
- "E3.40 (tech-…" · outra delegação
- "E3.41 (qa-en…" · outra delegação
- "E3.42 (tech-…" · outra delegação
- "E3.43 (node-…" · outra delegação
- "E3.44 (tech-…" · outra delegação
- "E3.45 (qa-en…" · outra delegação
- "E3.46 (react…" · outra delegação
- "E3.47 (tech-…" · outra delegação
- "E3.48 (qa-en…" · outra delegação
- "E3.49 (tech-…" · outra delegação
- "E3.50 (node-…" · outra delegação
- "E3.51 (tech-…" · outra delegação
- "E3.52 (node-…" · outra delegação
- "E3.53 (tech-…" · outra delegação
- "E3.54 (qa-en…" · outra delegação
- "E3.55 (tech-…" · outra delegação
- "E3.56 (softw…" · outra delegação
- "E3.57 (node-…" · outra delegação
- "E3.58 (node-…" · outra delegação
- "E3.59 (react…" · outra delegação
- "E3.60 (node-…" · outra delegação
- "E3.61 (node-…" · outra delegação
- "E3.62 (node-…" · outra delegação
- "E3.63 (tech-…" · outra delegação
- "E3.64 (qa-en…" · outra delegação
- "E3.65 (secur…" · outra delegação
- "E3.66 (tech-…" · outra delegação
- "E3.67 (tech-…" · outra delegação
- "E3.68 (qa-en…" · outra delegação
- "E3.69 (node-…" · outra delegação
- "E3.70 (qa-en…" · outra delegação
- "E3.71 (react…" · outra delegação
- "E3.72 (node-…" · outra delegação
- "E3.73 (tech-…" · outra delegação
- "E3.74 (qa-en…" · outra delegação
- "E3.75 (ux-de…" · outra delegação
- "E3.76 (secur…" · outra delegação
- "E3.77 (ux-de…" · outra delegação
- "E3.78 (tech-…" · outra delegação
- "E3.79 (qa-en…" · outra delegação
- "E3.80 (tech-…" · outra delegação
- "E3.81 (qa-en…" · outra delegação
- "E3.82 (react…" · outra delegação
- "E3.83 (tech-…" · outra delegação
- "E3.84 (react…" · outra delegação
- "E3.85 (tech-…" · outra delegação
- "E3.86 (qa-en…" · outra delegação
- "E3.87 (ux-de…" · outra delegação
- "E3.88 (tech-…" · outra delegação
- "E3.89 (tech-…" · outra delegação
- "E3.90 (tech-…" · outra delegação
- "E3.91 (qa-en…" · outra delegação
- "E3.92 (tech-…" · outra delegação
- "E3.93 (node-…" · outra delegação
- "E3.94 (tech-…" · outra delegação
- "E3.95 (qa-en…" · outra delegação
- "E3.96 (tech-…" · outra delegação
- "E3.97 (qa-en…" · outra delegação
- "E3.98 (ux-de…" · outra delegação
- "E3.99 (node-…" · outra delegação
- "E3.100 (qa-e…" · outra delegação
- "E3.101 (tech…" · outra delegação
- "E3.102 (soft…" · outra delegação
- "E3.103 (reac…" · outra delegação
- "E3.104 (reac…" · outra delegação
- "E3.105 (tech…" · outra delegação
- "E3.106 (qa-e…" · outra delegação
- "E3.107 (tech…" · outra delegação
- "E3.108 (qa-e…" · outra delegação
- "E3.109 (assi…" · outra delegação
- "E3.110 (agil…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d3b-dia-528` igual ao head local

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
