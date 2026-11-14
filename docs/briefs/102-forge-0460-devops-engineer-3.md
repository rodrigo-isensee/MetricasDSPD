Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/forge0442-001   Base: develop   Base-sha: 528ae770bee1a71af06dbea4f4a7042a383ccf57
Etapa: codigo   Cobre: E1.20

## Objetivo
Retomar o fix/forge0442-001 (heap explícito no eslint da raiz, teste 4 da suite-unica com trava própria, teste de permissão do spike), aprovado em 11/11 e esquecido sem PR; a develop mudou o lint para incluir o server.

## Entregar
- "E1.20 (devop…" (E1.20)
- (E1.20) Na worktree /home/rodrigoisensee/MetricasDSPD-056 (branch fix/forge0442-001, head 25f7fd35): git fetch origin e git merge origin/develop (merge, sem rebase); resolva os conflitos em package.json (o lint da develop inclui o server; mantenha isso) e em scripts/suite-unica.test.sh. Meça se o heap de 4 GB ainda é preciso: rode pnpm run lint com e sem o NODE_OPTIONS do heap, um por vez, e registre memória e tempo; se não for preciso, retire o heap e diga. O teste 4 da suite-unica com trava própria deve passar também sob pnpm run pronto (K-256). Parecer de devops em docs/devops/ conforme o forge-check. Commit e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/forge0442-001). Um pesado por vez na máquina (pgrep -a node), nada em /tmp, mais de 10 minutos num comando pare e relate.
- arquivos: package.json, scripts/, server/tests/, docs/devops/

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/forge0442-001` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/forge0442-001 --base develop --base-sha 528ae770bee1a71af06dbea4f4a7042a383ccf57 --etapa codigo` · espera: rc=0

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
