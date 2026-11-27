Agente destino: forge:software-architect
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Etapa: codigo   Cobre: E7.5

## Objetivo
Conclusão do K-213.

## Entregar
- "E7.5 (software-architect): conclusão do K-213 na análise de qualidade do apontamento, pela decisão do dono P-K213 = 1a." (E7.5)
- (E7.5) (E7) Decisão do dono P-K213 = 1a (bloco Decisões deste pedido, 26/11 21:20): fechar o K-213 com o resultado da consulta D1 (K-330) rodada em 26/11 09:53: 93 lançamentos com comentário, 62 vazios, 0 sem a chave, 155 no total (uma página de worklogs); os 40% vazios batem com o não classificado da aba Apontamento; o rótulo Sem comentário (D3) já vale. Acrescente ao documento docs/analises/087-k213-qualidade-apontamento.md uma seção Conclusão datada (26/11/2026) com esses números, a leitura (falta de comentário no lançamento, não erro de leitura do coletor), o limite (uma página, recorte não aleatório) e a decisão do dono. Sem nome de pessoa nem texto de comentário. Só documento, sem commit.
- (E7.5) Nada de código. (E1) (E2) (E3) (E4) (E5) (E6) nada aqui.
- arquivos: docs/analises/087-k213-qualidade-apontamento.md

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo --etapa E7.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até b57a2378d4b76c95a0c2f9bd381845299f97ec490587b98e7db2f1a1c471cf70 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E3.1, E3.2, E3.3, E3.4, E3.5, E3.6, E3.7, E3.8, E3.9, E3.10, E3.11, E3.12, E3.13, E3.14, E3.15, E3.16, E3.17, E3.18, E3.19, E3.20, E3.21, E3.22, E3.23, E3.24, E3.25, E3.26, E3.27, E3.28, E3.29, E3.30, E3.31, E4.1, E4.2, E4.3, E4.4, E4.5 · outras delegações
- E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E5.1, E6.1, E6.2, E7.1, E7.2, E7.3, E7.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/Metricas/MetricasDSPD/KANBAN.md · existe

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
