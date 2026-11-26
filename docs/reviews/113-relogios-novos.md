---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-relogios-novos
commit: 1fb968492bffb484d50389c756db0599fc2b933b
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: relógios novos, lotes L1 a L4 (saída do backlog, Equipe e Ciclo; E18.58)

- Branch `feature/113-relogios-novos`, base `develop` em `2d6a0625`, head `f9def919` (1 commit). Diff: 44 arquivos, +341 −50. Código de produção (fora testes, docs, SQL gerado e `testing.ts`): cerca de 80 linhas (`marcos.ts`, `relogios.ts`, `indice.ts`, `modelo.ts`, `criterios.ts`, `gerador.ts`, migração 0049, `normalizador.ts`, `projetor.ts`, `mapa.ts`, `repositorio.ts`, `seed.ts`). Teto H1 respeitado.
- Referências: plano `docs/architecture/113-relogios.md` (branch `docs/113-relogios`, ainda fora da `develop`), decisões do dono 32a e 30a, e as bordas 2a do plano (seção 9, pergunta 2), que o dono deixou ao time.
- Suíte: sem PR, a suíte inteira fica para o CI do PR; este parecer não afirma CI verde. Os `.pg` (48 de 48) foram rodados pelo assistente e não foram rerrodados aqui.
- Testes rodados aqui (vitest 5.1, 1 worker): `relogios.test.ts`, `marcos.test.ts`, `criterios.marco-zero.test.ts`: 32 de 32 verdes. `dim-card-saiu-backlog`, `normalizador-businessmap`, `migracoes.estatico`, `metricas.mapa`: 134 de 134 verdes. Mock `mock.test.ts` e `coletas.test.ts`: 28 de 28 verdes.

## Conferência contra o brief

- **Marco em `derivarMarcos`.** O marco é a primeira entrada em coluna com papel diferente de `backlog`, fora de "Descartado" e de coluna sem referência ou sem papel (`marcos.ts:75-78`). O papel é o do dia, porque o projetor monta os passos com a coluna vigente no dia (`normalizador.ts:260`, `noDia`) antes de chamar `derivarMarcos` (`normalizador.ts:313`), como pede a 30a. Os casos de borda da 2a têm teste: primeira saída, nasce fora do backlog, Descartado, sem referência e ordem de chegada.
- **Migração 0049 aditiva e reversível.** Ela só faz `ADD COLUMN ... NULL`, e o `down` faz `DROP COLUMN`. O SQL gerado, o `consolidado.sql` e o `9000_grants.sql` são iguais (o GRANT por coluna ao `dspd_api` inclui `saiu_backlog_em`). A coluna não é de pessoa (`COLUNAS_PESSOA`). Também foram atualizados o snapshot do esquema e `checksums.json`.
- **Histórico.** `dim_card` é projeção e é refeita pelo projetor com `VERSAO_PROJETOR` `bm-f4/4`. O marco não entra em `dim_card_versao`, e nada append-only é reescrito.
- **Biblioteca.** Os relógios usam `horasUteisEntre` e `du`, sem cálculo próprio. Equipe vai de `saidaBacklog` até a entrega, e Ciclo vai do `compromisso` até a entrega menos o intervalo entregue.
- **Critério T2.6.** `criterio-2026-11-24-tres-relogios` tem data e `afeta: ['O9', 'EI_FL1']` (`criterios.ts:536`). O teste prova que O3, O2 e T7 não são marcados e que esses números não mudam sem o marco.
- **Fontes.** Só o BusinessMap é tocado. O Acelerato não muda (o `hashAcelerato` ficou intacto na regravação da evidência).
- **Hashes.** `hash-base-fase-a.json` e a nota foram regravados pelo script, com o motivo registrado.
- **Commit.** A mensagem segue Conventional Commits em português, mas sem acentos ("saida", "relogios"). Isso não bloqueia.

## Mutantes (cópia por `git archive` em `mktemp -d`, só `relogios.test.ts` e `marcos.test.ts`)

- M1 sem `!c.eh_descarte` no marco: morto.
- M2 sem `c.papel !== null` no marco: morto.
- M3 sem a guarda `m.saidaBacklog === null`: morto.
- M4 `atual.ini > m.compromisso` → `true` (`relogios.ts:26`): **sobrevive**. Ver A2.
- M5 `Math.max(ant.fim, m.compromisso)` → `ant.fim`: **sobrevive**. Ver A2.
- M6 sem `ant.fim !== null`: sobrevive, mas é equivalente (só o último segmento pode ficar aberto, e ele nunca é `ant`).

## Sondas

- S1 · compromisso 04/09, Entregue 09/09, reaberto por Aguardando revisão 10/09, Entregue 11/09 · espera: Ciclo 3 d.u. (sem 09/09 a 10/09, borda 2a) · obtido: Ciclo 4 d.u. em f9def919 (1 segmento, nada descontado); 3 d.u. em 1fb96849
- S2 · compromisso 04/09, Entregue 09/09, Aguardando revisão 10/09, Em desenvolvimento 11/09, Entregue 14/09 · espera: Ciclo 4 d.u. (5 cheio − 1 entregue; a fila conta) · obtido: 4 d.u. em 1fb96849; 2 d.u. com o mutante sem `desde = null`

