Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: codigo
Branch: forge/upgrade-0.47.0   Base: develop   Base-sha: 8232d1d39b7c4e653194d658ec22392646bc14cf
Etapa: codigo   Cobre: E1.65

## Objetivo
O projeto passa a usar o Forge 0.47.0, com a mudança revisada e registrada.

## Entregar
- "E1.65 (tech-lead): PR do upgrade do Forge para 0.47.0 (branch local forge/upgrade-0.47.0, f7add342; só .forge/versao de 0.46.0 para 0.47.0; classe T): enviar a branch, parecer de review e corpo e comando do PR." (E1.65)
- (E1.65, E1) (E2) (E3) (E4) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-056 (reservada), branch local forge/upgrade-0.47.0 (f7add342, criada pelo forge atualizar a partir da develop; nunca enviada). Todo git fora do sandbox: git fetch; git switch --detach forge/upgrade-0.47.0. Confira com git diff origin/develop...forge/upgrade-0.47.0 que só .forge/versao muda (0.46.0 para 0.47.0); se houver mais, pare e relate. Leia as novidades da 0.47.0 no CHANGELOG do plugin (em ~/.claude/plugins/cache/forge/forge/0.47.0/) e diga, no parecer e no corpo do PR, o que muda no fluxo deste projeto, em especial a checagem de pareceres como job próprio no CI e a regra de PR de melhoria só com os pareceres da classe aprovados no head. Grave o parecer de review em docs/reviews/102-forge-0470.md com Write (classe T: só review e CI). Commit só do parecer. Envie a branch sem -u nem force, numa chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/forge/upgrade-0.47.0. Escreva /home/rodrigoisensee/pedidos-assistente/corpo-forge-0470.md e /home/rodrigoisensee/pedidos-assistente/forge-0470-abrir-pr.txt no padrão do k343-abrir-pr.txt (gh pr create --base develop --head forge/upgrade-0.47.0, head de 40 caracteres, gh pr merge --squash --match-head-commit, nunca --admin). CI: uma consulta. Sem abrir PR.
- arquivos: docs/reviews/102-forge-0470.md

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

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/forge-0470-abrir-pr.txt` · espera: rc=0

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
