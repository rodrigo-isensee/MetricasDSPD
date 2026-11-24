---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-acelerato-incidente
commit: c0d85b2a22943a64b52aecc76ba847b71a1fbf6a
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA: K-597 L1 e L2 (Acelerato só com Incidente, decisão 7a)

Head b9174a69 (base ce224f15). Desenho: `docs/architecture/113-acelerato-so-incidente.md` (T1 a T4). Escopo: L1 (filtro único em `selecionarAC`) e L2 (marca de critério). Textos de cartões (L3) e T6/T7 (mock, e2e, homologação) ficam fora desta passada.

## Critério → teste → resultado

| Obrigação (decisão 7a / desenho)                                                                  | Teste                                                                                                                                                                                       | Fronteira protegida                  | Resultado                                                       |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------- |
| Requisição, problema e natureza nula saem de S1 a S12, O17, EI_SUST, TENDENCIA_SUST e Visão geral | `incidente.test.ts` T1 (`it.each`, 16 ids): base mista = base só de incidentes                                                                                                              | natureza `requisicao` e `null`       | passa; 13 de 16 ids provados pelo mutante (S5, S9, S10: ver A1) |
| Base só de incidentes dá o mesmo número que a mista                                               | T1, comparação JSON                                                                                                                                                                         | igualdade exata                      | passa                                                           |
| Contagem à mão: S3 e S2 = 24 incidentes                                                           | T1 "S3 conta os 24..."                                                                                                                                                                      | contagem manual                      | passa; cai nos 2 mutantes                                       |
| Sem incidente, nada publicado                                                                     | T1 "n = 0"                                                                                                                                                                                  | vazio                                | passa; cai nos 2 mutantes                                       |
| Abaixo de 20 itens segue a regra vigente                                                          | sem teste novo no diff; sonda minha (cópia descartada): 19 incidentes + 30 requisições dão n=19 em S2 e S3, ou seja, o n é só dos incidentes e a regra de publicação (n<20) segue a vigente | 19 (logo abaixo de 20)               | ok por sonda (ver A2)                                           |
| Nenhum filtro de natureza fora de `comum.ts`                                                      | T2 estático (mínimo de arquivos > 10)                                                                                                                                                       | pasta vazia ou renomeada             | passa                                                           |
| O17 e S8 iguais sem o filtro próprio                                                              | `o17-qa.test.ts`, `s8*.test.ts` existentes                                                                                                                                                  | requisição fora                      | passam (9 arquivos, 92 testes)                                  |
| Marca `113:acelerato-so-incidente` com 15 métricas, idempotente                                   | `server/tests/criterios-acelerato.test.ts` (7 testes)                                                                                                                                       | 15 métricas = `METRICAS_SUSTENTACAO` | passa                                                           |

## Execução (local, 2 workers, carga de 1 min abaixo de 4)

- `packages/metricas`: `vitest run src/acelerato --maxWorkers=2` → 9 arquivos, 92 testes passaram.
- `server`: `vitest run tests/criterios-acelerato.test.ts --maxWorkers=2` → 7 passaram.
- Suíte inteira e e2e não rodados aqui (lote na máquina, instrução do brief): cabe ao check-run `bateria` do mesmo sha.

## Vermelho antes do verde e mutação (cópia `git archive` em mktemp, fora da worktree)

Controle na cópia: `incidente.test.ts` 20/20 passam.

- M1, tirar o filtro `natureza === NATUREZA_CONTADA` de `selecionarAC` (equivale à base): 15 de 20 falham. Morto.
- M2, aceitar natureza nula (`|| natureza === null`): 15 de 20 falham. Morto.
- Nenhum sobrevivente. Não é pedido de controle do Forge (sem `forge-mutante`).

## Revalidação do delta 45fd9ecd..6ebf9726 (decisão 15b, exceção do S7)

Head 6ebf9726 (base ce224f15; escopo incremental no delta; as outras 14 métricas não mudaram). Aprovação anterior em b9174a69.

