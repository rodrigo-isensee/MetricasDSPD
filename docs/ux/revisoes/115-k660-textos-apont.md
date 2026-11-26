# Revisão de UX: textos do Apontamento (A3, A4, A6, A7 e jargão), pedido 115, E2.28

Base: branch fix/115-k660-textos-apont, commit 63f62f04. Revisão pelo código (`lido`); sem navegador.

## Parecer por item
- A3 (singular/plural): ok. `fmtApontamentos` agora em textos.ts:264, CartaoMatriz.tsx:48 e CartaoKpis.tsx:53/76; o achado de dias atípicos trata o singular (textos.ts:309).
- A4 (capacidade mensal): ok. O "Como ler" diz que conta só os dias úteis dentro do intervalo da pessoa e que quem entrou/saiu ou foi filtrado tem capacidade menor (textos.ts:197), igual ao cálculo.
- A6 (barras somam mais de 100%): ok. Agora condicional: "se algum apontamento tiver dois ou mais problemas" (textos.ts:159).
- A7 (pessoas que apontaram): ok. A frase do KPI separa horas (com Outra área) de pessoas (só time) (textos.ts:153).
- Jargão "flags": ok. Não há mais "flag" em texto visível; os rótulos são "Sem comentário", "Comentário genérico", "Sem vínculo claro" etc. (textos.ts:62-69).

## Revalidação (E2.34), head c9ab3ab (delta de 63f62f04)
Lida pelo delta, sem navegador (`lido`). Veredito: aprovado, sem achado aberto.
- A1: resolvido. textos.ts:166 e :174 usam "Classificação automática por palavras do comentário; pode errar. Confira alguns apontamentos antes de concluir."
- A2: resolvido. textos.ts:158 diz "apontamentos de horas do BusinessMap".
- A3: resolvido. "dicionário" some do subgrupo e da nota de execução técnica (textos.ts:185-186, :412), com "lista de palavras" explicada; testes novos impedem heurística, dicionário e worklog nas notas.
- Extra: plural de "apontamento" na qualidade geral (CartoesQualidade.tsx:120) também coberto por teste.

## Achados (da revisão anterior, todos resolvidos acima)
- A1 (recomendado) web/src/features/apontamento/textos.ts:161 e :168 · "Classificação por palavras-chave do dicionário. É uma heurística: confira a lista antes de tirar conclusões." ainda traz "dicionário" e "heurística" (jargão apontado pelo QA) e manda conferir "a lista" sem dizer onde. Sugestão: "Classificação automática por palavras do comentário; pode errar. Confira alguns apontamentos antes de concluir."
- A2 (recomendado) web/src/features/apontamento/textos.ts:154 · "Fonte: worklog do BusinessMap" é jargão; usar "apontamentos de horas do BusinessMap".
- A3 (recomendado) web/src/features/apontamento/textos.ts:185 · "dicionário vigente", "dicionário não reconheceu... ampliar o dicionário" em texto de leigo; explicar uma vez como "lista de palavras que o painel usa para classificar" ou usar "regras de classificação". Mantém também consistência com o A1.
