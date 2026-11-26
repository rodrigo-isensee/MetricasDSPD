---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-t12-area-nao-informada
commit: fd3b586de0267bdee02eb04d7ac37a6b58a77fbb
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: T12 com dado real, "Área não informada" (decisão 44b, E18.165 e E18.170)

Head fd3b586d (revalidação final do delta 3da4daa9..fd3b586d, E18.227; antes 59d5d4d7..3da4daa9, E18.204), base a72295a1 (develop). O E18.165 testou e aprovou o T12 com dado real; este parecer grava o resultado (E18.170) e reconfere os dois testes do QA, ainda não rastreados na worktree.

## Revalidação final (E18.227, delta 3da4daa9..fd3b586d)

- O delta não toca `server/src` nem `packages/*/src`: sobe `packages/contratos`, `packages/metricas` e `packages/mock` de 0.6.0 para 0.7.0, ajusta o texto do changelog e do `docs/architecture/113-t12-contrato.md` e soma um teste de defesa em `guarda-t12.test.ts` (resultado `null`, `undefined`, número, texto e booleano passam intactos pela guarda, sem erro). Comportamento da rota, da guarda e do schema inalterado.
- Rodei com `--maxWorkers=1` `qa.t12.rota.test.ts`, `guarda-t12.test.ts` e `painel-real-f6.test.ts`: 82 passam, 1 cai por timeout de 5000 ms em `painel-real-f6 > sem coluna com limite (0), o O1 mostra o WIP sem limite`. Repetido o arquivo sozinho, o mesmo teste cai de novo (68 de 69); com `-t` nesse teste e `--testTimeout=60000`, passa em 9 s. O teste é de O1/F6, fora do T12 e do delta, e o código sob ele não mudou: é lentidão do `buildApp` sob carga (load average 10 a 13 na máquina compartilhada), não regressão. Fica como teste sensível à carga, sem `skip`.
- `forge-check docs` rc=0 (só o aviso da branch forge/upgrade-0.47.18, alheio ao pedido).
- ci: não afirmado. Sem PR e sem pipeline para a branch; nenhum check-run do `Revisar-sha`.
- Vermelho antes do verde e mutante: não rodados nesta rodada (delta sem código de produção); o teste de defesa novo é do autor e não provei o vermelho dele. Lacuna declarada.

## Ambiente e limite

- ci: não afirmado. Sem PR para a branch, não há check-run `bateria` do `Revisar-sha`; este parecer não vale como CI verde.
- Sem PR e sem pipeline de CI para a branch: não afirmo CI verde. Rodei só os meus cenários, vitest com 1 worker, na worktree do T12.
- Carga da máquina compartilhada; o dono liberou rodar já.

## Execução

- `server/tests/qa.t12.rota.test.ts`: 1 arquivo, 8 testes, 8 passam (5 anteriores, 3 ajustados à guarda, mais 3 com a guarda trocada para true). Junto de `server/tests/guarda-t12.test.ts`: 2 arquivos, 13 testes, 13 passam (vitest --maxWorkers=1).
- `packages/metricas/src/businessmap/qa.t12.criterio.test.ts`: 1 arquivo, 2 testes, 2 passam.

## Revalidação do delta (E18.204)

- O delta troca a nota do T12 por dois ids (`t12-area-nao-informada-todas` e `-parte`) e liga a guarda `NOTA_T12_NA_RESPOSTA = false`: a resposta não traz a chave `notas` até o front fixar os contratos 0.7.0.
- `sem-area`, `misto` e `menos-de-20` esperavam o id antigo; passaram a afirmar a ausência da chave `notas` e a validade no schema 0.6.0 (`resultadoT12.omit({ notas: true }).strict()`) e no `SCHEMAS_RESULTADO.T12`. A linha "Área não informada", o total somado e o `insuficiente` abaixo de 20 seguem afirmados.
- Novos, com a guarda trocada para true do jeito do `guarda-t12.test.ts` (`vi.doMock` do módulo): `sem-area-ligada` (25 sem área: `-todas`), `misto-ligada` (20 mais 5: `-parte`, total 25) e `menos-de-20-ligada` (19 sem área: `-todas`, sem estatística). Valem no schema 0.7.0; o `sem-area-ligada` também prova que a 0.6.0 recusa a chave.
- Vermelho antes do verde e mutante não rodados nesta rodada (sem cópia com dependências na janela); o `guarda-t12.test.ts` do autor tem o mutante da constante true. Declaro como lacuna.

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Demandas sem área viram a linha "Área não informada" e a estatística publica; sem `notas` na resposta (guarda) | `qa.t12.sem-area` (25 sem área) | todas sem área, acima de 20 | verde |
| Com área preenchida não há linha nem nota | `qa.t12.com-area` | nenhuma sem área | verde |
| Mistura: a linha fica por último, com total somado; sem `notas` (guarda) | `qa.t12.misto` (20 mais 5) | parte sem área | verde |
| Menos de 20 itens não publica estatística (nem total nem linha); sem `notas` (guarda) | `qa.t12.menos-de-20` (19) | limite logo abaixo de 20 | verde |
| Guarda ligada: toda demanda sem área emite `-todas` (25 e 19 itens) | `qa.t12.sem-area-ligada`, `qa.t12.menos-de-20-ligada` | todas sem área, acima e abaixo de 20 | verde |
| Guarda ligada: parte sem área emite `-parte` | `qa.t12.misto-ligada` | parte sem área | verde |
| O T5 segue "Sem dado real" (45a), sem calcular | `qa.t12.t5-sem-dado` | T5 sem dado real | verde |
| A versão de critério do T12 está na biblioteca e marca o período que a cruza, sem marcar T10 nem O1 (T2.6) | `qa.t12.criterio` caso 1 | afeta só o T12 | verde |
| Período anterior à versão não a marca | `qa.t12.criterio` caso 2 | data antes da versão | verde |

Conferi que cada teste cobre o que o nome diz (nomes e asserções lidos).

## Mutantes do E18.165

Feitos numa cópia, não na worktree: nota sempre presente, nota nunca presente, ordem da linha "Área não informada" e a marca afetando o T10. Todos morreram.

## Lacunas declaradas

- Vermelho antes do verde da rota não rodado (nem na rodada anterior).
- Mutante em `origem.ts` não rodado.

## Achados

- A2 (recomendado) server/tests/painel-real-f6.test.ts:495 · teste do O1 estoura 5000 ms sob carga alta (passa isolado com prazo maior); dar prazo próprio ao teste ou à preparação, em cartão depois do merge.
- A1 (recomendado) docs/qa/113-t12-dado-real.md:1 · a não exibição da marca do T12 na homologação (decisão 42a) se prova no item das marcas, não neste parecer; virar cartão depois do merge.
