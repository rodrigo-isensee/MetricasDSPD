# Revisão de UX do K-177 na tela da T14 (E2.471)

Revisado: `web/src/features/complementares/taticas.tsx` e `notas.ts` no head 535756ff (branch `fix/110-k177-t14-leitura`), contra `docs/ux/metricas-tambem-disponiveis/02-especificacao.md` (T14, CA-27 a CA-34, CA-45) da develop do back. Tudo abaixo é `lido` (pelo código); nada foi medido (contraste e leitor de tela ficam para o QA, `@axe`).

## Veredito
Aprovado com ajustes de texto (nenhum bloqueio). A regra de privacidade (CA-45, CA-29) está respeitada: nenhum total, n − k ou nome de outro time aparece na linha oculta, na tabela ou na leitura.

## Os textos novos são autoexplicativos?

| Texto | Veredito | Observação |
|---|---|---|
| Leitura sem oculto: "61 de 173 demandas com time informado (35%) são do meu time. As outras 112 estão em outros times." | Sim | Igual à ficha. |
| Leitura com oculto: "X de N demandas com time informado (p%), nos projetos com outros times exibidos, são do meu time. ..." | Em parte | O escopo vem entre vírgulas no meio da frase e separa o sujeito do verbo; no leitor de tela o escopo soa como aposto solto. Melhor abrir pelo escopo (A1). |
| Frase com todos ocultos: "Em todos os projetos só a parte do meu time é mostrada." | Em parte | Diz o que acontece, mas não diz que por isso não há total nem percentual, e a pessoa pode procurar o destaque que sumiu (A2). Não revelar o motivo (menos de 2 pessoas), porque por projeto isso é dado que a CA-45 protege; a nota fixa já dá o motivo em geral. |
| Sufixo "(parte dos outros times não exibida)" | Não | "Parte dos outros times" sugere que uma parte dos outros times aparece. Nada deles aparece, nem o "sem time informado". Dito assim, a pessoa lê "falta uma fatia" e não "o restante do projeto está omitido" (A3). |
| Nota da ordem: "Projetos ordenados pelo total de demandas; os que têm outros times ocultos vêm depois, por código." | Em parte | Compreensível, mas o total que ordena nunca está na tela, então a pessoa não confere a ordem. Dizer isso e trocar "ocultos" por algo de leitura direta (A4). |

## Decisão: o aviso `t14-oculto` deve sumir quando todos estão ocultos?
Sim. O desvio do autor está certo e a ficha não precisa mudar de texto.
- O aviso diz "O total não inclui projetos com outros times ocultos". Com todos ocultos não existe total na tela, então a frase fala de algo que não está lá e engana.
- A frase de leitura (A2) e o sufixo de cada linha já dizem a mesma coisa; o aviso seria o terceiro lembrete do mesmo fato (heurística: design minimalista).
- Com projetos visíveis e ocultos misturados o aviso continua útil, porque há um total e é ele que a pessoa poderia ler como completo.
- Sobre a "letra da CA-52": a ficha da develop do back vai até a CA-51 na seção da T14 e das métricas complementares (CA-27 a CA-34 e CA-45 são os da T14); não achei CA-52 nela. A exigência existe só no teste e2e do front (`e2e/tests-api/tatico-011-lote2.spec.ts:297`, caso misto) e nos briefs. Portanto não há letra a violar na ficha; o que falta é a ficha registrar a regra do aviso.
- Mudança de ficha: acrescentar na §5 T14, após o item "Outros times oculto", a linha: "O aviso 'O total não inclui projetos com outros times ocultos. Neles só a parte do meu time é mostrada.' aparece só quando o recorte mistura projetos ocultos e visíveis; com todos ocultos não há total e o aviso não aparece (a leitura já explica)." O texto do aviso não muda.

