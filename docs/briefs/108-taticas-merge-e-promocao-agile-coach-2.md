Agente destino: forge:agile-coach
Pedido: 108-taticas-merge-e-promocao
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.8

## Objetivo
Destravar o ciclo de melhoria: 12 propostas abertas contra o máximo de 1.

## Entregar
- "E1.8 (agile-coach): destravar o ciclo de melhoria (12 propostas abertas contra o máximo de 1): manter, reverter ou arquivar cada uma pela métrica." (E1.8)
- (E1.8, E5) (E1) (E2) (E3) (E4) nada aqui. Com forge-placar propostas e forge-placar comparar, decida para cada proposta aberta (M-001 a M-013) manter, reverter ou arquivar, pela métrica e pelo critério de reversão de cada uma, registrando a evidência em docs/kanban/melhorias.md; as sem métrica (M-012, M-013) recebem métrica e datas ou são arquivadas com o motivo. Ao fim, no máximo 1 aberta. Decisão do time (R-DECISAO), sem regra nova. Só dentro da proteção, sem dangerouslyDisableSandbox, sem ler .env, sem forge-check proximo. Sem commit.
- arquivos: docs/kanban/

## Ler
- comece por `forge-check proximo 108-taticas-merge-e-promocao` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/108-taticas-merge-e-promocao.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 108-taticas-merge-e-promocao até 9c1ae4f9ed3f9fd8d15b24cc03b7b9f28b820a165830673cdd8856ad64044b95 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/108-taticas-merge-e-promocao.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): base em 3 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): implementacao em 3 entregas · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.5"
- "E1.6"
- "E1.7"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/kanban`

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
