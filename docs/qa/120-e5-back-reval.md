---
tipo: qa
contrato: 1
pedido: 120-zerar-backlog
branch: fix/120-e5-previsao
commit: 61ac812ef2f77cc078ee17e8aa7b8549b7c333d6
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# Revalidação de QA 120-e5-back (E1.44)

Delta revisado: a872022c1..61ac812ef (os commits do meio são pareceres). Só teste leve, com carga 10,6 e 4,7 GB livres na partida; a bateria do PR é do CI.

## Fechamento dos achados do parecer anterior
| Achado | Evidência | Resultado |
|---|---|---|
| A1 fronteiras 19 e 20 sem teste | visaoGeral.k734.test.ts: "fronteira da amostra: com 19 frentes concluídas não publica, com 20 publica o P85" e "sem frente restante e com menos de 20 concluídas: valor 0 e sem amostra" | fechado |
| A2 linhas vazias em docs/api/metricas.md | o diff remove as duas linhas em branco após o título da seção E1.12 | fechado |

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| 19 concluídas com 1 restante: valor nulo, amostra mínimo 20 | fronteira da amostra | 19 (logo abaixo do mínimo) | aprovado |
| 20 concluídas: valor = P85, sem amostra | fronteira da amostra | 20 (mínimo) | aprovado |
| 0 restantes com 19 concluídas: valor 0, de 0, sem amostra | sem frente restante e com menos de 20 | 0 restantes | aprovado |
| Contrato publicado traz adicionadasAposInicio | openapi.json, VISAO_GERAL.md e VISAO_GERAL.json com o campo (opcional, inteiro, mínimo 0) | schema | aprovado |

## Execução (leve)
- vitest visaoGeral.k734.test.ts: 1 arquivo, 9 passaram, 0 falharam (eram 7).
- tsc --noEmit -p packages/metricas: sem erros.
- npx tsx src/entradas/openapi.ts --verificar em server/: "openapi.json em dia".
- Mutante MINIMO_AMOSTRA 20 -> 19 (packages/contratos/src/comum.ts), em cópia descartável fora do repositório (apagada; árvore do autor limpa): 3 testes caíram, entre eles o novo "fronteira da amostra" (valor 5, esperado nulo). Morto. Sem o teste novo, só os dois testes de amostra com 3 concluídas pegavam pelo valor de minimo; o novo pega também pelo valor publicado com 19.
- Vermelho por forge-testes não rodado (pesado; pedido sem regra nova de guarda); o mutante prova que o teste novo falha sem o mínimo 20.
- Versão 0.16.0 fica para o tech-lead do grupo (fora deste parecer).
