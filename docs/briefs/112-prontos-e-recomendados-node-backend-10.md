Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k482-natureza-projeto   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: codigo   Cobre: E1.19

## Objetivo
K-482: tirar naturezaProjeto da ExtensaoBM, do gerador do mock e do mapa do server, já que nada o lê desde o L5.

## Entregar
- "E1.19 (node-backend): K-482, tirar naturezaProjeto da ExtensaoBM, do mock e do mapa do server (hash das extensões com as 4 condições do review E2.25)." (E1.19)
- (E1.19, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza (branch fix/112-k482-natureza-projeto, a partir de origin/develop 0278ca862a6c64bba6dcf0eefdae38e188153ec2): tire naturezaProjeto do tipo ExtensaoBM, do gerador do mock e do mapa do server; antes, confirme por grep que nada mais o lê (se algo ler, pare e relate). Isso muda o hash das extensões do mock; o review E2.25 liberou regravá-lo com 4 condições, todas obrigatórias: (a) os dois hashes da base do mock que o teste de paridade fixa continuam iguais (nenhum dado da base muda); (b) teste, tipo e mapa saem no mesmo commit; (c) os contratos da API não mudam; (d) a mensagem do commit traz o hash velho e o novo das extensões e o motivo. Rode o vitest dos pacotes tocados e do server com 2 workers, typecheck, eslint e prettier; sem e2e (a fila do assistente usa a máquina). Commit seu na branch, sem push. Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/, packages/mock/ (ou onde fica o gerador do mock), server/src/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.19` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.20, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21 · outras delegações
- E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `pnpm -r exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza/package.json` · existe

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
