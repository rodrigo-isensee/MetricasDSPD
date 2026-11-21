Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: feature/112-k471-grant-e6   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E2.1

## Objetivo
K-471: a API ganha leitura por coluna em dim_card_versao, só as colunas do prazo do projeto.

## Entregar
- "E2.1 (node-backend): K-471, GRANT por coluna em dim_card_versao para a API, com parecer de segurança." (E2.1)
- (E2.1, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k471-grant-e6 (repositório do back, branch feature/112-k471-grant-e6, a partir da develop), dê ao papel dspd_api SELECT por coluna em dim_card_versao, só card_id, vigente_de e data_acordada (nunca responsaveis nem outra coluna com dado de pessoa), no padrão do projeto: server/src/plataforma/db/grants.ts (hoje exclui *_versao da API) e o deploy/sql gerado a partir dele (regenere pelo script do projeto, nunca à mão), com migração se o projeto exigir. GRANT por nome, nunca por prefixo novo. Teste que cai sem o GRANT e teste que prova que responsaveis continua fora da API. Não ponha o E6 no mapa real e não mexa no cálculo do E6 (isso fica para depois do L6 e da pergunta Q-18 do dono). Rode typecheck, eslint e prettier nos tocados e, com --maxWorkers=2, o vitest do server sem pg; o pg (GRANT de verdade no banco) o assistente roda. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: server/src/plataforma/db/, server/migrations/, server/tests/, deploy/sql/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd server && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k471-grant-e6/server/src/plataforma/db/grants.ts` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
