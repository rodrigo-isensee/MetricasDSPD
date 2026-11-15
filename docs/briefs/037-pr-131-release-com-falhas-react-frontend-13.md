Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: fix/037-k355-corrida-testes   Base: develop   Base-sha: ceea4b095a9d9533b37cfbb4fea2a93c3d455266
Etapa: codigo   Cobre: E2.25

## Objetivo
Os testes da aba Apontamento não falham por corrida sob carga.

## Entregar
- "E2.25 (react-frontend): K-355, corrida nos testes da aba Apontamento (ler o mapa diário logo depois do estado vazio); corrigir os casos achados." (E2.25)
- (E2.25, E2) (E1) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-056, branch fix/037-k355-corrida-testes (já criada a partir da develop). O CA-11 de web/src/features/apontamento/vazio-e-mapa.test.tsx foi corrigido no K-126: esperar o cartão do mapa sair do carregando antes de ler as linhas. Procure o mesmo padrão nos outros testes de web/src/features/apontamento/ (leitura síncrona logo depois de uma troca de estado assíncrona) e corrija com findBy ou waitFor, sem mudar código de produção nem afrouxar asserção. Liste no relatório cada caso achado, com arquivo:linha. Rode só os testes tocados com --maxWorkers=2, cada um 5 vezes seguidas; sem banco; nada em segundo plano; sem git stash. Uma linha no CHANGELOG. Commit e push sem -u nem force, chamada própria fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/037-k355-corrida-testes. Sem PR.
- arquivos: CHANGELOG.md, web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (d…" · outra
- "E1.2 (f…" · outra
- "E1.3 (f…" · outra
- "E1.4 (f…" · outra
- "E1.5 (f…" · outra
- "E2.1 (f…" · outra
- "E2.2 (f…" · outra
- "E2.2b (f…" · outra
- "E2.3 (f…" · outra
- "E2.3b (f…" · outra
- "E2.3c (f…" · outra
- "E2.4 (f…" · outra
- "E2.4a (f…" · outra
- "E2.4b (f…" · outra
- "E2.5 (d…" · outra
- "E2.5b (f…" · outra
- "E2.5c (f…" · outra
- "E2.6 (f…" · outra
- "E2.6b (f…" · outra
- "E2.7 (f…" · outra
- "E2.8 (f…" · outra
- "E2.9 (f…" · outra
- "E2.10 (r…" · outra
- "E2.11 (t…" · outra
- "E2.12 (q…" · outra
- "E2.13 (r…" · outra
- "E2.14 (t…" · outra
- "E2.15 (q…" · outra
- "E2.16 (r…" · outra
- "E2.17 (t…" · outra
- "E2.18 (q…" · outra
- "E2.19 (t…" · outra
- "E2.20 (r…" · outra
- "E2.21 (t…" · outra
- "E2.22 (r…" · outra
- "E2.23 (r…" · outra
- "E2.24 (r…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `pnpm --filter web exec vitest run src/features/apontamento --maxWorkers=2` · espera: contém 'passed' e não contém 'failed', em 5 rodadas seguidas
- PQ-2 (push): `git ls-remote origin refs/heads/fix/037-k355-corrida-testes` igual ao head local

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
