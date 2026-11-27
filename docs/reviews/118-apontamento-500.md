---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/113-apontamento-500
commit: 1a2083c47f247b0db38fad3a0f5086b7688c15d2
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Code review: 500 da aba Apontamento (E6.305)

**Escopo:** o commit `1a2083c47`, sobre a `develop` `d18d906c7`. Toca 3 arquivos: `server/src/modulos/apontamento/servico.ts` (5 linhas mudadas), o teste novo `server/tests/apontamento-rota-dado-real.test.ts` e `server/tests/apontamento-rota-projeto.pg.test.ts` (E6.290). Não toca pacote, migração nem dado de pessoa.
**Veredito:** **aprovado**. A causa está certa. Um rótulo da origem com mais de 200 caracteres (`MAX_ROTULO`) passa do teto de `opcaoSchema` e de `linhaDistribuicaoSchema`. Com isso a serialização da resposta falha (`FST_ERR_RESPONSE_SERIALIZATION`, 500). A correção corta, com `cortar()`, os rótulos de projeto, tipo, equipe, setor e subgrupo. Os ids não mudam. Ficam 2 achados recomendados, que não bloqueiam.

## Ferramentas e provas (só teste leve, pela ordem do dono das 09:20)
- ci: pendente. A branch ainda não tem MR. O pipeline do MR roda a suíte completa e a prova de banco do `apontamento-rota-projeto.pg.test.ts` (regra da prova de banco do `praticas.md`). O merge depende dele.
- typecheck: `npx tsc --noEmit -p tsconfig.json` em `server/` deu `tsc_rc=0`.
- eslint dos 3 arquivos do diff, rodado de dentro de `server/`: `eslint_rc=0`.
- prettier: o `--check` acusa os 3 arquivos, mas o `format:check` do projeto não cobre `server/` (`package.json:20`). Não é portão e não vira achado.
- vitest em `server/`, com `apontamento-rota-dado-real`, `apontamento-rota` e `apontamento-classificador`: 3 arquivos e 141 testes passaram.
- Falha antes da correção: pus o `servico.ts` da base `d18d906c7` no lugar e rodei o teste novo. Deu `3 failed | 10 passed (13)`: título de projeto, tipo e equipe com 300 caracteres. Depois restaurei a fonte e conferi `git status` limpo.
- Sonda de não fusão, num arquivo temporário já apagado: projetos `900` e `901`, com 15 linhas cada e títulos de 301 caracteres que só diferem depois do caractere 200. Resultado: `SONDA schema ok`, `opcoes.projetos [['900',200],['901',200]]` e `porProjeto [['900',54000],['901',54000]]`. Os dois seguem separados porque o agrupamento é pelo id: `agrupar(..., dim(l).id)` em `distribuicao.ts` e `matriz.ts`, e `unicos` por id no `servico.ts`.
- Tamanho (H1): 5 linhas de código e um comportamento só.

## Leitura
1. Escopo: só o 500. Os ids (`slug(nome)`, `projetoId`, `typeId` da categoria, código do subgrupo) ficam intactos, e por isso os filtros e o agrupamento não mudam.
2. Regras invioláveis: não há dado de pessoa no diff. O teste usa só `pessoa_ref` numérico. Nada mistura BusinessMap e Acelerato.
3. Mutantes de setor e subgrupo: concordo com o A1 do QA (`docs/qa/118-apontamento-500.md`), que já está registrado e não repito aqui. O mesmo vale para o A2 do QA (par substituto no corte).

## Achados
- A1 (recomendado) server/src/modulos/apontamento/servico.ts:191 · com `nomesReais` ligado, o nome real da pessoa vai para `rotulo` sem corte, e `pessoaApontamentoSchema` tem `max(MAX_ROTULO)`: um nome acima de 200 derruba a aba com o mesmo 500. Raro na origem; cartão para cortar com `cortar()` e um caso no teste da rota
- A2 (recomendado) server/src/modulos/apontamento/servico.ts:216 · `registroIncompleto` segue com `.slice(0, MAX_ROTULO)` à mão (linhas 216 e 218), ao lado do `cortar()` novo: duas formas da mesma regra; trocar por `cortar()` para a correção do A2 do QA valer nos dois lugares
