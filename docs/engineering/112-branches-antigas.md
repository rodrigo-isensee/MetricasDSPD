---
contrato: 0
---

# 112 E1.156: branches antigas, reavaliação contra a develop (K-331 e K-125)

Análise do tech-lead, só leitura (`git log`, `git rev-list`, `git diff`, `git merge-base`), contra
`origin/develop` em `fece0281` (2026-11-21). Repete, com a develop de hoje, a análise do pedido 110
(`110-branches-antigas.md`, feita sobre `d6b64938`), que é ancestral de `fece0281`. Nenhuma branch foi
apagada, enviada ou mesclada: **apagar é do dono**.

Método: para cada branch, os arquivos dos commits sem merge fora da develop
(`git log --no-merges --name-only --format= origin/develop..<ref>`) e a diferença da ponta para a
develop só nesses arquivos (`git diff --stat origin/develop <ref> -- <arquivos>`). As do 011 entraram
por squash, então também comparo a ponta com o commit de squash que a integrou. Todos os squash
citados estão na história de `origin/develop` (`git log origin/develop`).

## Onde cada branch existe

| Branch                             | Local                                  | `github/`  | Commits sem merge fora da develop |
| ---------------------------------- | -------------------------------------- | ---------- | --------------------------------- |
| `fix/k313-k307-web`                | `e4189cf8` (ancestral da do `github/`) | `5240e4e7` | 8 (6 na local)                    |
| `feature/077-l7-sust-real`         | `6a7ab1e4`                             | `6a7ab1e4` | 9                                 |
| `fix/k174-docs-contratos-carga`    | `e90993ee`                             | `e90993ee` | 1                                 |
| `feature/087-k215-recorte-sust`    | `5e051a37`                             | `5e051a37` | 1                                 |
| `feature/011-metricas-tambem-back` | não                                    | `21fca162` | 53                                |
| `feature/011-fase2-back`           | não                                    | `11113d0c` | 2                                 |

Nenhuma existe no `origin` (GitDev): estão no `github` (congelado) e, as quatro do K-331, também como
branch local. A local `fix/k313-k307-web` é anterior à do `github/` (`git merge-base --is-ancestor`
verdadeiro); a análise vale para as duas.

## Resumo

