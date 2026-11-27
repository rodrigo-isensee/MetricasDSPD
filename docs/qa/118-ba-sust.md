---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/118-ba-sustentacao
commit: 1a379f81cedfa715188e1dbe7c0a6dbbcd384f7d
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# Parecer de QA: BA sustentação (K-706 e K-712)

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| K-706: N1+N2+N3+Fornecedor+semNivel = n | acelerato.test.ts (S4 Sem nível, caso 1) | soma fecha | passa |
| K-706: abaixo de 20 vai em amostra pequena | caso 2 | mínimo 20 | passa |
| K-706: prioridade sem nenhum chamado | caso 3 | vazio | passa |
| K-712: ativo+inativo juntos; só inativo; só ativo | sistema-inativo-junto.test.ts (O17, S12) | agrupamento | passa |
| K-712: "(inativo)" sozinho vira sem sistema | idem, chamado 9 | vazio | passa |
| K-712: marca de critério em S12 e O17 | idem, 3º caso | data/afeta | passa |
| web que lê S4/S12 | web/ sustentacao, complementares, data/mock (23 arquivos, 493 testes) | contrato | passa |
| marcação do O17 e do O8 no período | complementares.test.ts (módulo real via vi.importActual) | marco zero | passa (A1 resolvido) |
| K-706: Fornecedor>0 junto de semNivel | acelerato.test.ts, caso novo | soma fecha | passa (A2 resolvido) |

Mutação (9 mutantes em cópia, apagada): M1 a M9 todos mortos (semNivel invertido, replace removido, semSistema bruto, S12 reincidência e mês brutos, O17 n bruto, versão só S12, pct base 1, sem caixa).

## Revalidação (volta E6.24, ddd1590ae)
Delta: acelerato.test.ts, complementares.test.ts e criterios.ts (só a descrição da versão K-712, que cita o trim). Comando, de dentro do pacote e pelo vitest.config.ts dele: `cd packages/metricas && npx vitest run --maxWorkers=1 src/complementares.test.ts src/acelerato/acelerato.test.ts src/acelerato/sistema-inativo-junto.test.ts` -> 3 arquivos, 65 testes passam. Mutante extra: MARCO_ZERO_CRITERIO para 0000-01-01 derruba os 2 testes (O8 e O17); morto, arquivo restaurado. A1 e A2 (da rodada anterior) resolvidos; sem achados abertos.

## Revalidação do merge da develop (E6.385, head 1a379f81c, base a97fb45d7)
Conflitos somados sem linha nova; o `docs/api/openapi.json` foi regenerado depois do merge (1a379f81c): o `tipo` das listas do contrato passa de enum de 9 valores para string de 1 a 80 caracteres, e `schemas.ts` e `criterios.ts` seguem a versão do pacote do grupo. Comando: `cd packages/metricas && vitest run src/acelerato/acelerato.test.ts src/acelerato/sistema-inativo-junto.test.ts src/complementares.test.ts` -> 3 arquivos, 65 testes passam (mesma contagem da rodada anterior). `trava:versao` vermelha de propósito (a versão sobe no pacote do grupo); a bateria inteira é do CI do PR. Sem achado novo; aprovado.
