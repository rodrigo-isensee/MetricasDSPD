---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-textos-operacional
commit: aca608e602cd85bd2560dc7ee93fbd4616fb74cc
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: textos para leigos do Operacional (K-586, K-590, E1.3)

Commit `aca608e` do repositório do front (`feat(textos): Como ler e Como se calcula do Operacional para leigos, com o O5`), sobre `3e31eed`. Diff: `web/src/features/operacional/notas.ts`, `web/src/features/complementares/notas.ts`, `web/src/content/termos.ts` e `web/src/features/complementares/o14-textos-largura.test.tsx` (4 arquivos, +97 −72). Só texto: nenhuma linha de lógica, nenhuma guarda.

## Conferência

- **Nenhum cálculo, número, regra ou rótulo mudou.** O diff só troca strings em `oQueE`, `comoSeCalcula` e `comoLer` e o texto `curto` de 5 termos (`percentil`, `p50`, `p85`, `p95`, `vazao`). Os ids dos termos, os `rotulo` (`P50 (mediana)`, `Prazo seguro (P85)`, `P95`, `Vazão`), as metas e os `cuidados` ficam iguais. As constantes (`N_ORIGENS`, `SEM_ALVO`) seguem interpoladas.
- **Textos procurados por teste:** `git grep` dos textos antigos removidos em `web/src` e `e2e/`: só "Conta trocas, nunca quem" (O26) aparece, em `operacionais.test.tsx:612` e `e2e/tests/operacional-lote3.spec.ts:94`, e os dois leem o selo de `operacionais.tsx:878`, que não mudou. O e2e do O22 (`nunca quem\s+comentou`) segue achando o texto novo ("nunca quem comentou nem o texto"). O teste do O14 foi ajustado ao texto novo e segue conferindo o número de origens do contrato.
- **Regras de `termos.test.ts`:** limite de duas frases (`\. ` no máximo uma vez) respeitado nos 5 termos novos; o CA-17 continua valendo, porque O2 e O3 deixaram de colar `textoTermo('p50'|'p85'|'p95')` no texto e remetem à legenda. `CartaoO2.tsx:151` e `CartaoO3.tsx:111` desenham a `LegendaPercentis` com `p50`, `p85` e `p95`, então "a legenda abaixo do gráfico explica P50, P85 e P95" é verdade. `operacional/notas.ts` segue na lista fechada (cita P50/P85/P95).
- **O5 contra `packages/metricas/src/businessmap/o5.ts` (develop do back):** a mediana por item é `medianaDe` das razões `exec ÷ (exec + fila + bloqueio)` de cada item; a razão agregada é `soma(exec) ÷ (soma(exec) + soma(fila) + soma(bloqueio))`; o bloqueio dentro de coluna de execução sai da execução (`horasDoCiclo`). O texto novo diz exatamente isso, inclusive por que as duas diferem (itens longos pesam mais na agregada).
- **P50, P85 e P95 explicados:** em `termos.ts` (percentil com o "ordene do menor para o maior", P50 como tempo típico e mediana, P85 como prazo seguro, P95 como limite do normal) e nos textos de O2, O3, O9, O10, O19, O21, O22, O24, S9 e S10, sempre com o nome do dia a dia ao lado da sigla. O3 e O22 trazem exemplo numérico.
- **Nenhuma frase fala de pessoa:** as menções a pessoa são negações ("nunca por pessoa", "não quem errou", "nunca quem comentou", "o motivo é uma causa, não uma pessoa"). Nenhuma comparação entre times, nenhuma meta individual; BusinessMap e Acelerato seguem separados (O27 ganhou "Não some com os incidentes do Acelerato").
- **Coerência com o cálculo nos demais:** O4 "faixa do mínimo ao máximo semanal e mediana" bate com `CartaoO4.tsx:30` (`faixa.valor.min/max/mediana`); O9 "P50 e P85 de cada relógio" bate com `CartaoO9.tsx:83`; O6 e O2 trocam "janela de percentis" por "últimas 12 semanas", que é a janela da regra.

## Achados

- A1 (recomendado) web/src/features/complementares/notas.ts:287 · "O cartão conta quantas trocas houve, nunca quais" troca o "nunca quem" do texto antigo por "nunca quais", que não diz a mesma coisa (a garantia era não mostrar a pessoa). Sugestão: "conta quantas trocas houve, nunca quem trocou", alinhado ao selo do cartão.
- A2 (recomendado) web/src/features/operacional/notas.ts:83 · O10 diz "da criação do card até hoje"; o cálculo vai até a data de corte (a data dos dados, "Dados até" do cabeçalho), que pode ser anterior a hoje. O O2 (linha 23) também deixou de citar a data de corte. Sugestão: "até a data dos dados (normalmente ontem ou hoje)".

## Suíte

Não rodei teste: a carga de 1 minuto da máquina estava em 11,4 e 11,8 (`uptime` às 14:59 e 15:00), acima do teto 4 do brief. Não há mutante a declarar (diff sem guarda). A suíte do front fica para o CI do PR e para o QA (E1.4); este parecer não afirma CI verde.
