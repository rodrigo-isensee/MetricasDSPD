---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: chore/118-grupo-0120
commit: b548425653be388c32f2ec5c84611468a9ddffed
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Review da integração do grupo 0.12.0 (E6.488)

Objeto: a branch de integração `chore/118-grupo-0120` sobre a develop `7bb073f68`. São seis merges `--no-ff` (L4b `5c5fc548e`, K-600 modos `3a249b426`, W2-B1 `ea9fcc3c9`, K-768 `9c0c75338`, K-623b `bbcfa1faf`, W2-B3 `7cc16e39c`), o K-760 (`019ebd27d`), a chore 0.12.0 (`0b642c560`), o ajuste de tipos (`8ef708f63`) e os docs gerados O11 e T6 (`09457c2b6`). Por cima vem a develop atual `13d6aded0`, juntada em `b54842565`, que só traz `.forge/versao`. Cada item já foi aprovado na sua branch. Este review cobre só o que a integração acrescenta.

## Parecer
**Aprovado.** Os merges só juntam os dois lados, cada versão de critério aparece uma vez, o código novo está certo e os mutantes do K-760 morrem.

O merge não pode sair ainda: o parecer do QA no mesmo commit (`docs/qa/chore-118-grupo-0120.md`, A1) prova uma falha em `server/tests/dominio-businessmap.pg.test.ts:70-72`. O teste espera 480 linhas e não conta as 346 de `etapa_deteccao_coluna`.
- O defeito vem do próprio K-623b e não do merge. A branch do item (`7dd0a2fad`) já tinha o mesmo `toBe(480)` com a L2a, e o combinado do `bbcfa1faf` não toca esse arquivo.
- Não conto o achado de novo aqui, porque o portão do QA já o bloqueia.
- A correção é só de teste e vira um commit novo. Na volta, leio só o delta desse commit.

### Merges (`git diff-tree --cc -p`)
- **5c5fc548e, 3a249b426, ea9fcc3c9, 7cc16e39c, b54842565:** combinado vazio, sem nenhuma linha diferente dos dois pais. No W2-B3, o `criterios.ts` foi tocado pelos dois lados e mesmo assim saiu sem hunk combinado.
- **9c0c75338 (K-768):** um só arquivo com hunk, `criterios.ts`. A `VERSAO_CRITERIO_E7_NATUREZA_PELAS_FATIAS_T3` (develop) e a `VERSAO_CRITERIO_O7_MESES_MOSTRADOS` (K-768) entram lado a lado, e a lista `VERSOES_DA_BIBLIOTECA` recebe as duas, sem perder nenhuma entrada da develop.
- **bbcfa1faf (K-623b):** cinco hunks, todos de junção:
  - `docs/api/metricas.md`: a seção L1 do K-623b fica ao lado do texto K-707 da develop.
  - `normalizador.ts`: o import `EtapaDeteccao` vem do K-623b e `QUADRO_PROJETOS` vem da develop.
  - `projetor.ts`: os imports de etapa vêm do K-623b e `lerTipoProjetoVigente` da develop. Em `carregarReferencia`, entram `etapasDeteccao` e `tipoProjeto`.
  - `tests/apoio/painel-real-f6.ts`: o arquivo de apoio criado pelo K-763 ganha `etapa_deteccao: null`, a mudança que o K-623b fazia no arquivo único antigo.
- **Versões de critério uma vez cada:** nenhum `export const VERSAO_*` repetido, nenhum `id: 'criterio-…'` repetido e nenhuma entrada repetida entre as 58 de `VERSOES_DA_BIBLIOTECA`. As novas `O15_ETAPA_COLUNA`, `O7_MESES_MOSTRADOS`, `E7_NATUREZA_PELAS_FATIAS_T3` e `VAZAO_COM_BUG_INTERNO` estão definidas e listadas.

