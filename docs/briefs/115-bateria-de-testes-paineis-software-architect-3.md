Agente destino: forge:software-architect
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.16

## Objetivo
Documento do aceite na v1 do campo situacaoFila do T4 (B3).

## Entregar
- "E2.16 (software-architect): documento do aceite na v1 do campo situacaoFila obrigatório do T4 (B3), pela política de mudança e pela ADR 0036 D1." (E2.16)
- (E2.16) O review do B3 (docs/reviews/115-b3-t4-fila.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4, branch fix/115-b3-t4-fila, head 8be75ab8 (outro repositório)) pediu o documento de aceite: situacaoFila obrigatório num objeto valor fechado do T4 é incompatível pela política (docs/contratos/politica-de-mudanca.md §2); a decisão do time de deixar opcional não serve, porque opcional em objeto fechado também é incompatível (o docs:fotografar recusou). O review já conferiu A1 a A4 (o front em 0.6.0 descarta a chave nova). Escreva o documento do aceite na v1 no molde do L13 do pedido 113 (docs/architecture/113-k592-l13-o22-aceite.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/k592-l13): classificação pela tabela do §2, provas A1 a A4 com arquivo e linha, entrada de uso único em aceitas.json (contrato resultados/T4, a mudança que o docs:fotografar indicou), critério de reversão e de parada, e a ordem com o F1a (o front passa a ler situacaoFila; A3 do review: com fila estável o front 0.6.0 escreve Semanas para zerar 0, corrigir antes da release à main). Grave em docs/architecture/115-b3-t4-aceite.md na worktree do B3. Só documento, sem commit. O tech-lead aprova depois.
- (E2.16) (E1) aqui, contrato do T4. (E2) nada aqui. (E3) aqui, aceite.
- arquivos: docs/architecture/115-b3-t4-aceite.md

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.16` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4/packages/contratos/src/schemas.ts · existe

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
