---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b3
commit: a6ac0aadaf1d89483cd2aa5cacd62dfa8730de86
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: regularidade do apontamento, lote B3 (rota), E18.260

Head 5488d11b (base 6e85bc67). Obrigações: os oráculos de rota do "Critério de parada" do plano (`docs/architecture/113-regularidade-apontamento.md`, `abuso-rota`, `saida`, `sem-copia`, `uso-proibido`) e os CA-RG da especificação que tocam o dado da tela (CA-RG-2, 3, 5, 6, 7, 8, 17, 25, 28, 29, 30, 31). Tela, menu, exportação e impressão (CA-RG-1, 9 a 16, 18 a 24, 26, 27) são do F1b e do D1: fora deste lote.

## Ambiente e limites

- Sem PR e sem pipeline: não afirmo CI verde nem suíte inteira verde. Não há linha `- ci:` porque não há check-run do head; o `forge-check pr` vai pedi-la quando o PR existir.
- Sem PostgreSQL aqui: `server/tests/apontamento-regularidade.pg.test.ts` (autor, AB-R4 e AB-R2 com o SQL de verdade, p95 da rota) não foi executado por mim; fica ao assistente e ao check-run `bateria`. O SQL da rota foi conferido por leitura nos testes do autor com banco falso (`GROUP BY f.pessoa_ref, f.data_apontamento`, `excluido_em IS NULL`, `pessoa_ref IS NOT NULL`, sem `*`).
- Vitest com `--maxWorkers=1`, arquivos rodados à mão (nunca o `pronto`). Dado só sintético; não li `.env`; nenhum nome de pessoa.
- Teste novo do QA: `server/tests/qa.regularidade-b3.test.ts` (9 casos, nome `qa.regularidade-b3.*`; não commitado, o assistente commita).

## Execução

| Comando | Resultado |
| --- | --- |
| `vitest run --maxWorkers=1 tests/apontamento-regularidade.test.ts tests/apontamento-rota.test.ts tests/apontamento-config.test.ts tests/criterios-codigo.test.ts` (server) | 4 arquivos, 287 testes passam |
| `vitest run --maxWorkers=1 tests/qa.regularidade-b3.test.ts` (server) | 9 passam |
| `vitest run --maxWorkers=1 src/regularidade.test.ts` (packages/contratos) | 22 passam |
| `vitest run --maxWorkers=1 src/businessmap/apontamento` (packages/metricas) | 113 passam |

Medida do p95 com banco falso (teste do autor): 84 pessoas x 13 meses, 23.352 dias lidos, p95 61 ms, corpo 220 KB, contra o limite de 300 ms da ADR 0003. O p95 com o SQL de verdade é do `.pg` (não rodei).

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Interruptor desligado: 404 sem corpo e sem ler o banco (R10-8) | autor `AB-R12` (false e ausente; com consulta inválida; `db.chamadas` vazio; aba segue 200) | desligado, ausente e consulta inválida antes da validação | passou |
| Qualquer chave de consulta: 400 sem eco (R10-3, AB-R1) | autor `AB-R1` (12 chaves, vazia, repetida, colchetes; nenhuma leitura do banco; valor e chave fora do corpo e do log) | consulta vazia vale; chave desconhecida recusada | passou |
| Todas as pessoas, em ordem alfabética, nunca por valor (CA-RG-2, R10-6) | autor `lista em ordem alfabética` (rótulo `Pessoa n`, ordem numérica) e QA `ordem` (nome real sintético: maiúscula, acento, desempate; horas 0 e 90.000 s não mudam a ordem) | caixa e acento; valor extremo das horas | passou |
| 13 meses: 12 fechados mais o em andamento (CA-RG-3, CA-RG-8) | autor `janela fixa de 13 meses` (lista e `janela` 2025-11 a 2026-11, último `em-andamento`) | primeiro e último mês | passou |
| Dia com ausência fora da conta e fora das classes (CA-RG-5) | autor `classifica pela biblioteca` (ausência e sábado) e QA `ausencia` (ausência com 3.600 s e com 0 s: contam num campo só, não viram `abaixo`) | ausência com hora e com 0 s | passou |
| Terceiro some no 31º dia sem apontamento e aparece no 30º (50a, R10-5) | autor `AB-R4` (29, 30, 31 dias, dia da coleta, CLT vigente/fechado, sem coleta) e QA `terceiro` (linha de 0 s não vale; data depois da coleta não vale; 25/10 some, 26/10 aparece) | 29/30/31; 0 s; futuro | passou |
| Amostra pequena de 1 a 19 dias, com `pctCompleto` (11a, CA-RG-6, 25, 30) | QA `amostra` (1, 19 e 20 dias na conta: `amostraPequena` verdadeiro, verdadeiro, falso; `pctCompleto` 100; estado `fechado`) e autor (18 dias) | mínimo, 19 e 20 | passou |
| `pctCompleto` inteiro arredondado, única porcentagem (57b, CA-RG-25, 28, 31) | autor (57 de 12/21) e QA `pctCompleto` (2 de 3 = 67) | arredondamento para cima | passou |
| Sem dado: mês antes da carga, sem carga, sem coleta (CA-RG-7, 29) | autor (3 casos) | antes de `inicio_carga`; sem carga; sem coleta | passou |
| `Cache-Control: no-store` em toda resposta (AB-R7) | autor (200, 400, 404, 421 e 500; sem `Access-Control-*`) | todos os status | passou |
| Nenhuma chave de pessoa além das permitidas (R10-2, AB-R3) | autor `AB-R3` (chave a mais em raiz, pessoa e mês vira 500 sem o dado) e QA `chaves` (JSON cru: toda chave está na lista fechada; sem segundos, ausência, subgrupo, média, meta, posição, faixa, ranking) | chave extra em três níveis | passou |
| Nome só com o interruptor de nome e rede interna (AB-R11); `Host`/`Origin` 421 (AB-R6); log sem corpo, rótulo nem `pessoa_ref` | autor `AB-R11`, `AB-R6`, `log` | XFF forjado; sem rede com hosts; 421 antes do 404 | passou |
| Perímetro do papel: só colunas do GRANT, sem tabela de pessoa nova (AB-R2, AB-R8) | autor `AB-R2 e AB-R8 (rota)`; o 42501 do `dspd_api` está no `.pg` (não rodei) | coluna fora do GRANT | passou na rota; `.pg` pendente |