### K-760 (código novo, revisado por inteiro)
- `server/src/modulos/apontamento/repositorio.ts:4`: o literal duplicado `METRICA_SETOR_PESSOA_APONTAMENTO` sai. A constante passa a ser uma só, `METRICA_SETOR_PESSOA` de `pessoa-setor/carga.ts:8`, a mesma que a carga grava em `ref_versao_criterio_metrica` (`carga.ts:58`). Ela é interpolada nos dois lugares do SQL: o `CASE` da família (`:163`) e o `WHERE` (`:178`).
- O import é feito pelo índice do módulo, `../businessmap/index.js`, pela ADR 0013 §9. O índice reexporta `pessoa-setor/index.js`. Não há ciclo: nada em `modulos/businessmap` importa de `modulos/apontamento`.
- O valor interpolado é uma constante do código, sem entrada externa, então não há injeção.
- O teste (`criterios-apontamento.test.ts:64-67`) fixa o valor e a interpolação no `CASE`, e já fixava o `WHERE`.
- **Mutantes**, numa cópia em `scratchpad/E6.488/copia`, rodando `criterios-apontamento.test.ts`. O original passou 9 de 9, e os três mutantes morreram:
  - M1, constante da carga trocada para `…-mutante`: 1 falha (`toBe`).
  - M2, o `CASE` com `METRICA_DICIONARIO_APONTAMENTO` no lugar: 2 falhas.
  - M3, o `WHERE` sem a constante: 1 falha.

### Ajuste de tipos (8ef708f63, revisado por inteiro)
São três linhas, todas de semântica entre itens que nenhuma das branches tinha sozinha:
- `etapa_deteccao: null` na fábrica de card de `metricas.rotulo-coluna.test.ts` (o W2-B3 criou o teste, e o K-623b criou a coluna no `LinhaCard`).
- `tipoProjeto: null` na `Referencia` do teste do projetor (o K-623b criou o teste, e a develop criou o campo).
- A troca do import do K-760 para o índice.

Nenhuma lógica muda.

### Chore 0.12.0 (0b642c560)
Tem a mesma forma da chore 0.11.0 (`de95c24d9`):
- os três `package.json` (contratos, metricas, mock) sobem a versão menor juntos (ADR 0034);
- há um fragmento `changelog.d/chore-118-grupo-0120.md` em `### Alterado`, que lista os itens do grupo e diz por que a versão menor sobe.

A trava de versão confirma o salto.

### Docs gerados (09457c2b6)
`O11.md` e `T6.md` foram regenerados. É o achado A1 do review do W2-B3, agora fechado: o `docs:check` passa no head.

### Provas
- `tsc --noEmit` em `packages/contratos`, `packages/metricas` e `server` (o tsconfig do server inclui `tests`): sem saída nos três.
- `eslint` do server nos 4 arquivos de código do diff novo (`repositorio.ts`, `criterios-apontamento.test.ts`, `metricas.rotulo-coluna.test.ts`, `projetor-businessmap.test.ts`): rc 0. O eslint da raiz ignora o `server/`.
- `prettier`: o `format:check` do projeto não cobre o `server/`, e o `repositorio.ts` da develop já não segue o prettier. Por isso, não há regra de formatação a aplicar ali.
- `pnpm --filter server run openapi:verificar`: "openapi.json em dia".
- `pnpm run trava:versao`: "trava-versao: ok, 0.12.0 sobe sobre a publicada 0.11.0".
- `pnpm run docs:check`: "docs:check: ok (2389 páginas Markdown, 71 métricas, 2 eventos)".
- `vitest run` em `projetor-businessmap.test.ts`, `metricas.rotulo-coluna.test.ts` e `criterios-apontamento.test.ts`: 3 arquivos, 43 testes passaram.
- ci: a branch não tem pipeline nem MR no GitLab (`glab ci list --ref`: "No pipelines available"). A suíte completa roda no CI do MR para a develop, que é condição do merge.
