---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feat/105-k412-k414-k415-porte
commit: 91336ab40d7e941c025a9c79a1c98952c309ecb0
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-19
---
# Review: data do T15 no marco zero (E2.254, P-110-33)

Escopo: `f71e9395..e171fe25` (um commit, 3 arquivos: `packages/metricas/src/core/criterios.ts`, `criterios.marco-zero.test.ts`, `docs/api/metricas.md`). Só leitura, sem rodar a suíte; ela fica para o CI do PR. Contra P-110-29 (marco zero em 2026-11-19), P-110-33 (T15 conta a partir de 19/11, sem marcação) e a decisão técnica E2.252 (opção a: lista nominal, filtro `>=` marco intacto para as outras versões).

## O que confere
- `VERSAO_CRITERIO_T15_TAMANHO_SPRINT` (`criterios.ts:417`): id `criterio-2026-11-19-t15-tamanho-sprint`, data `2026-11-19`; o comentário cita P-110-33. O `descricao` e o `afeta: ['T15']` não mudaram.
- `VERSOES_DO_MARCO_ZERO` (`criterios.ts:482`): lista nominal só com o id novo, no padrão da `NASCIDAS_DEPOIS_DO_DESCARTE_NATIVO`. O filtro novo em `marcacoesNoPeriodo` (`criterios.ts:504`) exclui só pelo id; o filtro `v.data >= marco` segue igual para as demais versões. Cumpre a E2.252 sem mudar a P-110-29.
- Comentário do `MARCO_ZERO_CRITERIO` atualizado com a exceção nominal.
- Testes no módulo real (`vi.importActual`): T15 de 19/11 não marca, tanto pela lista da biblioteca (`versoes = []`, a T15 entra por `VERSOES_DA_BIBLIOTECA`) quanto passada explicitamente; outra métrica com versão de 19/11 marca; versão de 20/11 marca. Sem o filtro novo, o primeiro caso falharia (19/11 >= marco e dentro do período `2026-10-01..2026-12-31`): o teste cobre o ramo.
- `docs/api/metricas.md:115` cita o id novo.
- Troca de id sem risco de histórico: o id antigo não está em `origin/develop`, `origin/homolog` nem `origin/main` (`git grep -c` = 0 nos três) e as versões da biblioteca não são gravadas em `ref_versao_criterio` (os INSERT são só os de domínio do coletor). Nada sobrescrito.
- Regras invioláveis: só BusinessMap, sem métrica individual, cálculo segue pela biblioteca (T2.5).

## Id antigo (`git grep` em `e171fe25`)
`git grep -n 'criterio-2026-11-17-t15' e171fe25` (fora de pareceres, pedidos e briefs) acha uma linha: `changelog.d/feat-105-tamanho-sprints.md:3`, o fragmento da nota de release do T15, que ainda dá `criterio-2026-11-17-t15-tamanho-sprint` como a versão de critério. Esse texto vai para a release com um id que não existe mais no código.

Volta 0 (`e171fe25`), reprovada só por este achado, hoje resolvido: A1 (bloqueante) changelog.d/feat-105-tamanho-sprints.md:3 · o fragmento da release citava a versão de critério `criterio-2026-11-17-t15-tamanho-sprint` como vigente; o código e docs/api/metricas.md já usavam `criterio-2026-11-19-t15-tamanho-sprint`.

## Volta 1 (E2.258): delta `e171fe25..91336ab4`
Lido só pelo `forge-check parecer delta docs/reviews/105-t15-data-marco.md`: no domínio, 5 arquivos (`changelog.d/feat-105-tamanho-sprints.md` e os `package.json` de `packages/contratos`, `packages/metricas` e `packages/mock`, mais `packages/metricas/src/core/criterios.marco-zero.test.ts`); fora dele, só os pareceres de `docs/qa/` e `docs/reviews/`. Um commit, `91336ab4` (P-110-34, E2.254, E2.255).

- A1 resolvido (changelog.d/feat-105-tamanho-sprints.md:3): o fragmento cita `criterio-2026-11-19-t15-tamanho-sprint` e a P-110-33 (o T15 conta a partir do marco zero de 19/11, sem marcação). `git grep -n 'criterio-2026-11-17-t15' 91336ab4` fora de pareceres, pedidos e briefs: vazio.
- Versão 0.2.0 nos três pacotes (P-110-34): `contratos`, `metricas` e `mock` saem de `0.2.0-rc.1` para `0.2.0`, iguais entre si (ADR 0034, item 4). `git grep -n '0.2.0-rc' 91336ab4` acha uma linha só, histórica: `docs/reviews/102-k309.md:54` (a tag `v0.2.0-rc.1` do app); nenhum `package.json` nem lock em rc.
- Sem colisão com versão publicada: `origin/develop` e `origin/homolog` têm os três pacotes em `0.1.0`, e o registry do GitDev só recebeu a `0.1.0` (pedido 110, histórico de 2026-11-18 14:06 e 23:16); a `0.2.0-rc.1` nunca saiu desta branch. A tag git `v0.2.0` (31c11b8c, 2026-10-29) é do release do app (`package.json` da raiz), com os pacotes em `0.1.0` nela: outro espaço de versão, não o do registry npm.
- `criterios.marco-zero.test.ts`: só quebra de linha do prettier (desestruturação em `:6-7` e chamada de `marcacoesNoPeriodo` em `:59-62`); mesmos tokens, nenhuma asserção mudou.
- Suíte não rerrodada: fica para o CI do PR; o QA E2.255 aprovou em `e171fe25`. Push de `91336ab4` confirmado pelo assistente (ls-remote fora do sandbox).

## Parecer
Aprovado em `91336ab4`: o A1 está resolvido e o delta não traz defeito; a versão 0.2.0 segue a P-110-34.
