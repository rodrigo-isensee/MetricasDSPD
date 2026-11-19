---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-apontamento-nomes-homolog
commit: eac0eb9e83a77534036a4f216015d29f3fd3e6a0
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---
# QA: 110 P-110-36 (nome da pessoa na aba Apontamento só para a rede interna)

Cobre E2.294. Base `d6b64938`, head `eac0eb9e`. Obrigações lidas do desenho `docs/architecture/110-p110-36-nomes-homolog.md` (R8-1 configuração, R8-2 conferência por pedido); não há especificação de UX nova (sem mudança de interface). A suíte inteira roda só no CI do PR (sem PR ainda): aqui rodei só os três arquivos do brief, um de cada vez, em `server/`.

## Achados
- A1 (recomendado) server/tests/apontamento-rede.test.ts:28 · Mutante sobrevivente: remover `isIPv4` da cadeia (rede.ts:18) deixa os 3 testes verdes; falta caso com lixo à esquerda do cliente (`'abc, 10.20.1.5'`, `'fd00::1, 10.20.1.5'`): original dá false, mutante true. Não explorável (lado do atacante).

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| R8-1 partida: HOSTS + nome sem as duas listas recusa | config: "R8-1 (troca a R7-4)" | HOST em 3 escutas, mensagem fixa sem valor | passou |
| R8-1 com as duas listas, aceita sem guarda de escuta | config: "aceita o nome real em ambiente compartilhado" | HOST 0.0.0.0 | passou |
| R8-1 listas só privadas, IPv4, prefixo válido; proxies >= /16 | config: 13 valores x 2 variáveis + "prefixo mínimo" | vazio, 0.0.0.0/0, pública, IPv6, DNS, /33, 10.0.0.256 | passou |
| R8-1 uma lista sem a outra | config: "uma lista sem a outra" | nome 0 e 1 | passou |
| R8-1 produção segue "0" e nginx anexa XFF | config: "P-110-36 (C4)" | compose prod | passou |
| R8-2 XFF da direita p/ esquerda, forja à esquerda | rede: "forjando um IP interno" e "dois saltos" | cabeçalho forjado | passou |
| R8-2 cadeia só de proxies, IPv6, vazio, >10 itens, socket ausente: false | rede: "sem XFF", "IPv4 mapeado..." | vazio, 11 itens | passou (lacuna A1) |
| R8-2 de fora: 200, "Pessoa n", mesma forma, no-store | rota: "da rede interna: o nome aparece; de fora..." | 3 cadeias de fora | passou |
| R8-2 interruptor desligado; 421 antes da conferência | rota: 2 testes | Host fora da lista | passou |
| R8-2 nenhum IP no log | rota: "log: nenhum IP" | 4 endereços | passou |

## Cenários e resultado real
Resposta de fora da rede conferida pelo teste de rota (`app.inject` com `remoteAddress` de proxy e XFF `200.1.2.3`, `10.20.1.5, 200.1.2.3` e ausente): status 200, corpo sem o marcador do nome, `nomesReais:false`, mesmos rótulos "Pessoa n" nos três casos, mesmas chaves do corpo do caso interno, `Cache-Control: no-store`.

Execução (worktree com `node_modules`, `pnpm exec vitest run`, um arquivo por vez):
```
apontamento-config.test.ts  Tests 104 passed (104)  rc=0
apontamento-rede.test.ts    Tests   7 passed (7)    rc=0
apontamento-rota.test.ts    Tests 115 passed (115)  rc=0
```

Mutantes (cópia em `$TMPDIR`, base verde nos três; saída: testes que caem; rc de cada arquivo config/rede/rota):
| Mutante | Resultado | rc |
|---|---|---|
| a1: XFF da esquerda para a direita (`...itens.reverse()` -> `...itens`) | morreu: rede "forjando um IP interno" e "cabeçalho repetido"; rota "da rede interna..." | 0/1/1 |
| a2: não pular proxy (cliente = último da cadeia) | morreu: 4 testes de rede e 1 de rota | 0/1/1 |
| a3: ignora o socket | morreu: rede "cliente direto" e "IPv4 mapeado" | 0/1/0 |
| b1: tira a checagem `isIPv4` da cadeia | SOBREVIVEU (A1) | 0/0/0 |
| b2: não normaliza `::ffff:` | morreu: rede "IPv4 mapeado" | 0/1/0 |
| b3: aceita faixa pública/larga (`faixaPrivada` sempre válida) | morreu: config `0.0.0.0/0`, `8.8.8.0/24`, `10.0.0.0/7` | 1/0/0 |
| b4: aceita IP inválido/IPv6 na faixa (tira `isIPv4`) | morreu: config `10.0.0.256/16` | 1/0/0 |
| b5: sem prefixo mínimo | morreu: config "proxies exigem prefixo mínimo /16" | 1/0/0 |
| c1: IP e XFF no campo do log | morreu: rota "log: nenhum IP" (`10.244.9.9` achado) | 0/0/1 |
| c2: IP na mensagem do log | morreu: mesmo teste | 0/0/1 |
| d1: ligar o nome com HOSTS sem as duas listas | morreu: config "R8-1 (troca a R7-4)": "a partida deveria ter sido recusada" | 1/0/0 |
| d3: guarda de escuta sempre aplicada | morreu: config "aceita o nome real em ambiente compartilhado" | 1/0/0 |
| d2: guarda de escuta com HOSTS mesmo com listas ausentes | equivalente: a partida já é recusada pela regra R8-1; só muda qual mensagem sai | 0/0/0 |

Prova do b1: com teste avulso na cópia (`clienteNaRedeInterna('10.244.1.7','abc, 10.20.1.5')` e `'fd00::1, 10.20.1.5'`), original rc=0 (false como o desenho manda); com o mutante, `expected true to be false`. O lixo está do lado que o atacante controla, então só a mensagem do desenho (cadeia inteira válida) fica sem guarda de teste; por isso recomendado, não bloqueante.

Vermelho antes do verde: o autor não colou `forge-testes --vermelho`; os mutantes acima fazem o papel (cada comportamento novo tem teste que cai sem ele). Não rodei a suíte inteira nem o E2E (CI do PR).

Não coberto (fora do escopo do teste de unidade): C-1 a C-4 do DevOps (a borda ver o IP real, sem NAT) e o smoke em homologação; sem eles a conferência cai em falha aberta se houver SNAT antes do ingress, o que só o smoke de contraprova prova.
