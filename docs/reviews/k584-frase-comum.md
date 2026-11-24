---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k584-frase-comum
commit: 3013dc220a7c7307767cbf8aba6a25090d3e0ad5
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-584, frase comum do motivo de sem dado real no front (E1.551; porta do K-515)

Branch `fix/112-k584-frase-comum` do repositório do front, head `2d886d8e` sobre `3e31eed`. O `Revisar-sha` do brief, `ce224f15`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: 17 arquivos, cerca de 65 linhas de produção (`web/src/lib/fraseDoMotivo.ts` novo, 43 linhas; o resto são trocas de import e de chamada). Dentro do teto H1, um comportamento só. Sem PR: a suíte inteira, e2e incluso, fica para o CI do PR; este parecer não afirma CI verde.

## Lido

- Porta fiel do K-515 (`50efe01b` no back): `diff` entre `web/src/lib/fraseDoMotivo.ts` do back em `ce224f15` e o do front só mostra a troca de `Record` por `Map` e o comentário que a explica. Os 10 motivos e as frases são idênticos.
- Motivo desconhecido cai na frase genérica: `FRASE_DO_MOTIVO.get(motivo) ?? FRASE_SEM_DADO_GENERICA`; com `Map`, `constructor`, `toString`, `__proto__` e `hasOwnProperty` não acham função do protótipo (teste dedicado).
- Nenhum cálculo mudou: as mudanças são só no texto passado a `EstadoSemDadoReal` e ao exportar (`NumeroChave`, `TendenciaFluxo`, `TendenciaSustentacao`, `CartaoMetrica`, O8, O17), no import da Visão geral e do `exportar/modelo.ts`. Nenhum estado, filtro, contagem ou fonte foi tocado; BusinessMap e Acelerato seguem separados.
- Nenhuma frase fala de pessoa. A única que cita "responsável" é a O26, texto do contrato que já ia para a tela (troca de responsável dos cards como dado da base), sem nome nem avaliação individual.
- Conflito com a develop do front (`gitlab-front/develop` em `a46d847`, com os textos do 113): `git merge-tree --write-tree HEAD gitlab-front/develop` sai limpo e nenhum arquivo é tocado pelos dois lados; nenhum `EstadoSemDadoReal`, `fraseDoMotivo` ou `motivoSemDadoReal` novo entrou na develop desde `3e31eed`. Conflito provável: nenhum.

## Testes (worktree, 2 workers, carga conferida)

- `fraseDoMotivo.test.ts`, `visao-geral/ramos.test.tsx`, `exportar/modelo.test.ts`, `coleta/origem.test.tsx`: 4 arquivos, 73 de 73 verdes.
- Mutante (cópia por `git archive` em pasta de `mktemp -d`): `?? FRASE_SEM_DADO_GENERICA` trocado por `?? motivo` · espera: falha · obtido: 4 falharam (os dois casos da frase genérica em `fraseDoMotivo.test.ts` e dois da Visão geral em `ramos.test.tsx`). Morto.

## Achados

- A1 (bloqueante) e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts:12 · `FRASE_ESCALA` guarda a frase antiga e a linha 119 a exige no S1; o mapa novo mostra outra (sonda S1), e o `chromium-api` fica vermelho. Trocar pela frase de `web/src/lib/fraseDoMotivo.ts` e apontar para ela o comentário das linhas 6 e 7.
- A2 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:356 · a Visão geral inteira em sem dado real mostra o motivo cru; no back, o K-508 (`eba3d7a2`) passou esse ponto por `fraseDoMotivo` e não foi portado ao front. Fora do K-515; cartão de porta do K-508.

## Sondas

- S1 · resposta simulada da spec k466, `{ parte: 'S1', motivo: MOTIVO_ESCALA }`, frase da spec contra a do mapa · espera: iguais · obtido: "…ainda não está disponível; por isso este indicador não é calculado por prioridade." contra "…ainda não foi calculada na base."

## Revalidação (head `3013dc22`)

- Delta lido: `forge-check parecer delta docs/reviews/k584-frase-comum.md`, intervalo `2d886d8e..3013dc22`; no domínio só `e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts` e `web/src/lib/fraseDoMotivo.test.ts`; fora deles, só os pareceres (`docs/qa/`, `docs/reviews/`). Nada de produção mudou: `web/src/lib/fraseDoMotivo.ts` está igual ao revisado.
- A1 resolvido: `FRASE_ESCALA` (linha 12) agora é literalmente a frase de `MOTIVO_ESCALA_NAO_PROJETADA` em `fraseDoMotivo.ts`, e o comentário das linhas 6 e 7 aponta para esse arquivo. Sonda S1 refeita por leitura: as duas strings são idênticas.
- `fraseDoMotivo.test.ts` passa a conferir o texto literal das 10 frases e da genérica, sem usar a função como oráculo. A retirada do `import` de `vitest` se apoia no `globals: true` (`web/vite.config.ts:60`) e no `vitest/globals` do `tsconfig.test.json`; `eslint` no arquivo e `tsc -p tsconfig.test.json --noEmit` saíram limpos.
- Teste novo: `vitest run src/lib/fraseDoMotivo.test.ts` (2 workers): 13 de 13 verdes.
- Mutante (cópia por `git archive` de `3013dc22` numa pasta de `mktemp -d`): frase da escala devolvida à antiga em `fraseDoMotivo.ts` · espera: falha · obtido: 1 falhou (`ESCALA_NAO_PROJETADA mostra o texto literal esperado`). Morto.
- O `chromium-api` (e2e k466) não rodou aqui e fica para o CI do PR. O A2 continua recomendado (cartão de porta do K-508 depois do merge).
