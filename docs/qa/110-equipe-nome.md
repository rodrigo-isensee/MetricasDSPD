---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-equipe-nome
commit: 7e94b65d7d81edea734956da65233cae44c55073
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---
# QA: 110-ship-to-production (E2.274, equipe pelo nome e setor)

Correção urgente do back: o filtro de equipe do fluxo (base real) mostra o nome legível (nome do workflow no lugar de "Workflow N") e devolve `setorId` por equipe. Sem especificação de UX nova; as obrigações vêm do brief (rótulo legível, id estável, setor só com quadro mapeado, sem coluna de pessoa).

## Achados
- A1 (recomendado) server/src/modulos/referencia/repositorio.ts:35 · a regra de rótulo (CASE do nome provisório) não é guardada por teste unitário: o mutante "t.nome AS rotulo" sobrevive, pois o dublê devolve o rótulo pronto. Cobre-o o pg novo, que o CI do grupo pg deve rodar.

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Rótulo legível, id pelo nome gravado, setorId do quadro | opcoes-equipes-nome-setor.test.ts (caso 1) | id = slug(ref_time.nome); contrato Zod aceita | passou; mutantes a2 e c morrem |
| Quadro sem setor no dicionário: sem setorId | opcoes-equipes-nome-setor.test.ts (caso 2) | quadro fora do dicionário | passou; mutante b morre |
| Consulta liga ref_workflow e ref_time_workflow, sem coluna de pessoa | opcoes-equipes-nome-setor.test.ts (caso 3) | sem `registrado_por` | passou; mutante a1 morre |
| Consulta real no banco (CASE, vigência, situação, DISTINCT ON, grant do `dspd_api`) | opcoes-equipes-nome-setor.pg.test.ts (3 casos, novo) | workflow fechado, situação fora, inativo, vigência fechada, 2 workflows | escrito, NÃO executado (sem banco) |
| Setores e painel não regridem | opcoes-setores, painel-real-f6, qa-f6-painel, packages/contratos | n/a | passaram |

## Cenários e resultado real
Ambiente: worktree urg-equipe-nome, head 7e94b65d, vitest 5.1.0. Um arquivo por vez.

- opcoes-equipes-nome-setor.test.ts: 3 passed, rc=0
- opcoes-setores.test.ts: 6 passed, rc=0
- painel-real-f6.test.ts: 66 passed, rc=0
- qa-f6-painel.test.ts: 6 passed, rc=0
- packages/contratos (`pnpm test`): 13 arquivos, 240 testes passed, rc=0

Mutantes (cópia em /tmp/claude-1000/mut, apagada depois), contra opcoes-equipes-nome-setor.test.ts:

| Mutante | Resultado |
|---|---|
| a1: consulta sem os joins, rótulo = ref_time.nome | morreu: 1 failed (caso 3, `expected ... to contain 'ref_workflow'`), rc=1 |
| a2: serviço devolve `nome: t.nome` em vez do rótulo | morreu: 1 failed (caso 1, deep equal), rc=1 |
| a3: joins mantidos, CASE trocado por `t.nome AS rotulo` | SOBREVIVEU: 3 passed, rc=0 (ver A1; só o pg novo o mata) |
| b: quadro sem setor recebe `setorId` inventado | morreu: 1 failed (caso 2), rc=1 |
| c: id passa a nascer do rótulo | morreu: 1 failed (caso 1), rc=1 |

Id da equipe igual ao de antes: antes `slug(ref_time.nome)` (`lerTimesAtivos`); agora `slug(t.nome)` sobre o mesmo `ref_time.nome`, com o mesmo corte (`vigente_ate IS NULL`, `ativo = true`); o filtro de equipe volta de slug a `dim_card.equipe` por `lerNomesDeEquipe`, sem mudança. O mutante c prova que o id não passa a vir do rótulo. A consulta não lê `registrado_por` (fora da API pelo GRANT por coluna).

Caso de pg: `server/tests/opcoes-equipes-nome-setor.pg.test.ts`, escrito e só tipado (vitest o pula sem banco: 3 skipped). Com o papel `dspd_api` em schema de prefixo próprio, prova: (1) "Workflow N" vira o nome aparado do workflow vigente, nome próprio fica, workflow fechado e situação `fora` não nomeiam nem ligam quadro; (2) inativo e vigência fechada somem, e time com 2 workflows vira uma linha só; (3) ponta a ponta, id = slug do `ref_time.nome`, `setorId` pelo `ref_dominio.setor_quadro`, quadro fora do dicionário sem setor. Também prova o GRANT do `dspd_api` sobre as tabelas lidas. Vermelho antes do verde do pg: não executado, fica para o CI do grupo pg.

Vermelho antes do verde (teste unitário novo): os mutantes a1, a2, b e c são a prova de que o teste cai sem a implementação; `forge-testes --vermelho` não foi rodado (sem commit nesta tarefa).

Pendência: o arquivo pg está não rastreado na worktree; entra em commit de teste do tech-lead antes do push. Suíte completa e e2e: no CI do PR.
