---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-apontamento-hosts
commit: 696d4e9fe873f88aaeb4b39157a1aa9054757103
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# QA: 110-ship-to-production (APONTAMENTO_HOSTS, P-110-27, E2.83)

Diff testado: 709e15e2..bb4d317e. Referência: ADR 0020 revisão 7, R7-2 e R7-5 (lida em `docs/110-adr-apontamento-hosts`). A suíte inteira fica para o CI do PR.

## Achados
- A1 (bloqueante) server/src/plataforma/config.ts:28 · `NOME_DNS` aceita IP: `0.0.0.0`, `10.1.2.3` e `127.0.0.1` passam em `APONTAMENTO_HOSTS` (reproduzido com a regex). R7-2 manda recusar IP e `0.0.0.0` na partida; R7-5 pede o teste de IP, que não existe.
- A2 (recomendado) server/tests/apontamento-rota.test.ts:391 · Faltam: Host pai (`homol.redeunifique.com.br`), `Origin: https://atacante.exemplo` com Host aceito, 421 com `APONTAMENTO_NOMES` ligado, nome de produção e lista de dois nomes (R7-5).

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Caso do dono: Host homol com a variável = 200 | rota "nome listado aceito" | nome oficial | passou |
| Sem a variável = 421; `localhost` = 200 | rota "lista vazia ou ausente" (undefined e []) | lista vazia | passou |
| Maiúsculas e porta no Host | rota, `HOMOL.toUpperCase():443` | caixa, porta | passou |
| Origin igual ao nome aceito | rota, mesmo teste | Origin | passou |
| Origin diferente do Host (parecido, subdomínio, sufixo) | 3 casos de 421 | Origin fora da lista | passou |
| Subdomínio, sufixo, nome parecido, prefixo no Host | 4 casos de 421, sem corpo e sem eco no log | comparação exata | passou |
| Valor inválido derruba a partida sem ecoar | config, 11 valores (esquema, porta, curinga, barra, espaço, vazio, ponto, `_`) | forma da variável | passou |
| IP e `0.0.0.0` recusados (R7-2) | nenhum | IP | **não coberto; defeito (A1)** |
| Lista de dois nomes | config (normaliza); rota só com um nome | lista | parcial (rota sem dois nomes) |
| Produção `metricas-dspd.prd.redeunifique.com.br` (P-110-28) | nenhum teste; o regex a aceita | nome de produção | só provado por regex, passaria |
| Host pai; Origin atacante com Host aceito; NOMES ligado/desligado (R7-5) | nenhum novo (Origin atacante já existe na R4-5, sem a lista) | Origin, interruptor | lacuna (A2) |

## Cenários e resultado real
- `pnpm exec vitest run tests/apontamento-config.test.ts tests/apontamento-rota.test.ts` (em `server/`): `Test Files 2 passed (2)`, `Tests 154 passed (154)`.
- Sonda da regex `NOME_DNS`: `0.0.0.0 true`, `10.1.2.3 true`, `127.0.0.1 true`, `:: false` (só por conter dois-pontos), `metricas-dspd.prd.redeunifique.com.br true`, `localhost true`.
- Efeito do A1: IP na variável vira nome aceito no Host; o ganho é mínimo contra rebinding, mas a regra do dono (R7-2) o proíbe e `APONTAMENTO_REDE_LOCAL` tem regras próprias.
- Vermelho antes do verde e mutação: não rodados (`forge-testes` é do Forge). Nota: o teste do A1 ainda não existe, então a correção vem com teste que falhe na base.
- Agente que corrige: `node-backend` (recusar IPv4 e IPv6 em `listaDeNomes`, com teste de `0.0.0.0` e `10.1.2.3`).

Bug: A1 registrado como alto neste parecer; sem arquivo em `docs/qa/bugs/` (escrita limitada ao parecer pelo brief).

## Delta (bb4d317e..696d4e9f, E2.94)
- A1 resolvido: `ULTIMO_ROTULO_COM_LETRA` em `config.ts:30`. Sonda da regex (NOME_DNS + último rótulo com letra), rc=0: `0.0.0.0`, `10.1.2.3`, `127.0.0.1`, `2130706433` e `::` recusados; `metricas-dspd.homol.redeunifique.com.br` e `metricas-dspd.prd.redeunifique.com.br` aceitos. Testes de IP novos em `apontamento-config.test.ts`.
- A2 resolvido: `apontamento-rota.test.ts` cobre Host pai, Origin atacante com Host aceito, Host atacante, 421 com NOMES ligado e desligado (sem corpo e sem eco no log), nome de produção e lista de dois nomes.
- R7-4: `APONTAMENTO_NOMES=1` com `APONTAMENTO_HOSTS` preenchida recusa a partida com mensagem fixa sem o valor (HOST 127.0.0.1 e 0.0.0.0 com PUBLICACAO_LOOPBACK); lista vazia não recusa. Coberto por teste, verde.
- Execução: `pnpm exec vitest run tests/apontamento-config.test.ts tests/apontamento-rota.test.ts` -> Test Files 2 passed, Tests 176 passed, rc=0.
- Vermelho antes do verde e mutação: não rodados aqui (`forge-testes` é do Forge); a suíte inteira fica para o CI do PR.
- Parecer: aprovado; sem bugs abertos.
