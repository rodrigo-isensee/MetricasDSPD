---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k668-ap-projeto-b1
commit: 43c3361191172e28382560ab43f16dc50bfdb54d
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# QA K-668 B1 (coleta: projeto é só o tipo Projeto no quadro 35)

Base: c41d51b99. Plano a partir do desenho `docs/architecture/113-k668-ap-projeto.md` e das decisões do dono de 26/11.

| Critério / caso | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Projeto no 35 conta (e filho de outro tipo segue para o pai) | `apontamento-sql.test.ts` K-668, 1º | tipo e quadro certos | passou |
| Projeto fora do 35 não conta; outro tipo no 35 não conta; granularidade fora não conta | idem (cards 2, 3, 4) | quadro, tipo, granularidade | passou |
| Id do tipo vem de `ref_tipo_card` pelo nome | idem (`valores == ['Projeto']`) | sem número no código | passou |
| Sem tipo Projeto (0 linhas ou 2 linhas): ninguém é projeto, com aviso | idem, 2º | vazio e ambíguo | passou |
| Horas fora de projeto não somem (UPDATE só põe NULL, sem DELETE, só o que mudou) | idem, 3º (texto do SQL) | idempotência | passou só no texto do SQL (ver A1) |
| Critério T2.6 da regra, com as duas métricas | `criterios-apontamento.test.ts` | vigência vem do chamador | passou |

## Execução
`npx vitest run tests/apontamento-sql.test.ts tests/criterios-apontamento.test.ts` e os de hierarquia/coleta que casaram o padrão, `--maxWorkers=1`, 5 GB livres: 3 arquivos, 65 testes, todos verdes. Os `.pg` não foram rodados por mim (cabem ao assistente): `apontamento-rota.pg.test.ts` (só mudou a lista de critérios) e o `apontamento.pg` que o desenho previa para o fato com NULL e bit 8.
Vermelho antes do verde e mutação não rodados neste lote (ver A2). Ruído: a coleta no dublê imprime `apontamento_tipo_projeto_ausente` em stderr em dezenas de testes (o dublê não tem `ref_tipo_card`); não falha nada.

## Revalidação (volta E18.425, 10e35ee90, só testes)
`forge-check parecer delta`: 2 arquivos no domínio (`apontamento-banco-falso.ts`, `apontamento.pg.test.ts`). Contra os meus pontos:
- A1 atendido no texto: o CT-35 do `apontamento.pg` agora tem projeto (tipo lido de `ref_tipo_card` pelo nome, quadro 35), card do mesmo quadro e granularidade de outro tipo (não vira projeto), fato com iniciativa NULL e bit 8, comparação com `IS DISTINCT FROM` (o `<>` escondia NULL), 5 fatos preservados e segunda coleta idêntica (idempotência). O dublê passou a casar o novo `SET ... CASE WHEN n.bit = 0`.
- Risco do CT-35 inserir Projeto em `ref_tipo_card` (append-only, sem limpeza): baixo a moderado. Só insere se não houver vigente (idempotente entre rodadas; id 9,6e9+faixa fora de id real); há precedente (`ref-sync-tudo`, `projetor-businessmap`). Ressalva: o schema é o compartilhado da execução e o `apontamento-dicionario.pg` evita deixar resíduo ali ("outros testes supõem a tabela vazia"); um Projeto vigente residual pode falsear teste que espere "tipo ausente" contra o banco real. Condição: o resultado dos três `.pg` do assistente.
- A2 (mutação) segue não feita por mim: o `.pg` é agora o que mata o mutante do `CASE` no UPDATE e depende do verde dele.
Execução local: vitest de `apontamento-coleta`, `k613-qa`, `apontamento-paginas` (usam o dublê tocado), `--maxWorkers=1`: 3 arquivos, 87 testes verdes (disponível oscilou de 4 a 2 GB na rodada). O `.pg` não rodei (do assistente).

## Revalidação (E18.448, delta 10e35ee90 a 0aacd7466, só `server/tests/apontamento.pg.test.ts`)
Um arquivo, +18 linhas, só teste; produção, migrações e grants iguais. Contra o ponto aberto da revalidação anterior (Projeto residual em `ref_tipo_card`):
- A limpeza apaga só o tipo que o próprio teste inseriu: `tipoInserido` só é atribuído logo depois do INSERT, dentro do `if (projeto === undefined)`. Se já havia Projeto vigente, fica `undefined` e o `afterAll` não apaga nada. O `DELETE` é por `tipo_id = $1`, sem tocar outro tipo.
- O gatilho volta mesmo com teste vermelho: o `afterAll` roda também quando um teste falha. `DISABLE TRIGGER`, `DELETE` e `ENABLE TRIGGER` ficam na mesma transação; erro em qualquer passo cai no `ROLLBACK`, e o DDL é transacional no PostgreSQL, então o gatilho não fica desligado. Só `tg_ref_tipo_card_vigencia` (o do `UPDATE OR DELETE`) é desligado; o nome confere com `deploy/sql/0018`, e o `tg_ref_tipo_card_sem_truncate` não atinge o `DELETE`.
- Ressalva menor, sem bloquear: se o `DELETE` ou o `ROLLBACK` lançar, o `throw` pula o fechamento dos pools; só afeta o encerramento de uma rodada já vermelha.
- Execução: sem banco local, o `.pg` não rodei; vale o verde dos três `.pg` no lote do assistente, no head `0aacd7466`. Vermelho antes do verde e mutação seguem como em A2.

## Revalidação (E18.461, delta 0aacd7466 a 43c336119: merge da develop e teste do ramo info)
Produção em `apontamento/` igual (`git diff 0aacd7466 HEAD` sem linha nela); o delta de QA é o teste novo em `server/tests/apontamento-coleta.test.ts` (+ opção `tipoProjeto` no banco falso). O merge da develop não toca o domínio do QA.
- Obrigação: o nível do aviso da hierarquia (`coleta.ts:367`): `apontamento_tipo_projeto_ausente` é `warn`, qualquer outro é `info`. Fronteira: com e sem o tipo Projeto em `ref_tipo_card`. Os dois testes novos leem o stderr e conferem nível e evento; o de `info` é o que faltava.
- Execução (leve, 1 arquivo, `--maxWorkers=1`, sem arquivo de lote em /tmp): `tests/apontamento-coleta.test.ts` 53 de 53 verdes.
- Mutante numa cópia (scratchpad/qa-e18461/, `'warn' : 'info'` trocado por `'warn' : 'warn'` em `coleta.ts`): 1 falhou, 52 passaram. Morreu em "com o tipo Projeto na referência: nível info" (esperado `info`, obtido `warn`). Mutante morto.
- Vermelho antes do verde: o teste de `info` cai sob o mutante, que desfaz a distinção de nível; não há implementação nova a retirar (o delta é só teste).
- A1 e A2 seguem como na revalidação anterior (dependem do `.pg` do assistente); este delta não os mexe.

## Achados
- A1 (recomendado) server/tests/apontamento.pg.test.ts:476 · atendido no texto, vale pelo .pg verde: o desenho (B1, testes) previa `apontamento.pg` com fato NULL e bit 8 e idempotência em duas coletas; o diff só cobre o texto do SQL. Rodar/escrever o .pg antes da homolog, porque o CASE no UPDATE só se prova no banco.
- A2 (recomendado) server/src/modulos/businessmap/apontamento/gravacao.ts:211 · mutação no diff não feita pelo QA (a linha `CASE WHEN n.bit = 0` e o predicado `quadro_id === QUADRO_PROJETOS` têm teste de string e de predicado; o do UPDATE só checa o texto).