## Vermelho antes do verde e mutação

Os testes novos do QA são de regra e de borda; a rota e a função não existem na base, então o vermelho na base é trivial. A prova que vale é a mutação, numa cópia por `git archive` em pasta de `mktemp -d` (nunca na worktree), rodando o arquivo do QA e o do autor (53 testes; controle verde):

| Mutante (arquivo: trecho) | Resultado | Quem mata |
| --- | --- | --- |
| `regularidade.ts`: `DIAS_DO_TERCEIRO = 31` | morreu (3 testes) | autor `AB-R4` e 2 do QA |
| `regularidade.ts`: `DIAS_DO_TERCEIRO = 29` | morreu (3 testes) | autor `AB-R4` e 2 do QA |
| `regularidade.ts`: sem `d.segundos > 0` | morreu (1) | QA `terceiro` |
| `regularidade.ts`: sem `d.data <= ultimaColetaOk` | morreu (1) | QA `terceiro` |
| `regularidade.ts`: `Math.round` vira `Math.floor` | sobrevivia ao arquivo do autor; morreu com o QA `pctCompleto` | QA |
| `rotas.ts`: `deps.regularidade === true` vira `!== false` | sobreviveu: equivalente neste arquivo, porque `app.ts` já passa o interruptor como booleano estrito e o teste de 404 com o valor ausente (autor) passa pela montagem | equivalente aceito |

## Observações sem achado

- Dia de ausência isolado abre o período ativo: uma pessoa cujo único registro do mês é uma ausência fica com os demais dias úteis até hoje como `sem` (21 dias em outubro no caso testado). É o que a biblioteca (B2, `periodoAtivoDe`) faz; não é erro do B3 e a regra do período ativo é do B2. Registrado para o parecer de produto.
- A ordem dos meses do contrato é a do calendário (mais antigo primeiro); a especificação (D-6, CA-RG-3) manda mostrar do mais recente ao mais antigo. A inversão é do F1b.

## Revalidação do delta 5488d11b..a6ac0aad (head a6ac0aad)

Sem PR e sem pipeline: não afirmo CI verde (sem linha `- ci:`). Vitest com `--maxWorkers=1`; sem PostgreSQL (o `.pg` segue pendente do `bateria`).

| Obrigação do delta | Teste | Resultado |
| --- | --- | --- |
| Interruptor só com `1` liga (R10-8, A3 do review): 0, vazio, ausente, true, sim, ` 1`, `01`, `2` desligam; vazio, true, sim e 2 recusam a partida; a entrada api usa a função | autor `apontamento-config` (3 casos novos) | passou; mutantes `!== '0'` e `=== '1' ou === ''` morreram |
| Contrato recusa janela que não é de 13 meses seguidos até `ate`, mês fora da sequência e em-andamento fora do último mês (A4) | autor `regularidade.test.ts` (3 casos novos) | passou; mutantes sem cada uma das três checagens morreram |
| Rota irmã segue sem `responsavel`, `user_id`, `realname` (A5) | autor `apontamento-rota` | passou |
| Teste do QA `qa.regularidade-b3` | 9 casos | continua verde |

Execução: server (`apontamento-config`, `qa.regularidade-b3`, `apontamento-rota`, `apontamento-regularidade`) 4 arquivos, 297 passam; packages/contratos `src/regularidade.test.ts` 25 passam.

Mutação numa cópia `git archive` em pasta de `mktemp -d` (nunca na worktree; controle verde antes de cada mutante): 5 mutantes, os 5 morreram (M1 `valor !== '0'`, M2 vazio liga, M3 em-andamento em qualquer mês, M4 `janela.ate` não confere, M5 mês fora da sequência). Nenhum sobrevivente.

O achado A1 (ordem dos meses para o F1b) segue como recomendado; nada no delta o muda.

## Achados

- A1 (recomendado) packages/contratos/src/regularidade.ts:80 · o contrato entrega os meses do mais antigo ao mais recente e a especificação (CA-RG-3, D-6) pede a tela do mais recente ao mais antigo; o F1b precisa inverter na leitura e ter teste dessa ordem, sem recalcular nada no navegador (CA-RG-31).
