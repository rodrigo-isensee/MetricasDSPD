Agente destino: forge:node-backend
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k328-deps-dev   Base: develop   Base-sha: 09c8d26919018b74d6a65d12a2aa0962a29d8e49
Etapa: codigo   Cobre: E1.36

## Objetivo
Decisão 2a do dono: as atualizações de desenvolvimento boas do PR 410 voltam num PR próprio, sem o Playwright, e os dois alertas médios do GitHub são corrigidos onde for seguro. O devops parou porque pnpm install é do papel de desenvolvimento.

## Entregar
- "E1.36 (node-backend): K-328 continuação do E1.35: pnpm install e lockfile das 7 atualizações de desenvolvimento, override do vite (tentar 8.3.8 e provar no job banco do CI; se falhar, voltar a 8.3.4 e registrar) e alertas minimatch e glob, na branch fix/k328-deps-dev." (E1.36)
- (E1.36, E2) K-328 (E2). (E3) Nada aqui: é o K-309, de outra delegação. na worktree /home/rodrigoisensee/MetricasDSPD-052b, branch fix/k328-deps-dev (base develop 09c8d269, só local). O devops deixou, sem commit, os manifestos package.json, server/package.json e web/package.json com 7 atualizações (typescript-eslint 8.72.2, @tailwindcss/vite e tailwindcss 4.3.5, @testing-library/user-event 14.6.9, @vitejs/plugin-react 6.3.0, jsdom 31.0.0, vite 8.3.8), sem o @playwright/test; o e2e/package.json não muda. Antes, traga a develop por merge (git merge origin/develop, sem rebase; ela pode estar congelada até a release 104 ir à homolog). Rode CI=true pnpm install para gerar o lockfile (sem editar à mão). Vite: o pnpm-workspace.yaml fixa vite 8.3.4 por override (K-182, o 8.3.5 quebrava o test:pg); tente subir o override para 8.3.8, e o job banco do CI decide (banco local proibido); se o CI quebrar, volte o override a 8.3.4 e registre. jsdom 31 é major: leia as notas de quebra. Alertas do Dependabot: minimatch abaixo de 11.0.1 vem da cadeia eslint e typescript-eslint; glob abaixo de 14.0.2 vem de node-pg-migrate 9 (produção), rimraf 3, chrome-launcher e @lhci/cli. Suba pela cadeia quando der; override de major só em ferramenta de desenvolvimento; em dependência de produção (node-pg-migrate), não force: registre e deixe para a segurança decidir. Rode pnpm run pronto da raiz uma vez (comando pesado: pgrep -a node antes e espere). Commits pequenos (manifestos e lockfile; override; o que subiu, o que ficou e por quê vai no relatório e nas mensagens de commit; o parecer de devops vem depois, do devops); push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k328-deps-dev). Não abra PR. Nada em /tmp.
- arquivos: package.json, server/package.json, web/package.json, pnpm-lock.yaml, pnpm-workspace.yaml

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 0af45d52c02e7e511670453c977465c7c04de09b00a8a0c23e878ffe84ddd77c (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E1.37 (devops…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k328-deps-dev` igual ao head local
- PQ-2 (cmd, do autor): `pnpm run pronto` · espera: rc=0
- PQ-3 (cmd, do autor): `pnpm why minimatch glob -r` · espera: rc=0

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
