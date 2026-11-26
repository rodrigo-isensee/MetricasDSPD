---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-marcas-so-producao
commit: 0b43f47726d70d95cc0f1c5c06f1b220886bcf9d
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - marcas e avisos de mudança de critério só na produção (E18.152, decisão 42a)

1.ª rodada (completa, `9680140..d811009`): reprovada por A1 e A2. Esta é a revalidação do delta `d811009..0b43f47` (12 arquivos). A decisão 42a pede que, sem a chave, nenhuma marca nem aviso de mudança de critério apareça em gráfico ou cartão; com `VITE_MARCAS_CRITERIO=ligada` tudo volta como antes; a página Dados mantém o registro. Não há especificação de UX com `CA-n`: as obrigações vêm da decisão 42a e do brief.

Sem PR e sem pipeline: não afirmo CI verde (`- ci:` não gravado). A suíte inteira fica para o CI do PR. Rodei só os testes afetados, com 1 worker, na worktree do front (com `node_modules`).

## Execução (delta)

- vitest, 1 worker: `marcasCriterio`, `o27`, `exportar/modelo`, `percepcao`, `apontamento/revisao-ux`: 123 passam (5 arquivos); `features/preferencias`: 111 passam (3 arquivos).
- Build mock (`vite build`, cópia por `git archive`): sem a variável, nenhum arquivo do bundle traz `VITE_MARCAS_CRITERIO`; com `VITE_MARCAS_CRITERIO=ligada`, o bundle traz `VITE_MARCAS_CRITERIO:` com o valor `ligada`. Sem a variável a leitura é `undefined` e a chave fica desligada.
- E2E não repetido: o delta não toca `e2e/`; SIS-CONS-06 segue como na 1.ª rodada.

## Critério -> teste -> resultado (delta)

| Item da volta | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| A1 aviso de métrica oculta sem a chave | `preferencias.test.tsx` "sem a chave, a métrica oculta não gera aviso de critério"; os testes do aviso agora com `stubEnv('ligada')` | chave desligada e ligada | resolvido |
| A2 O27 "Critério desde" | `o27.test.tsx` "sem a chave, o cartão não mostra..." (a nota fixa segue); o teste CA-7/CA-8 com a chave ligada | chave desligada e ligada | resolvido |
| Texto do arquivo exportado | `modelo.test.ts`: `textoCriterios` sem a chave devolve `[]`; `blocosVisaoGeral` sem a chave tem `criterios` vazio, com a chave tem 1 | chave desligada e ligada | ok |
| Nota do Apontamento (A3 da 1.ª rodada) | `revisao-ux.test.tsx`: sem a chave não traz "Versão vigente"; os de data com a chave ligada | chave desligada e ligada | resolvido |
| Data da quebra do PV1 (decisão do time) | `percepcao.test.tsx`: sem a chave a coluna diz só "Questionário alterado"; com a chave, "em 15/05/2026" | chave desligada e ligada | ok |

## Mutantes do delta (cópia por `git archive` em pasta de `mktemp -d`, nunca na worktree)

| Mutante | Resultado |
| --- | --- |
| M1 `AvisosCriterioOcultas` sem o filtro | morreu (1 falha: "sem a chave, a métrica oculta...") |
| M2 `CartaoO27` sem o filtro | morreu (1 falha: "sem a chave, o cartão não mostra...") |
| M3 `textoCriterios` sem o `return []` | morreu (2 falham) |
| M4 `Tendencia` sem o filtro da data | morreu (1 falha) |
| M5 `CartaoApontamento` sem o filtro | morreu (1 falha) |
| M6 `CartaoMetrica` sem a guarda `marcasCriterioLigadas()` | sobreviveu: equivalente quanto ao texto, porque `AvisoCriterio` já filtra por dentro (M3 da 1.ª rodada); sobra só um `div` vazio com `mt-2`. Ver A5 |

Os mutantes M1 a M5 também fazem o papel do vermelho antes do verde: cada teste novo cai sem a linha da correção.

## Achados

- A4 (recomendado) e2e/tests/intensivo-sistemico.spec.ts:378 · continua aberto da 1.ª rodada: SIS-CONS-06 passa com a chave ligada ou desligada e não prova que a chave desenha a marca; falta e2e do desenho com a chave ligada (hoje só vitest).
- A5 (recomendado) web/src/components/ui/CartaoMetrica.tsx:451 · a guarda nova `p.criterios && marcasCriterioLigadas()` não tem teste que a mate (redundante com `AvisoCriterio`); sem ela sobra um `div` vazio com `mt-2` no cartão. Cosmético, sem texto de critério exposto.
