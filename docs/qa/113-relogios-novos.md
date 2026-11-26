---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-relogios-novos
commit: 1fb968492bffb484d50389c756db0599fc2b933b
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: relógios novos do O9 (saída do backlog, Equipe e Ciclo), E18.59

Head f9def919, base 2d6a0625. Sem especificação de UX nova: as obrigações vêm da decisão 32a e dos casos-limite 2a do pedido 113. Sem PR para a branch e sem `bateria` do CI neste head: a suíte inteira fica para o CI do PR (não afirmo CI verde). Local: vitest com 2 workers, só os três arquivos do diff (32 testes verdes) e uma sonda minha, numa cópia por `git archive` em `mktemp -d`; a worktree não foi tocada.

## Critério, teste, resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Cliente da criação à entrega | `relogios.test.ts` "cada relógio parte do seu marco" | início = `entrada` | verde (M7 morre) |
| Equipe da saída do backlog à entrega | mesmo teste; O9 P50; EI_FL1 time | início = `saidaBacklog` | verde (M2, M16 morrem) |
| Ciclo do compromisso à entrega | mesmo teste; O9 P50 | início = `compromisso` | verde (M3 morre) |
| Card que nunca saiu do backlog | `marcos.test.ts` "só está no backlog"; `relogios.test.ts` "sem saída" (fica fora, sem inferir); sonda N | `saiu_backlog_em` nulo | verde |
| Volta ao backlog e sai de novo | `marcos.test.ts` "voltar e sair de novo"; sonda V (relógio Equipe usa a primeira saída) | primeira saída vale | verde |
| Reaberto, sem o tempo entregue | `relogios.test.ts` "reaberto" (P10); sonda X (reaberto agora, sem entrega, fica fora) | intervalo entregue não entra | verde (M4, M5, M6 morrem) |
| Backlog para Descartado não é saída; coluna sem referência ou sem papel não marca; ordem de chegada | `marcos.test.ts` (3 testes E18.43) | descarte, sem papel, desordem | verde (M10 a M13 morrem) |
| Só O9 e EI_FL1 mudam; O3, O2 e T7 iguais antes e depois | `relogios.test.ts` "sem a saída do backlog" (JSON igual para O3, O2, T7; diferente para O9 e EI) e "O3 segue do início" | métricas vizinhas intactas | verde |
| Marca de critério com a data | `relogios.test.ts` versão `criterio-2026-11-24-tres-relogios` (data 2026-11-24, texto em palavras simples; afeta O9 e EI_FL1 e só eles) | `afeta` exato | verde (M14, M15 morrem) |
| Compromisso ausente com saída e entrega presentes | nenhum teste | guarda `compromisso === null` | sobrevive (M8), A1 |

## Vermelho antes do verde

`relogios.test.ts` é arquivo novo (não existe em 2d6a0625: `git cat-file -e` falha) e usa `saidaBacklog`, `saiu_backlog_em` e `VERSAO_CRITERIO_TRES_RELOGIOS`, que a base não tem; na base `equipe` ainda é `horasUteisEntre(m.compromisso, m.entrega)` (relogios.ts:19). Os testes novos de `marcos.test.ts` esperam `saiu_backlog_em`, ausente da base. Prova pelos mutantes que devolvem o comportamento antigo (M2, M3, M14): todos caem.

## Mutantes (cópia por `git archive f9def919` em `mktemp -d`; 3 arquivos de teste + `criterios.marco-zero`)

16 mutantes em `relogios.ts`, `marcos.ts` e `criterios.ts`: 14 morreram.
- M1 (tirar a guarda `saidaBacklog === null`) morre.
- M8 (tirar a guarda `compromisso === null`) sobrevive. Alcançável: card sem coluna de compromisso nem de seção 3 mas com saída e entrega (sonda: `compromisso=null`, `saidaBacklog` e `entrega` preenchidos). Sem a guarda o Ciclo sai 14773 dias; com a guarda o card fica fora. O comportamento hoje está certo, falta o teste.
- M9 (tirar `ant.fim !== null`) sobrevive: equivalente na prática (só o último segmento pode ter `fim` nulo e o laço lê o anterior); sem achado.

