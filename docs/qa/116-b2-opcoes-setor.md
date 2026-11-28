---
tipo: qa
contrato: 1
pedido: 116-setor-no-acelerato
branch: feature/116-b2-opcoes-setor
commit: 4e1f39845
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# Parecer de QA - 116 B2 (opções da Sustentação com setores e setorId)

Head 4e1f39845, base do lote ad86649ae (B1 mesclada localmente). Local: `vitest run tests/opcoes tests/referencia --maxWorkers=1` no server (4 arquivos passaram, 56 testes; os `.pg` ficam pulados sem banco) e `vitest run --maxWorkers=1` em contratos (16 arquivos, 451 testes). Suíte inteira: só o CI do PR; ainda não há PR/check-run deste sha, então não há linha `ci:`.

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Opções com setores e setorId; ordem alfabética (P-116-1) | `3 equipes, 2 mapeadas...` | ordem de entrada invertida (B antes de A) | passou |
| Equipe sem setor vem sem `setorId` | mesmo teste | ausência da chave | passou |
| Setor sem equipe presente fica fora | `setor sem equipe presente...` | setor mapeado sem chamado | passou |
| Par fora da lista fechada/sobrenome descartado; aviso só com código | `par com setor fora da lista...` | texto inventado, sufixo em caixa alta; sem eco de nome | passou |
| Sem mapa: nada muda (sem `setores`, sem `setorId`) | `sem nenhum mapa...` | lista vazia | passou |
| Esquema aceita resposta antiga e nova; recusa extra e `setorId` vazio | `opcoes da sustentação aceitam...` | `''`, chave extra `quadro` | passou |
| Junção por código, só vigente; BusinessMap não consulta `setor_equipe` | `a junção é parametrizada...` | consulta única | passou |
| Lista real do dono (3 setores, 14 equipes, 6 sem setor) | teste meu, descartável, em cópia | equipe sem setor; só EQ sem mapa => sem `setores`; acentos no slug | passou (não commitado: cobre o que os testes do autor fazem com nomes inventados) |

Nenhum dado do BusinessMap é lido: o diff de `server/src` só acrescenta `lerSetoresAC`, que consulta `ac.ref_dominio` e importa a constante `SETORES_SUSTENTACAO` do lado do Acelerato; nenhuma chamada nova a `*BM`/`ref_quadro`.

Vermelho antes do verde (cópia em `$TMPDIR`, `servico.ts`, `repositorio.ts` e `referencia.ts` voltados a ad86649ae, testes do head):
- server `opcoes-recorte.test.ts`: 4 falharam, 11 passaram (os 4 testes novos).
- contratos `referencia.test.ts`: 1 falhou, 4 passaram (o teste novo).
(`bin/forge-testes` é do repositório Forge; aqui usei a forma manual do projeto.)

Mutação (cópia em `$TMPDIR`, só os arquivos do diff, 10 mutantes; um deles, `ORDER BY ... DESC`, não aplicou o trecho): 7 morreram (junção `<>`, `s.vigente_ate`, filtro da lista fechada, `setores` sempre presente, setor de equipe sem mapa, `setorId` alterado, esquema sem `.optional()`). Sobreviveram 2:
- `rotuloDeSetorSeguro` trocado por `true` em `lerSetoresAC`: equivalente na prática, pois nenhum dos 6 nomes da lista fechada tem sobrenome em caixa alta ou arroba; a guarda é redundante com `includes`.
- `e.vigente_ate IS NULL` (equipe vigente) trocado: ver A2.

## Achados
- A1 (recomendado) server/tests/opcoes-setores.test.ts:82 · "a sustentação não ganha setores" virou nome falso e passa de forma vazia (o mock só responde ao campo `setor_quadro`, o `setor_equipe` volta vazio). Renomear para "sem mapa do Acelerato, a Sustentação não ganha setores" ou remover, pois o caso já existe em opcoes-recorte.test.ts.
- A2 (recomendado) server/src/modulos/referencia/repositorio.ts:104 · o filtro `e.vigente_ate IS NULL` da equipe na junção não tem teste (mutante sobrevive); o mock só confere o texto de `s.vigente_ate`. Cobrir no `opcoes-recorte.pg.test.ts` com equipe versionada (linha encerrada e linha vigente).
- A3 (recomendado) server/tests/opcoes-recorte.pg.test.ts · o `.pg` não foi estendido com `setor_equipe` real (junção SQL só é provada por texto de consulta num mock). Rodou pulado aqui, sem banco; o CI roda.

Provas:
PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-116/package.json · existe
