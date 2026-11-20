---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k449-apontamento-rede
commit: a61110e3f3260395a8706b31e5d7679bdc6686a2
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---
# QA: 110-ship-to-production (K-449, nome oculto com hosts e rede indefinida; faixa sem bits de host, E2.645)

Diff testado: `7cc672f1f..a61110e3f` (5 arquivos). Rodado de dentro de `server/`. A suíte inteira fica para o CI do PR; não rodei o pronto.

## Critério, teste e resultado
| Critério (K-449) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| A2: com `hosts` e sem `rede`, o nome some (200, "Pessoa n", `nomesReais:false`) | `apontamento-rota.test.ts` "K-449: com hosts e sem rede o nome some" | hosts não vazio + rede indefinida | passa; mutante M1 derruba |
| A2: sem `hosts` (ausente ou `[]`) e sem rede, o nome aparece (máquina do dono) | `apontamento-rota.test.ts` "K-449: sem rede e com hosts ausente / vazia" | hosts vazio e ausente | passa |
| A3: faixa com bits de host ligados recusada (`10.1.2.3/8`, `172.16.0.1/12`, `192.168.0.1/16`) em REDE_INTERNA e PROXIES, sem ecoar o valor | `apontamento-config.test.ts` (lista de faixas recusadas) | endereço fora da rede do prefixo | passa; mutante M2 derruba 4 casos |
| Nenhuma resposta oculta carrega nome de pessoa | mesmo teste A2: `body` sem `MARCADOR_NOME`, `respostaApontamentoSchema.parse`, rótulos `^Pessoa \d+$` | resposta | passa |
| Log sem IP | mesmo teste A2: log contém `nome-oculto-fora-da-rede` e não contém `10.244.1.7` nem `10.20.1.5` | log | passa |

Leitura de `rotas.ts:75-83`: o único `req.log.info` do caminho leva só `{ codigo }` e texto fixo, sem endereço. O nome só entra em `montarApontamento` com `nomesReais` verdadeiro.

## Execução
`vitest run tests/apontamento-rota.test.ts tests/apontamento-config.test.ts tests/apontamento-rede.test.ts`: 3 arquivos, 236 testes, todos passam.

## Mutação (restaurada por cópia; `git status` limpo ao fim)
- M1: `deps.rede === undefined ? semHosts :` trocado por `... ? true :` em `server/src/modulos/apontamento/rotas.ts`. Resultado: morreu, 1 falha em `apontamento-rota.test.ts` (o caso "com hosts e sem rede o nome some"); 117 passam.
- M2: remoção da linha do teste de bits de host em `server/src/plataforma/faixas-ip.ts`. Resultado: morreu, 4 falhas em `apontamento-config.test.ts` (`10.1.2.3/8`, `172.16.0.1/12`, `192.168.0.1/16` em REDE_INTERNA e `192.168.0.1/16` em PROXIES).

## Vermelho antes do verde
Não rodei `forge-testes --vermelho` (o pedido pediu só os mutantes). Os dois mutantes equivalem à ausência da correção nas duas linhas e cada teste novo cai nele; isso prova que os testes novos falham sem a implementação.

## Limites
Rota com `hosts` e `rede` definidos: já coberta pelos casos P-110-36 existentes, não mudada. Segurança não declarada aqui (`R-SEGURANCA`).
