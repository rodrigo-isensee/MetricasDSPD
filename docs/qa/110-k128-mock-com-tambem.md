---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k128-mock-com-tambem
commit: fd20f1ca
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - K-128: COM_TAMBEM do mock com T11, T13 e T14 (E2.423)

Head `fd20f1ca` (1 commit sobre `9167e63`): `web/src/data/mock/nucleoMock.ts` (a lista COM_TAMBEM ganha T11, T13, T14) e `nucleoMock.paridade.test.ts` (lista espelho). Sem PR: a suíte inteira fica para o CI do PR; aqui rodei só os arquivos que leem T11, T13 e T14 no mock, um de cada vez. Sem plano antecipado (correção sem especificação nova).

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| K-128: o núcleo do mock passa `ctx.tambem` completo a T11, T13 e T14 (paridade com a biblioteca direta) | `nucleoMock.paridade.test.ts` "toda MetricaId: o núcleo clonado é idêntico..." (2 sementes) | métrica que lê a extensão sem ela | ok, 8/8; mutante M1 derruba |
| Telas de T11, T13, T14 seguem lendo o mock | `taticas.test.tsx` 38, `secao.test.tsx` 15, `notas-sem-simulado.test.ts` 2, `origem.test.tsx` 18, `setor-aplicaveis.test.ts` 5 | n/a | ok |
| Fonte mock e transporte inalterados | `MockFonteMetricas.test.ts` 18, `.transporte.test.ts` 19, `datas-divergentes.test.ts` 1 | n/a | ok |

## Mutação
- M1: remover `'T13'` de `COM_TAMBEM` em `nucleoMock.ts`. `nucleoMock.paridade.test.ts` cai em 2 testes (sementes `undefined` e `12345`): `AssertionError: T13 {...}: expected { base: { n: 602, ... } } to strictly equal ...`. `taticas.test.tsx` não cai (38 ok): só a paridade guarda T13. Restaurado com `git show HEAD:web/src/data/mock/nucleoMock.ts > ...`; `git status --short` vazio.
- Limite: a lista espelho do teste (`COM_TAMBEM` em `nucleoMock.paridade.test.ts:72`) é cópia da de produção; esquecer um id nas duas passa. Mitigado pelo comentário do autor, não por teste.

## Execução (um arquivo por vez, `npx vitest run <arquivo>`, em `web/`)
Todos passam: paridade 8, MockFonteMetricas 18, transporte 19, datas-divergentes 1, notas-sem-simulado 2, taticas 38, secao 15, origem 18, setor-aplicaveis 5. Nenhum bug aberto.