## Achados
- A1 (recomendado) web/src/features/complementares/taticas.tsx:535 · Leitura com oculto: escopo entre vírgulas separa sujeito e verbo. Trocar por "Nos projetos com outros times exibidos, X de N demandas com time informado (p%) são do meu time. As outras Y estão em outros times."
- A2 (recomendado) web/src/features/complementares/taticas.tsx:530 · Frase de todos ocultos não avisa que não há total. Trocar por "Em todos os projetos só a parte do meu time é mostrada; por isso não há total nem percentual." Sem citar "poucas pessoas".
- A3 (recomendado) web/src/features/complementares/taticas.tsx:624 · Sufixo "(parte dos outros times não exibida)" sugere exibição parcial. Trocar por "(restante do projeto não exibido)", que cobre outros times e sem time informado e casa com a CA-45.
- A4 (recomendado) web/src/features/complementares/notas.ts:331 · Nota da ordem cita um total que a tela não mostra. Trocar o trecho por "Projetos em ordem de total de demandas, do maior para o menor (o total não aparece nos projetos com restante não exibido); esses vão ao fim, por código."
- A5 (recomendado) web/src/features/complementares/taticas.tsx:659 · Legenda da tabela alternativa diz "na ordem da API", jargão que o leitor de tela anuncia. Trocar por "em ordem de total de demandas; projetos com restante não exibido ao fim".
- A6 (recomendado) web/src/features/complementares/taticas.tsx:598 · Com todos ocultos não há barra, mas a legenda "Meu time: sólido / Outros times: hachura / Sem time informado: contorno" e o selo "meu time e os outros somados" continuam. Ocultar a legenda quando todos estão ocultos (o selo "Não compara times" fica, sem a parte dos somados).

## Reconferência no head f26e4a9c (E2.476)
Lido (pelo código), `taticas.tsx` e `notas.ts`; nada medido.

| Achado | Resultado | Onde |
|---|---|---|
| A1 | Aplicado: escopo abre a frase ("Nos projetos com outros times exibidos, ...") | taticas.tsx:535 e 545 |
| A2 | Aplicado, texto igual ao proposto | taticas.tsx:530 |
| A3 | Aplicado: "(restante do projeto não exibido)" | taticas.tsx:635 |
| A4 | Aplicado, texto igual ao proposto | notas.ts:331 |
| A5 | Aplicado, legenda da tabela sem "ordem da API" | taticas.tsx:670 |
| A6 | Aplicado: com todos ocultos a legenda das barras some (607) e o selo vira "Não compara times." (597 a 599) | taticas.tsx |

- Frase com "Uma outra": aplicada (taticas.tsx:543, " Uma outra está em outro time."); com 2 ou mais, "As outras N estão em outros times."; sem sobra, a frase some. Correta em português e coerente com a leitura.
- Omitir a frase quando N=0 está certo. "0 de 0 demandas" não informa nada e leva a procurar um percentual que não existe. Só há frase quando todos os projetos estão ocultos (A2, que explica por que não há total). Com N=0 sem projeto oculto o cartão fala por si: a linha mostra "0 de 0 meu time (percentual não publicado, menos de 20)" ou o aviso "Nenhum projeto em andamento". Pelo mesmo motivo, omitir "As outras" quando não sobra nenhuma também está certo.
- Aviso `t14-oculto` só no recorte misto (601): mantido, como decidido acima.
- Sem novo achado. Registro de baixo risco (não é achado): a legenda da tabela diz "ordem de total de demandas" mesmo em frentes; o termo genérico é aceitável, mas se o produto quiser precisão pode usar `SUBSTANTIVO_GRAN[gran]`.

## O que não deve mudar (regressão)
- Linha oculta sem barra, sem k de n, sem percentual e sem "sem time informado" (CA-45), na tela, na tabela ("não exibido") e na leitura.
- Aviso `t14-oculto` com recorte misto (e2e do lote 2).
- Nenhum outro time nomeado, listado ou ordenado (CA-29).
