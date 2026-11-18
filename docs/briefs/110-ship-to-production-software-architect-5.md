Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.20

## Objetivo
Decidir pela evidência se o worker existe em produção.

## Entregar
- "E2.20 (software-architect): HA01 do worker: o que o consumidor da outbox (consumidorColetaConcluida) faz de fato em produção, se tem efeito real e se o worker vira deployable na ficha; recomendação com evidência." (E2.20)
- (E2.20, E2) (E1) nada aqui. (E2) O plano docs/devops/110-plano.md (linhas 18 e 23) deixa aberto o HA01 da skill ship-to-production: o worker roda com tarefas vazias (server/src/entradas/worker.ts:16-24) e só consome a outbox de coleta concluída (consumidorColetaConcluida). Lendo o código no repositório principal, responda em docs/architecture/110-worker.md (curto): o que esse consumidor faz de fato (que tabela ou efeito), quem publica na outbox, o que acontece em produção se o worker não existir, se ele precisa de mais de uma réplica, e a recomendação (deployable na ficha ou não; se não, o que muda no Compose e no código), com arquivo:linha. Write, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d378a1cb66d14fcaa05a59dedc5a15ace9388707735f97a7af99ad0feaeeeb3a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0033

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/110-worker.md`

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
