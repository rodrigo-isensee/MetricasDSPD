---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
etapa: E2.27
item: textos do Apontamento (K-660)
branch: fix/115-k660-textos-apont
commit: c9ab3ab
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---

# QA dos textos do Apontamento (K-660), E2.27

Base `a8f62b82`. Itens conferidos contra `docs/qa/115-apontamento.md`: A3, A4, A6, A7 e o jargão "flags". Sem commit de código; só este parecer. A branch recebeu depois `b75e9001` (só docs de review e UX); o código é o de `63f62f04`.

## Critério (defeito da bateria) -> verificação -> resultado

| Defeito | Verificação | Fronteira protegida | Resultado |
|---|---|---|---|
| A3 "1 dias" e "1 apontamentos" | `fmtApontamentos` (já existia, trata 1) agora no KPI (leitura e descrição de acessibilidade), na matriz, na frase `nao-classificado-alto`; frase `dias-atipicos` com ramo `n === 1`; `textos-plural.test.ts` cobre as duas frases com n=1 | 0, 1, 2 | fechado nos 4 pontos listados; sobra um (A1) |
| A4 capacidade mensal | "Como ler" diz "dias úteis do mês que caem dentro do intervalo dela (do primeiro ao último apontamento do recorte...)"; confere com `capacidade.ts:84-100` | n/a | fechado |
| A6 "barras somam mais de 100%" | texto condicional ("se algum apontamento tiver dois ou mais problemas ... os percentuais somam mais de 100%"); teste existente ajustado | n/a | fechado |
| A7 pessoas só do time | KPI diz que as horas incluem Outra área e o número de pessoas não | n/a | fechado |
| Jargão "flags" | legenda da tabela agora "um apontamento pode ter mais de um problema" | n/a | fechado; "heurística" e "dicionário" ficam no critério (não eram do pedido) |

Numeração: nenhum número muda; só texto, plural e legenda.

## Execução

- `vitest run --maxWorkers=1 src/features/apontamento` na worktree: 24 arquivos, 302 testes, todos passam.
- Vermelho: com o `fraseDoAchado` da base, `textos-plural.test.ts` falha (a base escreve "1 dias"; o mutante P1, abaixo, reproduz isso e cai).
- Mutação numa cópia em `mktemp -d`:

| Mutante | Resultado |
|---|---|
| P1 `textos.ts`: ramo `n === 1` do `dias-atipicos` anulado | morreu (`textos-plural.test.ts`) |
| P2 `CartaoKpis.tsx`: leitura volta a `N apontamentos` | sobreviveu |
| P3 `CartaoMatriz.tsx`: total da linha volta a `N apontamentos` | sobreviveu |
| P4 `CartoesQualidade.tsx`: legenda volta a "as flags não são excludentes" | sobreviveu |
| P5 `textos.ts`: "Como ler" da capacidade sem o intervalo da pessoa | sobreviveu |

## Revalidação (volta E2.31, head c9ab3ab)

O delta (63f62f04..c9ab3ab) tocou CartoesQualidade.tsx, textos-plural-telas.test.tsx (novo) e textos.ts.

| Ponto | Verificação | Resultado |
|---|---|---|
| A1 "0 de 1 apontamentos" | fmtApontamentos na leitura da qualidade; teste com n=1; mutante P6 cai | fechado |
| A2 plurais do KPI e da matriz | testes com 0, 1 e 2; P2 e P3 caem | fechado |
| A3 legenda, capacidade, nota do KPI | testes de texto; P4 e P5 caem | fechado |
| Textos de leigo (heurística, dicionário, worklog) | teste por cartão veta os termos; textos.ts só troca palavras | ok |

- vitest run --maxWorkers=1 textos-plural-telas.test.tsx textos-plural.test.ts: 15 testes, todos passam.
- Mutação em cópia: P2, P3, P4, P5 e P6 morreram (1 falha cada).

Achados da rodada anterior fechados; nenhum novo.
