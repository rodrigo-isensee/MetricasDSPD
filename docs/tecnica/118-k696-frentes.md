# K-696: por que T7, E5 e EI-FL2 contam frentes concluídas de formas diferentes (170, 159, 140)

Pedido 118, etapa E6.473 (W2-B3). Reconfere, no código da branch `feature/118-w2-b3-t7-reincidencia`, o diagnóstico de `docs/tecnica/118-k696-diagnostico.md` (E5.12). Os números da homologação (170, 159, 140) não foram reconsultados aqui: vale o que o código manda, guardado em `packages/metricas/src/businessmap/frentes.tres-contagens.test.ts` (fixture com 3 frentes: T7 conta 3, E5 conta 2, EI-FL2 conta 2).

## Veredito

Nenhum dos três é defeito de seleção. Os três partem das frentes ativas (`granularidade = 'frente'`) e da mesma data de entrega (`MarcosCard.entrega`, `indice.ts`), na mesma janela de 12 semanas. Cada métrica põe um recorte próprio, e o código não tem uma definição única de "frente concluída". Não há regra escrita contra a qual um deles esteja errado, por isso nada foi corrigido no cálculo.

## Causa de cada número

| Métrica      | Onde                                 | O que conta                                                                           | Recorte próprio                                                                                                                                                                                                           |
| ------------ | ------------------------------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T7 (170)     | `t7.ts`, `concluidas`                | `cicloHU !== null` e `entrega` dentro da janela, **dia a dia** (`dentro`, `comum.ts`) | filtros Equipe, Setor e Sistema valem; Tipo é ignorado                                                                                                                                                                    |
| E5 (159)     | `e5.ts` + `apoio.ts`, `vazaoSemanal` | `entrega` somada por **semana completa** (segunda a domingo) dentro da janela         | descarta a semana em andamento e o pedaço de semana no começo da janela (`semanasEntre`, `core/series.ts`: só entra semana cuja segunda está na janela; `!s.emAndamento`). Ignora Equipe, Setor e Tipo (K-741: portfólio) |
| EI-FL2 (140) | `ei.ts`, `visoes`                    | `entrega` no dia dentro da janela **e** `compromisso !== null`                        | frente entregue sem data de compromisso (`comprometido_em` nulo: nunca passou pela coluna de compromisso, e nada é inferido) fica de fora                                                                                 |

- **170 contra 159 (T7 e E5):** os dias parciais. A janela tem pontas que não são semana completa: o T7 conta as entregas desses dias, o E5 não. Isso inclui a semana corrente (em andamento), onde o lote de re-datação do K-679 (data de entrega pela última transição) cai e entra no T7 e no EI-FL2, mas não no E5.
- **170 contra 140 (T7 e EI-FL2):** as 30 frentes entregues sem data de compromisso (parte delas também já ausente do E5, se a conta for feita sobre o mesmo conjunto).
- O que não explica: Equipe e Setor (no padrão sem filtro não mudam nada) e `cicloHU` (só tira entregue com segmento aberto, no máximo poucas frentes).

A decomposição exata (quantas frentes caem em cada pedaço) só sai das consultas de contagem de `docs/tecnica/118-k696-diagnostico.md`, seção 4 (T7, E5 e EI_FL2 com `periodo=custom` de segunda a domingo); não rodei nada na homologação.

## Decisão já registrada e o que falta

O time decidiu em 26/11 (pedido 118, histórico de 16:04), sem pergunta ao dono por ser só texto e reversível: cada cartão mantém a sua definição e a tela diz qual usa. Falta esse conserto de texto e de campos opcionais no `base` (intervalo das semanas completas no E5; `semCompromisso` no EI-FL2; "Como ler" do EI-FL2 com "compromisso e entrega" no lugar de "dois relógios"). É mudança de contrato e de tela, fora dos arquivos desta etapa; fica para depois do K-679, como o diagnóstico recomenda.

## Observação para o dono (não bloqueia)

O briefing (`docs/briefing-execucao-metricas.md`, linha 61) define frente concluída como "todas as stories filhas entregues e a capacidade disponível para uso". O código dos três cartões usa a data de entrega do próprio card da frente, não essa conta pelos filhos. Isso vale igual para os três e não explica a diferença entre eles; se a regra do briefing deve passar a mandar, é decisão de regra de negócio, e não foi inferida.
