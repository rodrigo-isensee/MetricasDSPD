Agente destino: forge:qa-engineer
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: chore/k346-pareceres-qa   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E1.56

## Objetivo
A conferência de documentos volta a dar verde, para toda prova de documento valer.

## Entregar
- "E1.56 (qa-engineer): K-346 parte de QA: os 9 pareceres antigos de QA que o forge-check docs reprova (frontmatter ausente e Achados fora do formato) ganham a forma aceita, sem mudar veredito nem conteúdo; na chore/k346-pareceres-qa." (E1.56)
- (E1.56, E1) (E2) e (E3) nada aqui: outras etapas. K-346 parte de QA na worktree /home/rodrigoisensee/MetricasDSPD-056 (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --detach origin/develop; git switch --no-track -c chore/k346-pareceres-qa; confira com git branch --show-current antes de cada commit. O forge-check docs reprova 9 pareceres antigos de QA: sem frontmatter (011-back-plano, acabamento-ux, env-pesquisa, f4-medicao, front-via-api, intensivo-filtros, k101-rodada-noturna-2026-10-15, sustentacao-no-operacional-plano) e o bloco Achados fora do formato (043-f22-release). Dê a cada um a forma aceita pelo forge-check docs (frontmatter conforme ADR-0004 com os dados que o próprio arquivo e o git log dele dão: pedido, branch, commit, data, veredito; o que não der para saber, diga no relatório e use o valor que a ferramenta aceita para parecer histórico, se houver), sem mudar veredito, achados nem conteúdo. Edite com Edit ou Write. Ao fim, o forge-check docs não deve citar nenhum arquivo de QA. Commits pequenos, só desses 9 arquivos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/chore/k346-pareceres-qa. Para o forge-check use o PATH normal da sessão. Até 2 suítes pesadas ao mesmo tempo na máquina: espere só se já houver 2 (pgrep -f no padrão de node vitest.mjs, bin/tsc ou eslint); vitest --maxWorkers=2. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: docs/qa/

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 398677f5ce9ddd9269908ce08df1e2d91363623c63a2994a11c88b856e1e4d66 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra
- "E1.8 (devops…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (tech-l…" · outra
- "E1.13 (devops…" · outra
- "E1.45 (agile-…" · outra
- "E1.50 (tech-l…" · outra
- "E1.55 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/chore/k346-pareceres-qa` igual ao head local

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
