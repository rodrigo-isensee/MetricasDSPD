---
contrato: 0
---

# 110 E2.268: branches antigas do remoto github (K-125 e K-331)

Análise do tech-lead, só leitura (`git log`, `git cherry`, `git diff`), sobre as refs do remoto `github`
(GitHub congelado) já buscadas, contra a `develop` do back em `d6b64938` (2026-11-19). Nenhuma branch
foi apagada nem enviada: **apagar é do dono**. "MR" quer dizer merge request no GitDev; o front-end
(`web/`, `e2e/`) mora hoje no repositório `protheus/metricas-dspd-frontend` (P-110-3), então código
de `web/` não vira MR no back.

Método: `git cherry` não serve para as branches do 011, porque a `develop` recebeu o trabalho por
squash (todos os commits aparecem com `+`). Para cada branch comparei a ponta com o commit de squash
que a integrou (`git diff --stat <squash> <ponta>`) e, para os arquivos tocados pelos commits sem
merge que estão fora da `develop` (`git log --no-merges --name-only develop..<ponta>`), a ponta com a
`develop` (`git diff --stat d6b64938 <ponta> -- <arquivos>`).

## Resumo

| Branch                             | Ponta      | Cartão       | Conteúdo na develop?                                                     | Recomendação                |
| ---------------------------------- | ---------- | ------------ | ------------------------------------------------------------------------ | --------------------------- |
| `feature/011-metricas-tambem-back` | `21fca162` | K-125        | sim, inteiro                                                             | descartar                   |
| `feature/011-fase2-back`           | `11113d0c` | K-125        | sim, pelos lotes #105, #107 e #109; o R$ do E7 saiu de propósito no #114 | descartar                   |
| `fix/k313-k307-web`                | `5240e4e7` | K-331        | sim, pelo #380; sobra só uma seção histórica de QA                       | descartar                   |
| `feature/077-l7-sust-real`         | `6a7ab1e4` | K-331        | sim, o Lote 7 pelo #285 (branch `-b`) e o Lote 5 já estava               | descartar                   |
| `fix/k174-docs-contratos-carga`    | `e90993ee` | K-331, K-174 | não, e não deve entrar                                                   | descartar (SHA no K-174)    |
| `feature/087-k215-recorte-sust`    | `5e051a37` | K-331, K-215 | não                                                                      | manter; não vira MR no back |

Nenhuma das seis vira MR no back. As cinco primeiras repetem a recomendação dada ao dono e a decisão
7a do pedido 104 (2026-11-14 13:35) para as três do K-331; a do 087 fica, como a mesma decisão manda.

## Evidência por branch

### `feature/011-metricas-tambem-back` (K-125): descartar

- Squash na `develop`: `f9fc3cd36` "feat(metricas): back da fase 1 do pedido 011 (10 métricas, 63 ids) (#92)".
- `git diff --stat f9fc3cd36 github/feature/011-metricas-tambem-back` só mostra `docs/qa/011-back.md`
  (23 linhas) e `docs/reviews/011-back.md` (32): o código da ponta é o do #92.
- Esses dois arquivos são os três commits de revalidação depois do #92 (`4d0539e8`, `97fe4921`,
  `21fca162`), e `git diff --stat d6b64938 github/feature/011-metricas-tambem-back -- docs/reviews/011-back.md docs/qa/011-back.md`
  sai vazio: entraram iguais pelo `898a888fd` "traz pareceres antigos para a develop (pedido 073, E7) (#241)".
- Nada sobra. O motivo antigo para manter (pareceres que faltavam na develop, pedido 072) deixou de valer com o #241.

### `feature/011-fase2-back` (K-125): descartar

