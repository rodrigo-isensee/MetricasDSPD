---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl5-diag-trava
commit: e678068882bde4ec0451f15dde526bbcee9824e2
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# QA: lote 5 do backlog, K-186, K-175 e K-176 (E2.279)

parecer: aprovado. Diff `d6b64938..e6780688` (4 arquivos: `scripts/suite-unica.sh`, `scripts/suite-unica.test.sh`, `diagnostico.ts`, `diagnostico-businessmap.test.ts`). Sem PR e sem CI: não afirmo suíte inteira verde; só os dois arquivos abaixo, rodados um de cada vez na worktree. Sem `CA-n` de UX: as obrigações são K-186 (diagnóstico), K-175 e K-176 (trava da suíte).

## Critério, teste e resultado
| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| K-186: 429 esgotado seguido de erro de rede cita só a última falha | `diagnostico-businessmap.test.ts` "a mensagem final cita só a última falha..." | verde; cai sem o reset (M1) | estado `limite429` entre tentativas |
| K-186: nó raiz vazio aparece como raiz | "nó raiz sem campos aparece como raiz..." | verde | nível 0 versus filho |
| K-186: cabeçalho promete só leitura e pede conferir nomes | "promete só leitura, sem campos de pessoa..." | verde (ver A1) | texto do cabeçalho |
| K-175: filho recebe fd 9 fechado; órfão não segura a vaga | `suite-unica.test.sh` 8a | verde; cai sem `9>&-` (M2) | vaga solta após o fim |
| K-175: marca de não aninhar chega ao filho | 8b | verde | n/a |
| K-175: erro do flock recusa e não roda (rc=1) | 8c | verde | flock indisponível |
| K-176: espera passa do teto desiste (rc=1) | 8d | verde | teto estourado |
| K-176: teto inválido (0, abc, 86401, 01) rc=2 | 8e, laço final | verde (4/4) | limites 1 e 86400, zero à esquerda |
| K-176: espera concluída registrada em `esperas.log` | 8e | verde | quem segurava e segundos |

## Provas executadas
- `cd server && pnpm exec vitest run tests/diagnostico-businessmap.test.ts`: `Test Files 1 passed (1)`, `Tests 33 passed (33)`, rc=0.
- `bash scripts/suite-unica.test.sh`: 37 linhas `ok`, nenhuma `FALHOU`, `suite-unica.test: tudo certo`, rc=0.
- Manual, 1 vaga, lock em TMPDIR: com a vaga ocupada por `sleep 3`, `ESPERA_MAX=1` imprime `suite-unica: espera passou de 1s; desisti`, rc_estouro=1; sem teto curto a segunda chamada espera e sai rc_espera=0 e grava em `-esperas.log`: `2026-11-19T08:49:41 pid 23 esperou 1s por [1] pid 7 em <worktree>: sleep 3 : true`. `ESPERA_MAX=abc`: `suite-unica: METRICAS_DSPD_SUITE_ESPERA_MAX inválido: abc (use de 1 a 86400)`, rc_invalido=2.

## Mutação (cópia em TMPDIR; a worktree não foi tocada)
- M1, tirar `limite429 = false;` do `catch` de `diagnostico.ts`: morreu. `× a mensagem final cita só a última falha (erro de rede), não o limite de 429`, `AssertionError: expected [Function] to throw error including 'GET /workspaces: erro de rede (3 tent…' but got 'GET /workspaces: erro de rede (limite…'`, `Tests 1 failed | 32 passed (33)`, rc=1.
- M2, tirar o `9>&-` da linha do filho em `suite-unica.sh` (`METRICAS_DSPD_SUITE_SEGURA=1 "$@"`): morreu. `FALHOU - o filho recebe o fd 9 fechado`, `FALHOU - órfão do comando não segura a vaga (rc=124)`, rc!=0. A terceira linha `FALHOU - test:e2e do package.json...` é artefato da cópia (só `scripts/` foi copiado, sem `package.json`), não do mutante.

## Vermelho antes do verde
O teste de 429 foi visto falhando sem a correção (M1), e os de fd 9 sem o `9>&-` (M2). O teste do nó raiz cai na base por construção (a string `(raiz, sem campos permitidos)` é nova no diff); não o rodei contra a base.

## Achados
- A1 (recomendado) server/tests/diagnostico-businessmap.test.ts:305 · o teste do cabeçalho cobre texto que já existia na base (`diagnostico.ts:312` em `d6b64938`); passa sem a correção, então não prova mudança. Vale como guarda de regressão do texto; não bloqueia.
