Agente destino: forge:agile-coach
Pedido: 107-ci-sem-gasto
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.29

## Objetivo
Retrospectiva do pedido 107.

## Entregar
- "E1.29 (agile-coach): retrospectiva do pedido 107 (CI sem gasto: runner próprio, impasse #551 x #550, repositório público, volta ao ubuntu-latest, migração ao GitDev), com o placar e as melhorias." (E1.29)
- (E1.29, E8) (E1) (E2) (E3) (E4) (E5) (E6) (E7) nada aqui. (E8) Grave docs/retros/107-ci-sem-gasto.md: a partir do pedido 107 (histórico, decisões do dono e etapas), dos pareceres docs/security/107-runner-proprio.md e docs/devops/107-runner-v2.md e de /home/rodrigoisensee/pedidos-assistente/relato-problemas-para-fabrica.md (itens 12 a 18), o que funcionou, o que não funcionou, os erros do Jarvis (hora escrita à mão, branch errada no brief, número de ADR sem conferir, fila parada por 'MESCLADO' sem conferir), as voltas e o tempo perdido (OOM, vaga presa, run duplicado cancelado travando o merge, impasse #551 x #550), o placar (forge-placar, se disponível) e no máximo 1 melhoria nova com métrica, código ou texto, início e revisão, respeitando o limite de propostas abertas em docs/kanban/melhorias.md. Write e Edit, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/retros/, docs/kanban/

## Ler
- comece por `forge-check proximo 107-ci-sem-gasto` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/107-ci-sem-gasto.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 107-ci-sem-gasto até 30691988e4830d0c6d6646a0d7327e1a0ab9c1b182a1dd24980b49a976cab473 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/107-ci-sem-gasto.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): base em 3 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): implementacao em 3 entregas · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.5"
- "E1.6"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"
- "E1.12"
- "E1.13"
- "E1.14"
- "E1.15"
- "E1.16"
- "E1.17"
- "E1.18"
- "E1.19"
- "E1.20"
- "E1.21"
- "E1.22"
- "E1.23"
- "E1.24"
- "E1.25"
- "E1.26"
- "E1.27"
- "E1.28"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/retros/107-ci-sem-gasto.md`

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
