---
pedido: 113-como-ler-para-leigos
etapa: E18.288
autor: ux-designer
data: 2026-11-25
---

# Revisão de UX das notas do fora do recorte (K-568 F1), revalidação

Head revalidado: e8e9b1d6 (front, branch `feature/113-k568-notas`). Revisão anterior: 651d312f (etapa E18.279).

- ci: nao se aplica a esta revalidacao de texto; o Revisar-sha b660c34e5cf32ede69d8b4720f04107b33460a6b e a base, nao ha PR consultado.

## Limites desta revalidação
- Revisei pelo código (`foraDoRecorte.ts`, `fora-do-recorte-notas.test.ts`, os `notas.ts`). Não rodei a suíte nem o `forge-check docs` (sem shell; G3: leio o CI, não rodo a suíte).
- O texto 112 (`docs/ux/112-k568-fora-do-recorte-textos.md`) continua fora do que li; o CA-4 só aparece citado no comentário e no teste do front.
- Acessibilidade: `lido`, texto puro dentro da nota já existente, sem mudança de marcação.

## Situação dos achados anteriores
- A1 (frase falsa para o O3 e o O12): resolvido. `foraDoRecorte.ts:12-13` traz a frase neutra que propus, palavra por palavra. O comentário (linhas 8-11) explica por que é neutra. O teste da linha 77-79 do `fora-do-recorte-notas.test.ts` impede a volta de "conta como tal".
- A2 (citar o CA-4 no comentário): resolvido. `foraDoRecorte.ts:8` cita o CA-4. Ficou pendente só a conferência da decisão de produto contra o texto 112 (ver Pendência).
- A3 (três variantes por cartão): sem ação; a frase neutra cobre o caso, sem decisão nova do dono.

## Conferido nesta rodada
- Ordem das seções da nota (`NotaMetodologica.tsx:29-33`): O que é, Como se calcula, Como ler, Cuidados. O "descartado" do O3 (`operacional/notas.ts:43`) e do O12 (`:94`) está em "Como se calcula", antes do "Como ler"; logo "este cartão diz acima como ele entra na conta" é verdadeiro nesses dois.
- Acelerato fora: `complementares/notas.ts:455-459` exclui da regra todo cartão de fonte `acelerato` (O17, S8 a S12). O teste "CA-2" (`fora-do-recorte-notas.test.ts:54-67`) confere que nenhum deles nem a sustentação nem a aba SUST contém "fora do recorte". BusinessMap e Acelerato seguem separados.
- Gatilho `/descart/i` sobre `Object.values(nota)` mantido, com teste "CA-4" (linhas 69-75) que o confere em todos os cartões do fluxo e exige a frase no O3.

## Achados
- A4 (recomendado) web/src/components/ui/foraDoRecorte.ts:9 · O comentário cita "O25, O27" como cartões onde o descartado entra na conta; verifiquei o O25 (notas.ts:284-288), não o O27 (notas.ts:302). Conferir o O27 ou trocar por "O25" para o comentário não afirmar o que ninguém checou.

## Pendência
Conferir o CA-4 contra o texto 112 quando ele estiver no checkout: a decisão "qualquer seção que cite descartado" (e não só o Como ler) segue com o autor e o dono.

Estado: aprovado quanto à UX do texto, com A4 como ajuste de comentário (não bloqueia). Aprovação do dono, se exigida, não está registrada aqui.
