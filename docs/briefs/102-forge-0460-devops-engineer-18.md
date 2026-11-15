Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: feature/102-ci-job-pareceres   Base: develop   Base-sha: 8232d1d39b7c4e653194d658ec22392646bc14cf
Etapa: codigo   Cobre: E1.66

## Objetivo
A checagem de pareceres que o Forge 0.47.0 promete passa a valer neste projeto.

## Entregar
- "E1.66 (devops-engineer): job de checagem de pareceres no CI (forge-check pr como job próprio, que reprova o merge), como o Forge 0.47.0 pede; A1 do review do upgrade." (E1.66)
- (E1.66, E1) (E2) (E3) (E4) nada aqui. Na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (reservada). Git fora do sandbox: git fetch; git switch --no-track -c feature/102-ci-job-pareceres origin/develop. O Forge 0.47.0 pede que a checagem de pareceres (forge-check pr) rode como job próprio no CI e reprove o merge sem pular a suíte; o .github/workflows/ci.yml deste projeto não tem esse job (A1 do review em docs/reviews/102-forge-0470.md na branch forge/upgrade-0.47.0). Leia no plugin instalado (~/.claude/plugins/cache/forge/forge/0.47.0/) como a fábrica recomenda o job (procure o exemplo de workflow ou a doc da 0.47.0) e monte o job no ci.yml no molde dos jobs existentes, sem segredo novo, com permissões mínimas, sem rodar banco. Se a fábrica não tiver exemplo, pare e relate o que falta em vez de inventar. Parecer de devops em docs/devops/102-ci-job-pareceres.md com Write. Commit próprio. Push sem -u nem force, chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/102-ci-job-pareceres. CI: uma consulta. Sem PR. Nada em segundo plano.
- arquivos: .github/workflows/ci.yml, docs/devops/102-ci-job-pareceres.md

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (t…" · outra
- "E1.5 (a…" · outra
- "E1.6 (t…" · outra
- "E1.7 (n…" · outra
- "E1.8 (t…" · outra
- "E1.9 (t…" · outra
- "E1.10 (d…" · outra
- "E1.11 (t…" · outra
- "E1.12 (q…" · outra
- "E1.13 (t…" · outra
- "E1.14 (t…" · outra
- "E1.15 (d…" · outra
- "E1.16 (t…" · outra
- "E1.17 (q…" · outra
- "E1.18 (s…" · outra
- "E1.19 (t…" · outra
- "E1.20 (d…" · outra
- "E1.21 (t…" · outra
- "E1.22 (s…" · outra
- "E1.23 (q…" · outra
- "E1.24 (d…" · outra
- "E1.25 (t…" · outra
- "E1.26 (s…" · outra
- "E1.27 (q…" · outra
- "E1.28 (n…" · outra
- "E1.29 (t…" · outra
- "E1.30 (q…" · outra
- "E1.31 (n…" · outra
- "E1.32 (t…" · outra
- "E1.33 (a…" · outra
- "E1.34 (d…" · outra
- "E1.35 (d…" · outra
- "E1.36 (n…" · outra
- "E1.37 (d…" · outra
- "E1.38 (d…" · outra
- "E1.39 (n…" · outra
- "E1.40 (t…" · outra
- "E1.41 (s…" · outra
- "E1.42 (t…" · outra
- "E1.43 (s…" · outra
- "E1.44 (d…" · outra
- "E1.45 (d…" · outra
- "E1.46 (d…" · outra
- "E1.47 (t…" · outra
- "E1.48 (s…" · outra
- "E1.49 (q…" · outra
- "E1.51 (d…" · outra
- "E1.52 (t…" · outra
- "E1.53 (s…" · outra
- "E1.54 (q…" · outra
- "E1.56 (q…" · outra
- "E1.57 (n…" · outra
- "E1.58 (q…" · outra
- "E1.59 (d…" · outra
- "E1.60 (t…" · outra
- "E1.61 (s…" · outra
- "E1.62 (t…" · outra
- "E1.63 (t…" · outra
- "E1.64 (d…" · outra
- "E1.65 (t…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/102-ci-job-pareceres` igual ao head local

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
