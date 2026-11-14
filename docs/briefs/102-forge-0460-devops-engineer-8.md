Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k327-playwright   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E1.38

## Objetivo
Decisão 2a do dono: o Playwright sobe como uma peça só (pacote, override e imagem do CI na mesma versão), para o e2e não quebrar como no PR 410.

## Entregar
- "E1.38 (devops-engineer): K-327, primeira parte: imagem mcr.microsoft.com/playwright da versão nova com digest no ci.yml e no homolog.yml e parecer de devops, na branch fix/k327-playwright; diz a versão exata ao node-backend." (E1.38)
- (E1.38, E2) K-327 (E2). (E3) Nada aqui: é o K-309, de outra delegação. Primeira parte (decisão 2a do dono: o Playwright sobe como uma peça só). Worktree /home/rodrigoisensee/MetricasDSPD-052d, branch fix/k327-playwright (da develop, só local). O PR 410 do Dependabot quebrou o e2e ao subir só o @playwright/test para 1.65.0, porque o pnpm-workspace.yaml prende playwright-core em 1.64.0 e a imagem do CI é a v1.64.0. Sua parte: escolha a versão alvo (a 1.65.x mais recente estável, ou diga por que não), troque a imagem mcr.microsoft.com/playwright para essa versão com digest fixo em .github/workflows/ci.yml e .github/workflows/homolog.yml (e em qualquer outro workflow ou Dockerfile que a use), e escreva o parecer de devops em docs/devops/102-k327.md com a versão, o digest, de onde veio e o que o node-backend precisa fazer em seguida (subir @playwright/test e o override de playwright-core para a mesma versão, com o lockfile). NÃO rode pnpm install nem mexa em package.json ou no lockfile: isso é do node-backend na etapa seguinte. Para ler o digest pode precisar de rede (mcr.microsoft.com): peça o host no comando. Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k327-playwright). Não abra PR. Nada em /tmp.
- arquivos: .github/workflows/, docs/devops/102-k327.md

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
- "E1.37 (devops…" · outra
- "E1.39 (node-b…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k327-playwright` igual ao head local
- PQ-2 (arquivo): `test -e docs/devops/102-k327.md`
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
