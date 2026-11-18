Agente destino: forge:agile-coach
Pedido: 109-pendencias-de-dado
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.7

## Objetivo
Conciliar a coluna Pronto para fazer do KANBAN.md com a develop.

## Entregar
- "E1.7 (agile-coach): conciliar a coluna Pronto para fazer do KANBAN.md com a develop (cartões já mesclados saem para Pronto com o PR; os de fato abertos ficam, com dependência e prioridade para métricas operacionais, Acelerato e Apontamento)." (E1.7)
- (E1.7, E6) (E1) (E2) (E3) (E4) (E5) nada aqui. (E6) No KANBAN.md do repositório principal, confira cada cartão da coluna Pronto para fazer contra a develop (git log origin/develop, só leitura, e a Obs. do próprio cartão): os que já estão mesclados (ex.: K-302 e K-303 no #390, K-275 no #406) vão para Pronto com o número do PR; os de fato abertos ficam, com a dependência e a ordem de prioridade (primeiro métricas operacionais, Acelerato e Apontamento). Atualize a linha Atualizado em. Liste no relatório o que moveu e os abertos em ordem. Edit/Write, git só leitura, sem pnpm, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: KANBAN.md

## Ler
- comece por `forge-check proximo 109-pendencias-de-dado` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/109-pendencias-de-dado.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 109-pendencias-de-dado até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/109-pendencias-de-dado.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): base em 3 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): implementacao em 3 entregas · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.5"
- "E1.6"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e KANBAN.md`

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
