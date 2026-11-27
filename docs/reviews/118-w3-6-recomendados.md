---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: test/118-w3-6-recomendados
commit: be6d988bb3504b8d219abb732ecf2bc040885b41
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 118-varredura-de-sentido, E6.509 (pacote W3-6: K-795, K-796, K-788)

Objeto: os commits `6a64f6740` (K-795), `ca75e6ebc` e `925e3df88` (K-796) e `7e2d158b3` (K-788) na branch `test/118-w3-6-recomendados` (worktree `/home/rodrigoisensee/MetricasDSPD-wt/w3-6`). A `develop` atual (`3edf930f6`) entrou por merge limpo em `be6d988bb`. O merge só traz `CLAUDE.md`, de 1 linha. Contra a `develop` são 6 arquivos, com 32 linhas a mais e 4 a menos. O código de produção muda em 1 linha, o tipo em `packages/metricas/src/businessmap/modelo.ts:43`, e por isso o pacote vai a grupo de versão.

## Parecer
**Reprovado.** Há 1 bloqueante (A1), um ajuste de formato que cabe numa linha.

- **K-796 (tipo).** `DimCard.granularidade` passa a ser `Granularidade | null`. É o que o normalizador já grava desde o K-731 (`normalizador.ts:387` e `:438`) e o que `mapa.ts:62` já devolvia pelo `campo<T>`. Agora o `T` é inferido com o `null`, sem cast. O `tsc` da raiz passa (`pnpm run typecheck`, rc=0, nos 6 pacotes e no e2e), e nenhum indexador `Record<Granularidade, …>` recebe o campo cru. No grep dos usos fora de teste, as comparações são por `===`/`!==` com literal (`comum.ts:72,109,119`, `indice.ts:141`, `tambem.ts`, `equipePequena.ts`, `extensaoTambemFase2.ts`), e nelas o `null` cai fora sem erro. `seed.ts:57` grava o valor numa coluna que aceita nulo. Os usos de `granularidade` em `web/src` são da granularidade da métrica, de outro tipo, e não tocam o `DimCard`. Sobra um cast que esconde o nulo, e ele já existia antes do pacote (A2, recomendado). O cast `as Granularidade` sai do `testing.ts`, e o `mock.test.ts` agora afirma que o card gerado nunca tem granularidade nula. Isso faz sentido: o gerador só emite story, frente e projeto.
- **K-795.** O caso pg em `projetor-businessmap.pg.test.ts:245-266` é um card do tipo Projeto no quadro 35 que vira Épico na leitura seguinte. O teste afirma `granularidade: null` em `dim_card`, a versão antiga `projeto` intacta com o mesmo `vigente_de` e uma versão nova `NULL` com `vigente_de` maior. Isso guarda as regras "nunca sobrescrever histórico" e K-731 A1.
- **K-788.** O pacote muda só comentário e título dos testes do `preparar-versao`. O texto agora bate com o código: os 20 s de `executarEntrada` só contam depois do SIGTERM. A asserção sobre a fonte não muda.
- Nenhuma regra inviolável é tocada.

## Achados
- A1 (bloqueante) packages/metricas/src/businessmap/testing.ts:103 · prettier --check falha: sobraram os parênteses da retirada do cast. Na base passava; o format:check do pronto cobre packages/. Correção: prettier --write no arquivo.
- A2 (recomendado) packages/mock/src/businessmap/extensaoTambemFase2.ts:183 · o cast para story ou frente esconde o null do tipo novo; card nulo faria o .filter lançar (o gerador hoje não emite nulo). Pular null nas linhas 164 e 176 e tirar o cast. Vira cartão.

## Verificação
- `pnpm run typecheck` (raiz): rc=0, com contratos, metricas, mock, web, server, homolog e e2e.
- eslint dos arquivos do diff: rc=0 na raiz (3 arquivos de `packages/`) e rc=0 em `server/` (3 testes).
- `prettier --check` nos 6 arquivos: o de `testing.ts` é defeito novo (A1). Os 3 testes de `server/tests` também não passam, mas já não passavam na base `13d6aded0`, e `server/` fica fora do `format:check`. Isso não é achado deste pacote.
- vitest: `packages/mock/src/mock.test.ts` 23 de 23; `server/tests/preparar-versao.test.ts` 7 de 7.
- Banco: os `*.pg.test.ts` não foram rodados (regra da prova de banco, `praticas.md`). O autor declara 24 de 24 no pg para o K-795. A prova do pipeline está pendente.
- ci: não há pipeline nem MR para a branch (`glab ci list --ref`: nenhum pipeline). Sem CI verde para citar, e isso também é pendência para a aprovação.
