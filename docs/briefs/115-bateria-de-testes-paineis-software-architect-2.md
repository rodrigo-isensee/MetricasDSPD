Agente destino: forge:software-architect
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.4

## Objetivo
Volta do desenho dos consertos de cálculo: corte dos lotes pelo review e o T2 pela decisão P-115-1.

## Entregar
- "E2.4 (software-architect): volta do desenho dos consertos de cálculo pelo review E2.3 (corte dos lotes, A5) e o T2 pela decisão P-115-1." (E2.4)
- (E2.4) Review do tech-lead em docs/reviews/115-consertos-calculo.md (neste repositório) reprovou só a montagem dos lotes de docs/architecture/115-consertos-calculo.md. Aplique os bloqueantes: A1 a A3 (teto de 10 arquivos e um comportamento por lote: use o corte proposto B1a mesesEntre e versão de critério, B1b e B1c campo parcial por fonte, B3 T4 D1, F1a textos sem contrato novo, F1b marca parcial e estados na tela, com a lista fechada de arquivos de cada lote e a contagem); A4 (F1a só depois do K-662 e F1b só depois de B1 e B3 publicados e do front na versão nova; ordem explícita); A5 (com o mês parcial 12 semanas dão 7 baldes: o texto do O7, CartaoO7.tsx:39, não pode dizer 6 meses; diga o texto certo). Aplique também os itens A6 a A12 do parecer, um por linha no desenho. Acrescente o T2 (K-659) pela decisão do dono P-115-1 = 1b no bloco Decisões do pedido: a Fila conta no mapa de calor, mas aparece separada com a frase antes de o relógio começar (t2.ts:49 no back, develop e2216dd4 (outro repositório), worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back); lote próprio, com contrato e versão de critério se couber. Só documento, sem commit.
- (E2.4) (E1) aqui, cálculo. (E2) nada aqui. (E3) aqui, desenho.
- arquivos: docs/architecture/115-consertos-calculo.md

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 33667769112148d2a363fc80e2b7d69998e707742076d83fc5019777c2d2d981 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/reviews/115-consertos-calculo.md · existe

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
