---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: test/110-k427-hosts-literais
commit: d4ef511289a721a96ecfc649eb8cbce103d9a14c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# QA: 110-k427-hosts-literais

Escopo: só testes. Diff sem commit sobre d4ef5112 em `server/tests/apontamento-config.test.ts`: três valores novos na lista de recusa de `APONTAMENTO_HOSTS` (`'::'`, `'a, ,b'`, `'a b.exemplo.com'`), cada um com mensagem fixa e sem eco do valor. Nenhuma linha de produção mudou. Sem suíte inteira aqui: fica para o CI do PR.

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| P-110-27: IPv6 literal sem nome recusado, sem eco | `valor inválido recusa a partida sem ecoar o valor: "::"` | IPv6 mínimo (só separadores) | passou; cai se NOME_DNS e ULTIMO_ROTULO saem (M3) |
| P-110-27: entrada vazia entre vírgulas com espaço recusada | `... "a, ,b"` | item vazio após trim | passou; cai se a lista descarta vazios (M4) |
| P-110-27: espaço dentro do rótulo recusado | `... "a b.exemplo.com"` | caractere fora do alfabeto DNS | passou; cai se o rótulo aceita espaço (M1, M5) |

## Cenários e resultado real
Execução na worktree, vitest do server:

```
$ pnpm exec vitest run tests/apontamento-config.test.ts
 Test Files  1 passed (1)
      Tests  68 passed (68)
rc=0
```

Prova de que cada caso novo falha se a regra afrouxa: cópia da worktree em `$TMPDIR/mut` (o repositório não foi tocado; `git status` só mostra o diff do teste e os dois pareceres), `server/src/plataforma/config.ts` alterado por `sed` a cada mutante e restaurado depois. Todos rc=1.

| Mutante (regra afrouxada) | Casos novos que caíram | rc |
|---|---|---|
| M1: tira `.regex(NOME_DNS)` | `"a b.exemplo.com"` | 1 |
| M2: tira `.regex(ULTIMO_ROTULO_COM_LETRA)` | nenhum dos três (`'::'` segue barrado por NOME_DNS; guarda dupla); 9 outros casos caem | 1 |
| M3: tira as duas regex | `"::"` | 1 |
| M4: `.filter(Boolean)` após o trim | `"a, ,b"` | 1 |
| M5: rótulo aceita espaço (`[a-z0-9 -]`) | `"a b.exemplo.com"` (e `"a b.com"`) | 1 |

Saídas coladas (linhas relevantes):

```
=== M3 sem as duas regex
FAIL ... valor inválido recusa a partida sem ecoar o valor: "::"
rc=1
=== M4 filtra entradas vazias
FAIL ... valor inválido recusa a partida sem ecoar o valor: "a, ,b"
Tests  5 failed | 63 passed (68)
rc=1
=== M5 espaco no rotulo
FAIL ... valor inválido recusa a partida sem ecoar o valor: "a b.com"
FAIL ... valor inválido recusa a partida sem ecoar o valor: "a b.exemplo.com"
Tests  3 failed | 65 passed (68)
rc=1
```

Observações: o teste `o nginx do painel repassa o Host original` também cai em todo mutante, mas é artefato da cópia (faltou `docker/web/nginx.conf` em `$TMPDIR/mut`), não prova de nada; no repositório ele passa (68/68). O mutante M1 listou `"a b.exemplo.com"` entre as falhas. `'::'` só morre com as duas regex fora: é guarda dupla, e o caso novo protege as duas juntas. Vermelho antes do verde pelo `forge-testes --vermelho` não se aplica: o diff é só de dados de teste de uma regra já existente, e a prova equivalente é a mutação acima.