- Dois commits sobre `b73bad30` (#99): `3297fda3` (E6, T13, O22, O26 e E7 com R$) e `11113d0c` (E8 e T14).
- O mesmo trabalho entrou em lotes: `1607a5f7c` (#105, E6, E7 com R$, E8), `8516ff85e` (#107, T13, T14)
  e `5ad02ea4e` (#109, O22 e O26). Contra o #109, `git diff --stat 5ad02ea4e github/feature/011-fase2-back -- packages server`
  dá 11 arquivos, 46 inserções e 154 remoções: a branch é a versão anterior, com menos teste e regra
  (por exemplo, sem os casos de `bloqueios.test.ts` e `regras.property.test.ts` que a develop tem).
- Os únicos arquivos da branch ausentes na develop são `packages/metricas/src/businessmap/custo.ts` e
  `e7.custo.test.ts`: entraram no #105 e saíram de propósito no `ed6ba46f3` "E7 sem R$ (#114)"; o
  `e7.test.ts` da develop hoje recusa campo de dinheiro. Trazer de volta violaria a decisão do #114.

### `fix/k313-k307-web` (K-331): descartar

- Integrada por squash em `358a649e0` "guarda G2 com SharedWorker e teste de contraste ancorado (K-313, K-307) (#380)".
- Dos cinco arquivos dos commits sem merge, `git diff --stat d6b64938 github/fix/k313-k307-web -- <arquivos>`
  mostra só dois diferentes: `docs/qa/099-k313-k307-web.md` (3 linhas: a seção "Revalidação da junção
  da develop (E3.159)", histórica, sobre um merge que não foi o integrado) e
  `web/src/features/complementares/sustentacao.tsx` (a develop andou depois, #528, #531, #542; a
  mudança do K-307, `leituraS12` com `R12` sem tipo local, está na develop: `sustentacao.tsx:355`).
- `tokens.test.ts`, `lint.meta.test.ts` e `docs/reviews/099-k313-k307-web.md` são iguais aos da develop.

### `feature/077-l7-sust-real` (K-331): descartar

- O Lote 7 entrou por outra branch: `4d7bcfe28` "Lote 7, tendência da sustentação com dado real (K-211) (#285)",
  com os pareceres `docs/qa/077-l7-sust-real-b.md` e `docs/reviews/077-l7-sust-real-b.md`.
- Os arquivos ausentes na develop são só os pareceres da primeira tentativa (`docs/qa/077-l7-sust-real.md`,
  `docs/reviews/077-l7-sust-real.md`), substituídos pelos `-b`. Os pareceres do Lote 5 já estão na develop.
- O código da branch difere da develop em sete arquivos (`git diff --stat`: 319 inserções e 806 remoções,
  a maior parte em `origem.ts`, `criterios.ts` e `servico.ts`), porque a develop andou depois (099, 105):
  aplicar a ponta reverteria esse trabalho, sem nada novo a acrescentar.

### `fix/k174-docs-contratos-carga` (K-331, K-174): descartar, com o SHA anotado

- Um commit, `e90993ee` "leitura única do disco nos casos de contratos em dia (K-174)", só em
  `tools/docs-contratos/src/insumos.test.ts` (10 inserções, 2 remoções): um cache de leitura no teste.
- Não está na develop e não deve entrar: o K-174 mediu o custo na biblioteca de tempo
  (`calendario.ts`) e no `gerarBaseMock`, não na leitura do disco; o cache esconde o sintoma. O
  próximo passo do K-174 é o plano do software-architect. O SHA já está anotado no K-174 para recuperar.

### `feature/087-k215-recorte-sust` (K-331, K-215): manter; não vira MR no back

- Commits sem merge só em `web/src/features/sustentacao/VisaoSustentacao.tsx` e `VisaoSustentacao.test.tsx`
  (`git diff --stat d6b64938 <ponta> -- <arquivos>`: 99 inserções, 10 remoções; o teste não existe na develop).
- É front parcial do K-215, sem review nem QA, que espera o contrato do back-end (organização, tipo e
  equipes vigentes do `ref_dominio`) e a confirmação do dono sobre `textoEquipes`, que supõe a marca
  pela primeira palavra.
- O front saiu deste repositório (P-110-3, P-110-4): se o K-215 andar, o código é portado para o
  `metricas-dspd-frontend` numa branch nova de lá; não vira MR aqui. A decisão 7a manda mantê-la.

## O que fica com o dono

- Apagar no GitHub as cinco marcadas "descartar" (`feature/011-metricas-tambem-back` `21fca162`,
  `feature/011-fase2-back` `11113d0c`, `fix/k313-k307-web` `5240e4e7`, `feature/077-l7-sust-real` `6a7ab1e4`,
  `fix/k174-docs-contratos-carga` `e90993ee`). As três do K-331 já têm a autorização 7a; o assistente
  não as apagou em 14/11 porque a condição era "se já estão na develop" e elas diferem dela: a diferença
  é a descrita acima (histórico superado, não trabalho perdido). As duas do 011 (K-125) vêm da
  decisão A do pedido 039 (avaliar e depois apagar); o apagar segue com o dono. O GitHub está congelado; os SHAs acima bastam para recuperar.
- Fora desta lista, o remoto `github` tem também `feature/087-k215-recorte` e `feature/087-k215-tela`,
  que não são do escopo do K-331 e não foram examinadas.
