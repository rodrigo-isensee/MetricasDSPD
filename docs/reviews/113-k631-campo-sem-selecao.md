---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k631-campo-sem-selecao
commit: 62b14eb679f465eae6b3c7cc96354259ca9d2558
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: campo personalizado sem seleção vira campo_sem_selecao (113, K-631, E18.97)

Diff `90ae6597..90cb192f` (um commit, `90cb192f`): `server/src/modulos/businessmap/allow-list.ts` (12 linhas), `server/tests/allow-list.test.ts` e `server/tests/normalizador-businessmap.test.ts`. 8 linhas de produção, dentro do teto (H1).

## O que foi conferido

- **Conserto.** `reduzirCamposCustomizados` (`allow-list.ts:137-155`) passa a devolver `valor: null` quando o campo do domínio chega sem seleção (`semSelecao`, `allow-list.ts:133-135`), antes de procurar o código no domínio; valor presente fora do domínio continua `desconhecido`. O normalizador (`normalizador.ts:159-161`, K-393) já separava `null`/vazio (`campo_sem_selecao`) de `desconhecido` (`campo_fora_do_dominio`); antes do conserto o ramo `campo_sem_selecao` não era alcançável a partir da allow-list. Como pedido.
- **Fronteira (allow-list do CLAUDE.md).** `semSelecao` só testa se `value`/`values` estão vazios; nada do conteúdo vai à saída. A saída continua `{ field_id, valor }` com `valor` código do domínio fechado, `desconhecido` ou `null`: nenhum nome, texto de opção nem texto livre passa. O teste antigo do E7.86 segue afirmando que a descrição de "Outros" não aparece.
- **Tipo `string | null`.** Consumidores do `custom_fields` do staging: `colunasDeLista` (`normalizador.ts:150`), usada pelo projetor e por `bloqueios.ts:65`, lê `valor` como `unknown` e já trata `null`. Nenhum SQL lê `custom_fields->valor` (`projetor.ts:159` só repassa o JSON). `tsc --noEmit` no `server/` sem erro.
- **Histórico.** Staging append-only com dedupe por hash (`coleta.ts:17`): cards com campo mapeado em branco ganham uma versão nova na próxima leitura (o payload muda de `desconhecido` para `null`); nada é sobrescrito. O efeito só aparece nos cards relidos depois da entrega.
- **O14 e O27.** A coluna projetada (`origem_demanda`, `causa_raiz`) continua `null` nos dois casos, então os números e os gráficos não mudam e não há mudança de critério de cálculo (T2.6). Muda só a contagem das notas da projeção: campo em branco passa a contar `campo_sem_selecao` em vez de `campo_fora_do_dominio`, o que dá ao diagnóstico do O14/O27 em branco o número certo.
- **Testes novos.** Cinco formas de vazio (`value` ausente, nulo, vazio; `values` vazio; ambos nulos) dão `null`; `value: 'x'` e `values: [{ value_id: 99 }]` seguem `desconhecido`; ponta a ponta até o normalizador com as duas notas.

## Testes e ferramentas

- Rodado aqui, `--maxWorkers=1`: `server/tests/allow-list.test.ts` e `server/tests/normalizador-businessmap.test.ts`, 127 testes verdes.
- Mutantes numa cópia por `git archive 90cb192f` em pasta de `mktemp -d` (nunca na worktree), nesses dois arquivos: sem a guarda `if (semSelecao(c))` morto (1 falho); sem `vazio(c.value)` morto (7); sem `''` em `vazio` morto (1); sem `null` em `vazio` morto (1); sem `vazio(c.values) ||` morto (2); `c.values.every(vazio)` trocado por `c.values.length === 0` **sobrevive** (A1).
- Typecheck, lint e a suíte inteira: CI do PR, ainda não aberto; não afirmo CI verde. O autor relata 520 verdes (E18.95). O pronto inteiro não foi rodado (restrição do brief).

## Revalidação (volta, E18.102)

Delta lido: `forge-check parecer delta`, de `90cb192f` a `62b14eb6`, no domínio: `changelog.d/fix-113-k631-campo-sem-selecao.md` e `server/tests/campo-sem-selecao-qa.test.ts`. Código de produção não mudou.

- A1 resolvido: o teste do QA cobre `values: [null, null]` e `values: ['', null, '']` esperando `valor: null`. Com o mutante `c.values.every(vazio)` trocado por `c.values.length === 0`, numa cópia por `git archive 62b14eb6` em `mktemp -d`, o teste do QA passa 23/23 sem o mutante e falha 2 com ele (`values so itens nulos`, `values so itens vazios`). Morto.
- A2 resolvido: fragmento em `changelog.d/`, seção Corrigido, com o efeito.
- Sem achado novo no delta. Suíte inteira e CI ficam para o PR (ainda não aberto); não afirmo CI verde.

## Sondas

- S1 · `allow-list.ts:135` com `c.values.every(vazio)` trocado por `c.values.length === 0`, vitest do teste do QA, `--maxWorkers=1` · espera: algum teste falha · obtido: 2 falham, 21 passam (mutante morto; na 1.ª rodada, só com os testes do autor, sobrevivia: 127 verdes)
