---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k600-modo-back
commit: 7afdcbdb2f519c7665e4002232ef5092983c1550
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---

# QA - K-600 L3 (contrato com `modo`), commit 7afdcbdb

Escopo: só o commit 7afdcbdb (base `e2216dd4`). Plano do desenho: `docs/architecture/113-apontamento-dois-modos.md`, seção 5 (L3) e oráculos (d) e (e). Mudanças sem commit em `packages/metricas` (L4a) ficam fora.

## Critério -> teste -> resultado

| Critério (L3 / oráculo) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Sem `modo`, consulta antiga válida (com e sem filtros; projeto+equipe+setor juntos) | `apontamento.test.ts` "modo (K-600): opcional..."; sonda: `{}` e `modo: undefined` com filtros | sem modo = sem endurecimento | ok |
| `modo=projeto` com `equipe` ou `setor`: 400 só com o path, sem eco | "a mistura é 400..."; sonda HTTP (banco falso, 0 consultas, `details` só `code`+`path`, valor ausente do corpo e do log) | exclusão presa ao modo | ok |
| `modo=equipe` com `projeto`: 400 | idem, com `projeto=98765432101` | exclusão presa ao modo | ok |
| `modo` inválido (`tudo`, `Projeto`, vazio, array, null, número, `projeto,equipe`, repetido) | sonda de contrato e HTTP: 400 em `modo`, sem eco | enum fechado | ok |
| Valores vazios (`equipe=`, `setor=`, `[]`, `projeto=`) com modo | sondas: válidos | vazio = ausente | ok |
| `modo=equipe` com `equipe`/`setor`/`tipo`/`pessoa` válidos | sonda de contrato e HTTP: 200, corpo igual ao sem modo | modo só valida (resposta sem campo novo) | ok |
| Abuso do parecer L1 que toca a consulta (oráculo d, sem eco, sem campo novo de pessoa) | cobertos acima; L1 não traz outro caso de abuso sobre a consulta (A1 do L1 é do recorte, L4b) | n/a | ok |
| `openapi.json` e `docs/api/apontamento.md` | leitura do diff: parâmetro `modo` (enum `projeto`, `equipe`, opcional) e linha na tabela e no histórico; JSON válido | n/a | ok |

## Execução
- `packages/contratos`, 1 worker: 16 arquivos, 451 testes, todos passam.
- `server`, 1 worker: `apontamento-rota.test.ts`, `apontamento-entradas.test.ts`, `times-sem-comparacao.test.ts`: 3 arquivos, 142 testes, todos passam.
- Sondas HTTP descartáveis (arquivos temporários, removidos; árvore conferida): 5 casos 400 de `modo` no padrão da tabela `casos` da rota e 1 caso de 200 (modo válido, kpis iguais ao sem modo e `time-alfa` = 7200 s) passam.
- Vermelho: o arquivo `apontamento.ts` da base `e2216dd4` com o teste novo: `Failed Tests 2 | 29 passed (31)`; falham os dois testes novos "modo (K-600)". Com o código do commit: 31 passam.
- Mutação em `packages/contratos/src/apontamento.ts` (6 mutantes, cada um numa cópia restaurada e conferida): lista proibida do modo projeto vazia; lista proibida do modo equipe vazia; `!vazio(...)` trocado por `!== undefined`; chamada de `conferirModo` removida; `path` vazio; `modo === 'projeto'` trocado por `!== 'equipe'`. Os 6 morreram (`1 failed | 30 passed`).

## Achados
- A1 (recomendado) server/tests/apontamento-rota.test.ts:361 · a tabela de 400 da rota não tem caso de `modo` (mistura, valor inválido) nem caso de 200 com `modo`; a prova HTTP existe só na sonda descartável do QA. Um caso na tabela de `casos` guarda a rota contra um schema que deixe de ser o do contrato. Vira cartão; pode entrar no L4b.

## Observações
- O diff de `docs/api/apontamento.md` reformata as tabelas e dois exemplos JSON (ruído do formatador); o conteúdo só muda na linha `modo` e no histórico.
- `docs/api/openapi.json` não descreve a regra de exclusão (OpenAPI de enum simples); a regra está em `docs/api/apontamento.md`.
- O CI do PR roda a suíte inteira; este parecer não cita check-run (sem PR ainda).