| Obrigação (decisão 15b)                               | Teste                                                                                                                                         | Fronteira protegida               | Resultado                |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------ |
| Reclassificação do S7 conta requisição reclassificada | `incidente.test.ts` "conta requisição reclassificada (R0 a R8)" (ocorrências 9 contra 0 só com incidentes; total e `base.complemento.n` = 39) | natureza `requisicao`             | passa; cai no mutante M3 |
| Reclassificação conta problema (natureza nula)        | "conta problema (natureza nula) reclassificado"                                                                                               | natureza `null`                   | passa; cai no M3         |
| Ajuste de prioridade segue só com incidente           | "o ajuste de prioridade segue só com incidente" (totais e `base.n` iguais aos de só incidentes)                                               | requisição com ajuste manual fora | passa; cai no M4         |
| Só `s7.ts` usa a exceção                              | T2 "só o s7.ts usa a exceção"; T2 estático segue sem comparar natureza                                                                        | outro arquivo chamando a exceção  | passa                    |
| Marca de critério cita a exceção                      | `server/tests/criterios-acelerato.test.ts` (7 testes)                                                                                         | 15 métricas                       | passa                    |

Execução (2 workers; carga de 1 min 3,27 antes de rodar): `packages/metricas` `vitest run src/acelerato` → 9 arquivos, 95 testes passaram; `server` `vitest run tests/criterios-acelerato.test.ts` → 7 passaram. A carga subiu a 5,0 durante a cópia do mutante, por lote alheio. Suíte inteira: check-run `bateria` do mesmo sha.

Mutação (cópia `git archive 6ebf9726` em mktemp, fora da worktree):

- M3, `selecionarReclassificacaoS7` filtra só incidente: 2 de 23 testes de `incidente.test.ts` falham (requisição e problema). Morto.
- M4, ajuste de prioridade também por `selecionarReclassificacaoS7`: 1 falha (ajuste só incidente). Morto.
- Nenhum sobrevivente. Os testes novos de regra foram vistos falhando sem a implementação (M3 equivale à base nesse ponto).

Observação: o S7 saiu do `it.each` do T1 (justificado: tem teste próprio); S5, S9 e S10 seguem com a lacuna do A1.

Achados novos: nenhum. A1 e A2 permanecem recomendados. Parecer: aprovado.

## Revalidação do delta 6ebf9726..c0d85b2a (testes do web com o mock só de incidentes, decisões 7a e 15b)

Delta no domínio do QA (`forge-check parecer delta`): só `web/src/features/sustentacao/sustentacao.test.tsx` e `web/src/features/coleta/calibracao.test.tsx`. Nenhum código de produção mudou (`git diff --stat` fora de `*.test.tsx` em `server` e `web/src`, no intervalo: vazio).

- Os testes seguem provando o que provavam: S1 (MTTR P1 insuficiente com a mensagem de amostra mínima), S2 (tabela P2 com os números e a faixa "Abaixo de 90%"/"Acima de 90%"), S4 (abas por prioridade, N1/N3/Fornecedor) e a calibração (os números continuam visíveis). Mudaram só os números esperados e, no S4, a aba: a P2 passa a mostrar "Amostra insuficiente (13 de 20 itens mínimos)" no N1 e a asserção do tempo em horas úteis foi para a P3, que tem amostra. A fronteira de 20 itens ganhou uma asserção a mais; nenhuma foi perdida.
- Números conferidos por sonda minha (arquivo temporário na worktree, apagado; árvore limpa) com `calcularMetrica` sobre o mock padrão, período 6m: S2 P2 só de incidentes 85 de 98 (86,7%) no primeiro atendimento e 77 de 98 (78,6%) na restauração; a mesma base com toda natureza tratada como incidente reproduz os números antigos, 146 de 163 (89,6%) e 121 de 163 (74,2%). S1: n=4 de 20 mínimos (P1). O 13 do S4 é provado pelo próprio teste (passou). Razão 98/163 = 0,60, coerente com os 60% de incidentes do gerador.
- Execução (`vitest run --maxWorkers=2`, carga de 1 min entre 3,9 e 4,2): 2 arquivos, 40 testes passaram.

Achados novos: nenhum. A1 e A2 permanecem recomendados. Parecer: aprovado.

## Achados

- A1 (recomendado) packages/metricas/src/acelerato/incidente.test.ts:65 · S5, S9 e S10 passam mesmo sem o filtro (M1): a base de teste não tem escalação, espera nem pendência, então os intrusos não os alteram. Se uma delas ler fora de `selecionarAC`, T1 não vê. Hoje todas usam `selecionarAC`. Acrescentar campos nos `intrusos`.
- A2 (recomendado) packages/metricas/src/acelerato/incidente.test.ts:117 · falta teste fixo da fronteira 19 incidentes mais requisições (total >= 20); provei por sonda que n=19. A unidade da base ainda diz "chamados" (L3 pendente).

## Bugs

Nenhum bug aberto (crítico 0, alto 0, médio 0, baixo 0).
