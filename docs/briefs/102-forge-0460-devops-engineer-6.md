Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k328-deps-dev   Base: develop   Base-sha: 09c8d26919018b74d6a65d12a2aa0962a29d8e49
Etapa: codigo   Cobre: E1.35

## Objetivo
Decisão 2a do dono: as atualizações de desenvolvimento boas do PR 410 voltam num PR próprio, sem o Playwright (que sobe com a imagem no K-327), e os dois alertas de vulnerabilidade média do GitHub são corrigidos.

## Entregar
- "E1.35 (devops-engineer): K-328, decisão 2a do dono: as 7 atualizações de desenvolvimento do PR 410 sem o @playwright/test e os alertas minimatch e glob, na branch fix/k328-deps-dev da develop." (E1.35)
- (E1.35, E2) K-328 na worktree /home/rodrigoisensee/MetricasDSPD-052b, branch fix/k328-deps-dev (da develop 61286dac, só local). Decisão 2a do dono: refazer as 7 atualizações de desenvolvimento do PR 410 do Dependabot, sem o @playwright/test: typescript-eslint 8.72.2, @tailwindcss/vite 4.3.5, @testing-library/user-event 14.6.9, @vitejs/plugin-react 6.3.0, jsdom 31.0.0 (major: leia as notas de quebra e diga), tailwindcss 4.3.5 e vite 8.3.8. E corrigir os dois alertas médios do Dependabot: minimatch para 11.0.1 ou mais e glob para 14.0.2 ou mais (diga de qual pacote vêm; se for transitivo, override no pnpm-workspace.yaml só se a cadeia não subir sozinha). Lockfile pelo pnpm, sem editar à mão; pnpm install pode pedir TTY: use CI=true. Nada de Playwright, imagem nem .github (K-327 é outro cartão). Rode o pronto da raiz uma vez (pnpm run pronto: é o comando pesado da máquina; pgrep -a node antes e espere se houver eslint, vitest, tsc ou playwright). Parecer de devops em docs/devops/102-k328.md (o que subiu, quebras do jsdom 31, origem e correção dos alertas). Commits pequenos; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k328-deps-dev). Não abra PR. Nada em /tmp. A segurança revisa depois (lockfile).
- arquivos: package.json, web/package.json, e2e/package.json, server/package.json, packages/, pnpm-lock.yaml, pnpm-workspace.yaml, docs/devops/102-k328.md

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 22abbebcef7ba928402096fa5cdd06ff0e8bbe0089b9ae57ec75ce54fbd7dcd3 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k328-deps-dev` igual ao head local
- PQ-2 (cmd, do autor): `pnpm run pronto` · espera: rc=0
- PQ-3 (cmd, do autor): `pnpm why minimatch glob -r` · espera: rc=0
- PQ-4 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/k328-deps-dev --etapa codigo` · espera: rc=0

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