## Observações

- `forge-check docs` roda sem erro neste diretório (só o aviso de outra branch, `forge/upgrade-0.47.17`).
- O caminho do PQ-1 do brief (`core/relogios.ts`) não existe; o arquivo é `packages/metricas/src/businessmap/relogios.ts` e existe.
- Servidor (migração 0049, projetor `bm-f4/4`, repositório, GRANT) e os hashes do mock ficam com review e segurança e com o E18.56; não os li como QA.

## Revalidação: delta f9def919 até 1fb96849 (E18.78)

`relogios.ts` agora desconta o tempo entregue pelas transições (do ingresso na entrega até a próxima transição), não pelos segmentos; teste novo "reaberto por coluna de fila" (S1, borda 2a). Local, cópia por `git archive 1fb96849` em `mktemp -d`, vitest com 2 workers: `relogios.test.ts` e `marcos.test.ts`, 25 testes verdes. Sem PR e sem `bateria` neste head: não afirmo CI verde.

| Obrigação (borda 2a, P10) | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Reabertura por coluna de trabalho: o tempo entregue sai do Ciclo | `relogios.test.ts` "reaberto" | intervalo entregue | verde |
| Reabertura por coluna de fila (não abre segmento, K-624) | `relogios.test.ts` "reaberto por coluna de fila" | transição sem segmento | verde |
| Reaberto várias vezes, fila e trabalho misturados | nenhum; sonda P1 (3 entregas, 3 reaberturas) | acúmulo sem dupla contagem | código certo (Ciclo 5 = 8 menos 3); sem teste, A2 |
| Entregue e reaberto antes do compromisso | nenhum; sonda P3 | `tr.timestamp > compromisso` | código certo (Ciclo 3, cheio); sem teste, A2 |
| Sem compromisso | nenhum; sonda P2 devolve null | `compromisso === null` | código certo; A1 segue aberto |
| Reaberto agora, sem nova entrega | sonda P4 (fica fora) | entrega nula | código certo |

Mutantes no desconto (D1 a D9, cópia por `git archive`; os 25 testes do pedido): 4 morreram (D2 `!==` na entrega, D3 `desde === null`, D4 `<` no compromisso, D7 `-=`).
- D6 (tirar `desde = null`) sobrevive nos 25 testes e morre na sonda P1: a segunda reabertura recontaria o intervalo desde a primeira entrega (Ciclo -1 em vez de 5). Lacuna de teste: A2.
- D8 (tirar a guarda `tr.timestamp > compromisso`) sobrevive nos 25 testes e morre na sonda P3 (entregue e reaberto antes do compromisso): A2.
- D1 (`??=` por `=`) sobrevive: equivalente hoje, há uma só coluna de entrega por quadro (`modelo.ts:165-178`), logo não há duas transições seguidas para a entrega; sem achado.
- D5 (`Math.max(desde, compromisso)` por `desde`) sobrevive: equivalente na prática, o compromisso é o primeiro ingresso em coluna de compromisso e um intervalo entregue não o atravessa; sem achado.
- D9 (`if (!def) desde = null`) sobrevive: coluna sem papel não aparece nas trilhas de teste; sem achado.

## Achados

- A1 (recomendado) packages/metricas/src/businessmap/relogios.test.ts:48 · falta teste do card com saída do backlog e entrega, sem compromisso: `relogiosDe` deve devolver null (M8 sobrevive; sem a guarda, Ciclo de 14773 dias).
- A2 (recomendado) packages/metricas/src/businessmap/relogios.test.ts:87 · faltam dois testes do desconto: reaberto várias vezes (3 entregas, fila e trabalho; mata D6, hoje sobrevive) e entregue e reaberto antes do compromisso (mata D8, hoje sobrevive). O código está certo; só falta o teste.