| Branch                             | Conteúdo na develop?                                               | Recomendação                     |
| ---------------------------------- | ------------------------------------------------------------------ | -------------------------------- |
| `feature/011-metricas-tambem-back` | sim, inteiro (#92 e pareceres pelo #241)                           | descartar                        |
| `feature/011-fase2-back`           | sim, pelos #105, #107 e #109; o R$ do E7 saiu de propósito no #114 | descartar                        |
| `fix/k313-k307-web`                | sim, pelo #380; sobra só texto histórico de parecer                | descartar                        |
| `feature/077-l7-sust-real`         | sim, o Lote 7 pelo #285 (branch `-b`)                              | descartar                        |
| `fix/k174-docs-contratos-carga`    | não, e não deve entrar (o K-174 seguiu outro caminho)              | descartar (SHA anotado no K-174) |
| `feature/087-k215-recorte-sust`    | não                                                                | manter; vira PR só com o K-215   |

Nenhuma vira PR agora. O resultado é o mesmo do pedido 110; o que mudou desde então está anotado em
cada branch.

## Evidência por branch

### `feature/011-metricas-tambem-back` (K-125): descartar

- Squash na develop: `f9fc3cd3` "back da fase 1 do pedido 011 (#92)".
- `git diff --stat f9fc3cd3 github/feature/011-metricas-tambem-back`: só `docs/qa/011-back.md` (23 linhas)
  e `docs/reviews/011-back.md` (32), os três commits de revalidação depois do #92.
- `git diff --stat origin/develop github/feature/011-metricas-tambem-back -- docs/reviews/011-back.md docs/qa/011-back.md`
  sai vazio: os dois pareceres entraram iguais pelo `898a888f` (#241).
- Os 53 commits fora da develop são os da branch antes do squash; o diff da ponta contra a develop
  (128 arquivos) é a develop que andou depois, não trabalho novo. Nada sobra.

### `feature/011-fase2-back` (K-125): descartar

- Dois commits sobre o #99 (`3297fda3`, `11113d0c`). O mesmo trabalho entrou em lotes: `1607a5f7` (#105),
  `8516ff85` (#107) e `5ad02ea4` (#109).
- `git diff --stat 5ad02ea4 github/feature/011-fase2-back -- packages server`: 11 arquivos, 46 inserções e
  154 remoções, ou seja, a branch é a versão anterior, com menos teste.
- `packages/metricas/src/businessmap/custo.ts` não existe em `origin/develop` (`git cat-file -e` falha):
  saiu de propósito no `ed6ba46f` "E7 sem R$ (#114)". Trazê-lo de volta contraria essa decisão.

### `fix/k313-k307-web` (K-331): descartar

- Integrada por squash em `358a649e` (#380).
- Dos cinco arquivos dos commits sem merge, só dois diferem da develop:
  - `docs/qa/099-k313-k307-web.md` (3 linhas na do `github/`) e `docs/reviews/099-k313-k307-web.md`
    (na local, o frontmatter com o `commit` anterior e sem a seção da revalidação E3.158): texto
    histórico de parecer, a develop já tem a versão final;
  - `web/src/features/complementares/sustentacao.tsx` (38 inserções, 93 remoções contra a develop):
    a develop andou depois, e a mudança do K-307 está nela (`leituraS12` com `R12`,
    `sustentacao.tsx:355`). Aplicar a ponta reverteria o trabalho posterior.

### `feature/077-l7-sust-real` (K-331): descartar

- O Lote 7 entrou por outra branch: `4d7bcfe2` (#285), com `docs/qa/077-l7-sust-real-b.md` e
  `docs/reviews/077-l7-sust-real-b.md` na develop.
- Os pareceres do Lote 5 (`077-l5-fluxo-real.md` em `docs/qa/` e `docs/reviews/`) são iguais aos da
  develop (diff vazio). Os únicos ausentes são os pareceres da primeira tentativa
  (`077-l7-sust-real.md`), substituídos pelos `-b`.
- O código difere da develop em sete arquivos (`origem.ts`, `origem.test.ts`, `criterios.ts`,
  `servico.ts` e três testes do server: 212 inserções, 934 remoções): é a develop que andou depois;
  aplicar a ponta reverteria esse trabalho, sem nada novo.

### `fix/k174-docs-contratos-carga` (K-331, K-174): descartar, com o SHA anotado

- Um commit, `e90993ee`, só em `tools/docs-contratos/src/insumos.test.ts` (10 inserções, 2 remoções):
  cache de leitura do disco no teste.
- Não está na develop e não deve entrar: o K-174 mediu o custo na biblioteca de tempo e no
  `gerarBaseMock`, e os lotes 1 e 2 do plano do pedido 112 já entraram por esse caminho (!102 e !106,
  caso lento de 560 para 22 ms, conforme o K-174 no quadro). O cache esconderia o sintoma.
  O SHA está anotado no K-174 para recuperar.

### `feature/087-k215-recorte-sust` (K-331, K-215): manter

- Um commit, `5e051a37`, em `web/src/features/sustentacao/VisaoSustentacao.tsx` e no teste novo
  `VisaoSustentacao.test.tsx` (99 inserções, 10 remoções contra a develop; o teste não existe nela).
- É front parcial do K-215, sem review nem QA, que espera o contrato do back-end (organização, tipo e
  equipes vigentes do `ref_dominio`) e a confirmação do dono sobre `textoEquipes`, que supõe a marca
  pela primeira palavra.
- Correção sobre o pedido 110: aquele texto dizia que o front saiu deste repositório; em `fece0281` a
  `web/` segue na develop e recebe commits (`8995ce5c`, 2026-11-21). Então, quando o K-215 andar, o
  código pode virar PR aqui, a partir de uma branch nova sobre a develop (a ponta é antiga e o arquivo
  mudou desde então). Até lá, a branch fica como referência.

## O que fica com o dono

- Apagar as cinco marcadas "descartar": no `github`, `feature/011-metricas-tambem-back` (`21fca162`),
  `feature/011-fase2-back` (`11113d0c`), `fix/k313-k307-web` (`5240e4e7`), `feature/077-l7-sust-real`
  (`6a7ab1e4`) e `fix/k174-docs-contratos-carga` (`e90993ee`); e as cópias locais de
  `fix/k313-k307-web` (`e4189cf8`), `feature/077-l7-sust-real` e `fix/k174-docs-contratos-carga`.
  Os SHAs acima bastam para recuperar.
- Manter `feature/087-k215-recorte-sust` (local e `github`) até a decisão do K-215.