## Revalidação (volta, head `1fb96849`)

- Delta lido: `forge-check parecer delta docs/reviews/113-relogios-novos.md`, intervalo `f9def919..1fb96849`. No domínio estão só `relogios.ts` (+13 −6) e `relogios.test.ts` (+18). O resto do intervalo são pareceres.
- **A1 resolvido.** O desconto P10 agora sai das transições (`relogios.ts:25-36`). Ele abre na primeira entrada em coluna de papel `entrega` e fecha na transição seguinte com papel conhecido, seja de fila ou de trabalho. O corte é o mesmo do índice, que zera o `entregue` em qualquer coluna com papel (`indice.ts:158-171`). Uma coluna sem referência é ignorada nos dois lados.
- O teste S1 (`relogios.test.ts:70`) falha no código de `f9def919` com "expected 4 to be close to 3" e passa em `1fb96849`. Rodei os dois numa cópia por `git archive` em `mktemp -d`.
- **Efeito declarado contra a borda 2a:** está certo. A sonda S2 é um card reaberto por fila e só depois em trabalho: Ciclo 4 d.u. = 5 cheio − 1 entregue. Sai só o intervalo da entrega até a reabertura, e a fila e o trabalho depois dela contam. É o que a 2a pede ("o tempo entregue sai, o resto do ciclo conta"). Antes, nada era descontado e o Ciclo ficava em 5.
- **O3, O2 e T7 iguais.** `relogiosDe` só é chamado por `o9.ts` e `ei.ts`. O `cicloHU` e os segmentos de `indice.ts` não mudaram, e o teste "O3, O2 e T7 não mudam" segue verde.
- Testes rodados aqui (vitest 5.1, 1 worker, TZ=UTC): `relogios`, `marcos.test`, `criterios.marco-zero`, 33 de 33 verdes. A suíte inteira fica para o CI do PR, porque ainda não há PR. Este parecer não afirma CI verde.
- Mutantes do delta (cópia, os mesmos 3 arquivos): `else if (desde !== null)` → `true` e `papel === 'entrega'` → `false` foram mortos. Sobrevivem `desde = null` removido (`:33`; a sonda S2 o mata com Ciclo 2), `if (!def) continue` removido (`:27`), `??=` → `=` (`:29`, equivalente com uma só coluna de entrega nas fixtures) e M4/M5 do A2 (`tr.timestamp > m.compromisso` e `Math.max`). Ver A3; o A2 segue.

## Riscos de integração (conferidos com `git merge-tree`)

- `fix/113-o21-correcoes` e `fix/113-o1-limite-sem-filtro` acrescentam uma versão logo depois de `VERSAO_CRITERIO_T13_VINCULO_ANTERIOR_CONTA` e no fim de `VERSOES_DA_BIBLIOTECA`. Por isso dão conflito em `criterios.ts`. A resolução é manter as duas entradas.
- `feature/113-o18-regras` mescla sem conflito.
- `feature/113-tipos-nome-real` dá conflito em `normalizador.ts:394-399`: a linha que leva `saiu_backlog_em` é a mesma que troca o `tipo` por `rotuloDoTipo`, e as duas mudanças precisam ficar. Também dá conflito em `criterios.marco-zero.test.ts`: aqui a fixture usa `O13`, lá usa `T15`. Fica valendo a T15, se a versão dos tipos afetar o O13.
- Quem integrar em segundo lugar resolve. O `forge-check pr` aponta quem revalida.

## Achados

- A1 (bloqueante) packages/metricas/src/businessmap/relogios.ts:23 · Resolvido em 1fb96849 (ver Revalidação). Era: o desconto P10 vinha dos segmentos, e o card reaberto por fila (sem segmento novo, K-624) contava no Ciclo o tempo entregue, contra a borda 2a (S1: 4 em vez de 3).
- A2 (recomendado) packages/metricas/src/businessmap/relogios.test.ts:52 · O ramo do compromisso depois de um segmento já entregue (`relogios.ts:26`, a condição e o `Math.max`) não tem teste: M4 e M5 sobrevivem. Inclua um card reaberto cujo compromisso cai entre a primeira entrega e a reabertura.
- A3 (recomendado) packages/metricas/src/businessmap/relogios.ts:33 · O caso reaberto por fila e depois em trabalho (S2) não tem teste: sem `desde = null` o Ciclo desconta duas vezes (2 em vez de 4) e a suíte fica verde. Falta também testar `if (!def) continue` (:27). Inclua S2.

## Pendências

- O plano `docs/architecture/113-relogios.md` ainda está só na branch `docs/113-relogios`. A L6 (briefing 4.1, catálogo do O9, `docs/contratos/metricas/O9.md`) e a L5 (textos do O9 e do EI_FL1) seguem em lotes próprios.
- Depois da promoção, a homolog precisa da reconstrução do projetor (`bm-f4/4`) para preencher `saiu_backlog_em` no passado (Op do plano).
