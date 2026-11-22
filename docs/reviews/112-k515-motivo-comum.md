---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k515-motivo-comum
commit: b925d810de3616d2eb7f4384dbfa027bc1cc44f5
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: motivo de "sem dado real" em linguagem do usuário em todos os cartões (K-515; E1.287)

- Branch `fix/112-k515-motivo-comum`, base `develop` em `9084c835`, head `b925d810` (1 commit). A `develop` andou para `f443f5f3`; a base entra só no merge (`R-FLUXO`).
- Classe N, só front. Código de produção: 9 arquivos, +60/-28 (a maior parte é a função movida de `visao-geral/textos.ts` para `web/src/lib/fraseDoMotivo.ts`); dentro do teto H1, um comportamento só.
- Sem `pronto`, sem suíte inteira (brief: carga da integração). Lint e tipos ficam com o PQ do autor e com o CI do PR; não refeitos aqui. O `docs/engineering/praticas.md` não marca regra "decidida por"; li o checklist da skill nos arquivos do diff.

## Conferido por leitura

- `web/src/lib/fraseDoMotivo.ts:23-38`: mapa único motivo -> frase, com fallback `FRASE_SEM_DADO_GENERICA`. Cobre todos os motivos que o servidor manda no corpo "sem dado real" (`server/src/modulos/metricas/servico.ts:283-302`: genérico, `ALVOS`, `ESCALA`, `FLUXOS_PROC`; `MOTIVO_ORIGEM_MOCK`: O26, O27) e os motivos de parte (O8 por tamanho, O17 causa raiz, S11). Os que já são frase de usuário entram com o próprio texto. Confere.
- Os seis chamadores de `EstadoSemDadoReal`/"Motivo:" que recebiam o motivo cru agora passam por `fraseDoMotivo`: `NumeroChave.tsx:70`, `TendenciaFluxo.tsx:78`, `TendenciaSustentacao.tsx:31`, `CartaoMetrica.tsx:391`, `complementares/fluxo.tsx:243-246` (O8), `complementares/sustentacao.tsx:49-52` (O17). Busca por `EstadoSemDadoReal` e `motivoSemDadoReal(` em `web/src` fora de teste: nenhum motivo cru sobra.
- O12 (`operacional/components/CartaoO12.tsx:55-58`) monta frase própria em português, sem texto técnico; ficar fora do mapa é correto (passar frase pronta daria a genérica). Confere com a `docs/ux/112-k508-k510.md:21`.
- Visão geral: `VisaoGeralPage.tsx` muda só o import (`:30`); `:343` e as partes (`motivoDe`, `:271`, `:388`) seguem iguais. Comportamento inalterado; os testes da página (`sem-dado-real.test.tsx`) passam com o novo import.
- O17 sem motivo no corpo: o fallback trocou o texto técnico `'causa raiz sem dado real'` por `MOTIVO_FONTE_REAL_NAO_DEFINIDA`, que vira a frase genérica. Mesma tela de antes do mapa (texto fora do mapa também daria a genérica), agora explícito.
- Outros motivos na tela fora do estado "sem dado real" (T10 `motivoSemFornecedores`, O27 `motivoPorSistema`, S11 `motivoConversao`) já são frase de usuário no contrato; fora do escopo do K-515.
- Testes: os 5 antigos ajustados deixam de afirmar o texto cru e passam a afirmar a frase e a ausência do técnico (`ref_alvo_prioridade`, `ac:ref-sync`, `dim_chamado`, `escala_p`); os testes de ausência procuram textos que existem nas constantes do contrato (`origem.ts:156-169`), então não passam no vazio.
- Regras invioláveis: nenhuma tocada (só texto de interface; nada de pessoa, nada de cálculo).

## Mutantes (cópia por `git archive` em pasta própria, vitest com 2 workers, carga de 1 minuto abaixo de 4)

Base: 6 arquivos de teste da entrega, 163 testes, todos verdes. Cada mutante devolve o motivo cru num ponto e roda só o teste do ponto:

- M1 `NumeroChave.tsx:70` sem `fraseDoMotivo` · `resumo/componentes.test.tsx` · morto (3 falhas)
- M2 `TendenciaFluxo.tsx:78` · `resumo/componentes.test.tsx` · morto (1)
- M3 `TendenciaSustentacao.tsx:31` · `resumo/componentes.test.tsx` · morto (1)
- M4 `CartaoMetrica.tsx:391` · `ui/componentes.test.tsx` · morto (1)
- M5 `complementares/fluxo.tsx:245` (O8) · `ramos.test.tsx` · morto (2)
- M6 `complementares/sustentacao.tsx:51` (O17) · `ramos.test.tsx` · morto (2)
- M7 `fraseDoMotivo.ts:38` fallback `?? motivo` em vez da frase genérica · `visao-geral/sem-dado-real.test.tsx` · morto (2)
- M8 `CartaoMetrica.tsx:391` · `app/painel-sem-dado-real.test.tsx` (G4) · morto (4)

## Achados

- A1 (recomendado) web/src/lib/fraseDoMotivo.ts:23 · Motivo novo do contrato fora do mapa cai calado na frase genérica, falsa quando só falta carga; teste que exija entrada no mapa para cada `MOTIVO_*` de "sem dado real" em `origem.ts`, com mínimo de itens.

## Parecer

Aprovado no `b925d810`.
