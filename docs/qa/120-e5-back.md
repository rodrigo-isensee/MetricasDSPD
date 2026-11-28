---
tipo: qa
contrato: 1
pedido: 120-zerar-backlog
branch: fix/120-e5-previsao
commit: a872022c1a5d51451c3a58de8e2434172d1db592
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# Parecer de QA 120-e5-back (E1.19)

Diff revisado: a872022c1~1..a872022c1 (visaoGeral.ts, schemas.ts, visaoGeral.k734.test.ts, docs/api/metricas.md, changelog). Desenho: 118-e5-previsao, alternativa A. Só teste leve (carga 9,8 e 4,6 GB livres na partida), sem a suíte inteira; a bateria do PR é do CI.

## Critério -> teste -> resultado
| Obrigação (desenho 118-e5-previsao) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Valor da linha = P85 em semanas do cartão, mesmo recorte | visaoGeral.k734: "com 25 frentes concluídas" (compara com e5.portfolio.previsao.valor.periodos.p85 e exige diferir da mediana da vazão) | P85 e não P50/vazão | aprovado |
| de = frentes restantes; adicionadasAposInicio ao lado | mesmo teste (de 3, adicionadas 2) | contagem | aprovado |
| 0 restantes: valor 0, sem amostra | "sem frente restante" | 0 restantes | aprovado |
| 1 restante, poucas concluídas: valor nulo, amostra mínimo 20, adicionadas 0 | "abaixo de 20 frentes concluídas" (3 concluídas) | 1 restante; adicionadas 0 | aprovado |
| Fronteira 19 e 20 concluídas | sem teste na suíte (usa 3 e 25); provado por sonda descartável, abaixo | 19 / 20 | ver A1 |
| Schema aceita adicionadasAposInicio opcional, inteiro >= 0 | tsc do pacote metricas limpo; campo opcional no zod | opcional, >= 0 | aprovado |
| Sem conta própria | leitura do diff: só consome calcularE5 (portfolio.previsao, frentesRestantes, frentesAdicionadasAposInicio) | n/a | aprovado |

## Execução (leve)
- vitest de visaoGeral.k734.test.ts: 7 passaram, 0 falharam.
- tsc --noEmit -p packages/metricas: sem erros.
- Sonda descartável (arquivo temporário, apagado; árvore limpa depois), 1 projeto com 1 restante:
  - 19 concluídas: base.n 19, valor null, amostra {n 19, minimo 20}, previsão insuficiente.
  - 20 concluídas: base.n 20, valor 5 (= P85; P50 é 2), amostra null, previsão ok.
  - 0 restantes com 19 concluídas: valor 0, de 0, amostra null (0 restantes vence a amostra mínima, como o desenho manda).
- Mutante P85 -> P50 (em visaoGeral.ts, prev.valor.periodos.p85 trocado por p50), cópia na própria árvore revertida por git checkout: 1 teste caiu ("com 25 frentes concluídas"), 6 passaram. Morto. Vermelho do teste novo não rodado por forge-testes (pedido sem regra nova de guarda; o mutante cobre a linha mudada).

## Achados
- A1 (recomendado) packages/metricas/src/visaoGeral.k734.test.ts:131 · as fronteiras 19 e 20 concluídas (e 0 restantes com menos de 20) não têm teste, só 3 e 25; a implementação está correta (sonda), mas um deslocamento de 20 para 19 ou 21 em MINIMO_AMOSTRA passaria. Somar dois casos (19 e 20).
- A2 (recomendado) docs/api/metricas.md:775 · três linhas vazias entre o título da seção E1.12 e o texto; remover duas.
