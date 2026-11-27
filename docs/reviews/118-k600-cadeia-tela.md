---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/113-k600-l5b3b-notas
commit: 848e74f22f50c8b1d3ec5c4479f2af055a8aeab3
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Revalidação do code review: tela dos dois modos do Apontamento (K-600, L5b3b) nos pacotes 0.12.0 (E6.547)

Repositório do front (gitlab-front). Volta do parecer E6.410 (head `ac1d13d0`, reprovado só pelo A1, o A3 do pedido 113: contratos 0.9.2 sem `modo`). Head revisado `848e74f2`, igual ao `git ls-remote gitlab-front`; contém a `develop` do front atual (`93943aaa`). Sem MR aberto (`glab mr list`).

## Delta lido

- **`72dee377`**: só os pareceres de QA e review da E6.410/E6.411.
- **`848e74f2`** (merge de `gitlab-front/develop` `93943aaa`, E6.538): `git diff-tree --cc` mostra só `web/package.json` e `pnpm-lock.yaml`, nos dois com contratos, metricas e mock em 0.12.0 no lugar de 0.9.2 (cadeia) e 0.10.0 (develop). `taticas.tsx`, `BarraFiltros.tsx`, `codec.ts`, `useFiltros.ts` e `filtrosParaQuery.ts` saem iguais à develop (`git diff 93943aaa 848e74f2` vazio nesses arquivos).
- **Nada da cadeia se perde:** nos cinco arquivos acima, o lado da cadeia (`1939dcf1..72dee377`) era só o pin do 0.9.2 (`TIPO_ID[t]` vira `idDoTipo(t)`, sai o `| ''` e o `as never`); o lado da develop (W2-F7, 0.10.0) faz a mesma troca e vai além (tipo com nome real em `tiposDe` e `idDaOpcaoDoTipo`). Todo arquivo de `web/` tocado pela cadeia e não pela develop fica igual ao da cadeia no merge (laço sobre `git diff --name-only`: nenhuma perda); os de `features/apontamento` não têm conflito.
- **A1 (A3 do 113): cai.** O contratos 0.12.0 instalado exporta `MODOS_APONTAMENTO = ['projeto', 'equipe']` e o `consultaApontamentoSchema` tem `modo` opcional nesse enum (sonda S1); o front envia `modo` sempre (`api.ts:13`) com os mesmos dois valores.

## Execução (só teste leve, ordem do dono de 27/11 15:35)

- `npx tsc -b` em `web/`: rc 0.
- `eslint` em `taticas.tsx`, `BarraFiltros.tsx` e `apontamento/api.ts`: rc 0. `prettier --check` neles e no `package.json`: "All matched files use Prettier code style!".
- `vitest run apontamento/api.test.ts apontamento/modo.test.tsx complementares/taticas.test.tsx --maxWorkers=1`: 3 arquivos, 70 testes verdes.
- ci: pendente (sem MR aberto); o merge exige o CI verde do MR.

## Achados

- A1 (recomendado) web/src/features/apontamento/types.ts:29 · MODOS_APONTAMENTO e ModoApontamento redefinidos à mão; o contratos 0.12.0 já os exporta. Importar do pacote (fonte única de tipos).

## Sondas

- S1 · `consultaApontamentoSchema.safeParse({ modo })` com o contratos 0.12.0 da worktree, para cada valor de `MODOS_APONTAMENTO` e para `xyz` · espera: projeto e equipe aceitos, xyz recusado · obtido: projeto true, equipe true, xyz false (`invalid_value`)
