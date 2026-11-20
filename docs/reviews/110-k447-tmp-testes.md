---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k447-tmp-testes
commit: e99e41e26d7dfa2a30ea0bbe35d91844a1ff9972
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Review: TMPDIR nos processos filhos e conflito no docs:gerar (K-447, 110-ship-to-production, E2.613 e E2.618)

Primeira rodada (E2.613): `08ec989d..22f121da`, reprovado com A1 a A4. Revalidação (E2.618, volta única): só o delta `22f121da..89af12c6` (`forge-check parecer delta`), um commit, 7 arquivos no domínio: `tools/docs-contratos/src/{blocos.ts,blocos.test.ts,gerador.ts}`, `server/tests/{ajuda-cli-filho.ts,ajuda-cli-filho.test.ts,job.test.ts,apm-partida.test.ts}`. Fora do delta nada foi relido.

## O que foi conferido no delta

- **A1 (resolvido):** `resolverConflito` (`blocos.ts:62`) resolve só o conflito cujos lados diferem apenas na data da `Revisão:` (`semData`, `blocos.ts:55,77`) ou que está inteiro dentro do bloco gerado sem conter as marcas (`blocos.ts:72-76`); qualquer outro lança `caminho:linha` sem devolver texto. S1 da rodada anterior agora dá erro (`d.md:4`). Conflito com data e texto juntos também recusa (S5).
- **A2 (resolvido):** `achar` (`blocos.ts:20`) recusa a seção `|||||||` (diff3/zdiff3), o conflito aninhado e o sem fechamento, com a linha. S2 agora dá erro `d.md:5 ... diff3`.
- **A3 (resolvido):** `temConflito` (`blocos.ts:45`) exige o trio em ordem; `=======` solto (título setext) não conta e a página volta inalterada (S3). Setext dentro de um lado do conflito desloca o `=======` do meio, mas cai na recusa, não em perda (S6).
- **A4 (resolvido):** `blocos.test.ts` ganhou recusa em texto à mão, diff3, sem fechamento, conflito dentro do bloco, conflito misto e o título setext; o caso de data com bloco mudado foi conferido por sonda (S7: bloco regravado, Revisão de hoje).
- **`gerador.ts:86`:** passa `a.caminho`, então o erro aponta a página real.
- **`ambienteFilhoComTmp` (`server/tests/ajuda-cli-filho.ts:12`):** monta o objeto só com `PATH`, `TMPDIR` (do processo ou `os.tmpdir()`) e o `extra` do chamador; nada mais do `process.env` passa ao filho, provado pelo terceiro caso de `ajuda-cli-filho.test.ts` (`SEGREDO` ausente). Em `job.test.ts:211` e `apm-partida.test.ts:16` o `extra` é só a variável do teste (`JOB_PRONTO`, sondas do APM), como antes. Não há herança de variável sensível.
- **Suíte:** sem PR ainda; a suíte fica para o CI do PR. Sondas rodadas com o `tsx` do `tools/docs-contratos` contra o head 89af12c6; testes novos não rerrodados (brief sem pnpm).

## Sondas

- S1 · conflito em nota à mão fora do bloco · espera: erro com caminho e linha · obtido: `d.md:4: conflito de merge em texto fora do bloco gerado e da data de Revisão`
- S2 · conflito diff3 na linha Revisão · espera: erro · obtido: `d.md:5: conflito de merge no estilo diff3/zdiff3`
- S3 · página limpa com título setext `=======` · espera: `temConflito` false e página inalterada · obtido: `[false, true]`
- S4 · conflito só na data da Revisão, bloco igual · espera: página limpa, Revisão de hoje · obtido: página limpa, `Revisão: 2026-12-01.`
- S5 · conflito com data e uma linha de texto diferentes · espera: erro · obtido: `d.md:3: ... resolva à mão`
- S6 · setext dentro de um lado do conflito · espera: erro, sem perda · obtido: `d.md:3: ... resolva à mão`
- S7 · conflito só na data, bloco mudado · espera: bloco novo e Revisão de hoje · obtido: bloco `b`, `Revisão: 2026-12-01.`
- S8 · regex do teste aninhado no head e sem o throw de `blocos.ts:26-29` · espera: casa no head, não no mutante · obtido: head `docs/n.md:5: ... aninhado ... (aberto na linha 3)` casa; mutante `docs/n.md:5: ... fora do bloco ...` não casa

## Teste do conflito aninhado (111, E3.2)

Só o commit `e99e41e2` (`git show HEAD`): um caso em `tools/docs-contratos/src/blocos.test.ts:78-83`, 7 linhas, só teste. Nada fora dele relido.

- **Mensagem e linha:** a regex `/docs\/n\.md:5: .*aninhado.*linha 3\)/` prende o caminho, a linha do segundo `<<<<<<<` (5) e a linha onde o primeiro foi aberto (3), que conferem com a página montada por `comConflito` (cabeçalho nas linhas 1-2, miolo a partir da 3).
- **Cai se o throw sair:** sem `blocos.ts:26-29`, o segundo `<<<<<<<` reabre o conflito, o trio fecha e `resolverConflito` lança outro erro na mesma linha 5 (texto fora do bloco). Só o `aninhado` e o `linha 3)` da regex separam os dois, e por isso o teste cai (S8, rodado com o `tsx` do `tools/docs-contratos` sobre cópias em pasta temporária, sem tocar a worktree). Uma regex só com `docs/n.md:5:` passaria no mutante; a escolhida não passa.
- **Suíte:** sem PR ainda; a suíte fica para o CI do PR (brief sem pnpm).
