---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-b3-t4-fila
commit: 8be75ab88
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---

# Parecer de QA: lote B3, situação da fila do T4 (E2.14)

Base develop e2216dd4; commits 84009b5c2 e 8be75ab88. Diff lido contra docs/architecture/115-consertos-calculo.md (B3, A10) e docs/qa/115-tatico.md D1.

## Critério -> teste -> resultado
| Obrigação | Teste (t4.situacao-fila.test.ts) | Fronteira protegida | Resultado |
|---|---|---|---|
| Estável: somaC = somaV (razão 1,00), não cresce, sem semanas para zerar | "somaC = somaV: estável" | igualdade exata | passa |
| Diminui: semanas = backlog / (mediaV - mediaC) | "somaC < somaV: diminui" | menor que | passa |
| Cresce, sem semanas para zerar | "somaC > somaV: cresce" | maior que | passa |
| A10: 251 contra 250 = cresce com razão 1 e saldo -1 | "A10" | um item acima da igualdade | passa |
| Vazio: somaC = somaV = 0 não publica | "nada publicado" | vazio | passa |
| Contrato: schema aceita o novo campo | "segue o contrato" + 16 arquivos de packages/contratos (449 testes) | enum de 3 valores | passa |
| Marca de critério com período depois de 2026-11-26 e não antes | "versão do critério" | antes e depois da data | passa |
| Base fictícia, Crítica, 12 semanas: razão 1,00 vira estável (D1 do 115-tatico) | snapshot docs/contratos/snapshots/resultados/T4.json (razao 1, estavel, saldo 0; Baixa segue cresce, saldo -10); teste de snapshot passa | base fictícia | passa |

## Provas
- Local, afetados (vitest --maxWorkers=1): metricas t4 e criterios, 5 arquivos, 31 testes passam; packages/contratos, 16 arquivos, 449 testes passam. A suíte inteira fica no CI do PR.
- Vermelho antes do verde (cópia com t4.ts e criterios.ts da base e2216dd4): 6 de 7 falham (o sétimo, o caso de 0 itens, já valia na base); no head, todos passam.
- Mutação à mão no t4.ts (cópia): `>` para `>=` (1 falha), igualdade deslocada em 1 (2 falhas), semanas para zerar com `!== 'cresce'` (2 falhas), filaCresce `!== 'diminui'` (1 falha): 4 de 4 mortos.
- Versão: contratos, metricas e mock em 0.7.0, como no review E18.379. O aceite transitório citado pelo autor não está no diff: aceitas.json continua `[]` e o teste de snapshot passa sem ele.
- Não rodei o pnpm run pronto. O git da worktree é somente leitura na sandbox, então o vermelho usou cópia manual, não o forge-testes --vermelho.

## Achados
- A1 (recomendado) web/src/features/tatico/components/CartaoT4.tsx:29 · o front ainda lê só filaCresce: com "estável" a leitura mostra "Semanas para zerar a fila: 0" e a tabela, "—". Coberto pelo plano (F0/F1a); confirmar que o F1a lê situacaoFila.
