---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-k660-textos-apont
commit: c9ab3abcc5428ddfed84112b52f49b2baa0dba6f
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.26 item 4 (K-660, textos do Apontamento, A3, A4, A6, A7 e jargão)

Objeto: commit `63f62f04` do front, base develop `a8f62b82`, 6 arquivos, +40/-13. Lido contra `docs/qa/115-apontamento.md` (A3, A4, A6, A7 e a nota de jargão) e a develop do back: `businessmap/apontamento/index.ts` e `capacidade.ts`.

## Achados
- A2 (recomendado) web/src/features/apontamento/components/CartaoKpis.tsx:53 · Resto do A2 da 1.ª rodada: o texto acessível do KPI de possível erro (`fmtApontamentos(kpis.atipicos)`) ainda não tem teste com n = 1. A matriz, a leitura dos KPIs e as notas da capacidade e da qualidade passaram a ter teste.

## Parecer
**Aprovado.**

O que confere:
- **A3:** "1 dia ... foi marcado" (singular explícito) e `fmtApontamentos` (formatar.ts:8, que já tratava o singular) nos quatro pontos do QA: o achado `nao-classificado-alto`, a matriz, o KPI de erros e a leitura dos KPIs.
- **A4:** a capacidade conta os dias úteis dentro do intervalo de cada pessoa, do primeiro ao último apontamento do recorte (`intervalos`, capacidade.ts:27-32). O texto agora diz isso e explica a capacidade menor de quem entrou, saiu ou foi filtrado.
- **A7:** `pessoasAtivas` conta só `doTime(recorte)` (index.ts:79), sem Outra área, e as horas somam o recorte inteiro. O texto agora diz isso.
- **A6:** a soma passa de 100% só quando algum apontamento tem dois ou mais problemas. O texto ficou condicional e fala de percentuais, não das barras de contagem.
- **Jargão:** "flags" saiu da legenda da tabela e virou "problema".
- **Nenhum número muda:** o diff só mexe em texto e em formatação.
- **Testes não afrouxaram:** a única afirmação alterada (apontamento.test.tsx:739) só segue o texto novo, com a mesma força. O teste novo cobre os dois singulares dos achados.

Provas (vitest com `--maxWorkers=1`):
- `apontamento.test.tsx`, `textos-plural.test.ts`, `complementares/notas-sem-simulado.test.ts`: 3 arquivos, 66 testes, todos passaram.
- Mutante do singular de `dias-atipicos`: o teste novo `textos-plural.test.ts` afirma a frase exata com n = 1, então o mutante morre por construção. Não rodei.
- ci: pendente (não há CI do head no GitLab do front lido daqui).

## Revalidação (E2.32, volta E2.31)

Delta lido: `forge-check parecer delta docs/reviews/115-k660-textos-apont.md`, intervalo `63f62f04..c9ab3abc`, no domínio `CartoesQualidade.tsx`, `textos-plural-telas.test.tsx` (novo) e `textos.ts` (+139/-8 fora dos pareceres).

- **A1 da 1.ª rodada, resolvido:** "heurística", "dicionário" e "worklog" saíram dos critérios e das notas (`textos.ts` não tem mais nenhum dos três). Os textos novos dizem o mesmo em linguagem de leigo ("classificação automática por palavras do comentário; pode errar") e não mudam o sentido. Um teste percorre as notas de 4 cartões e afirma que os três termos não aparecem.
- **A2 da 1.ª rodada, quase todo resolvido:** `textos-plural-telas.test.tsx` cobre a leitura dos KPIs com 1 e 2, o total da linha da matriz com 0, 1 e 2, a nota dos KPIs (horas com Outra área, pessoas só do time) e a nota da capacidade (intervalo de cada pessoa). Falta só o texto acessível do KPI de possível erro com n = 1 (A2 acima, recomendado).
- **Qualidade geral:** a leitura com amostra insuficiente passa a usar `fmtApontamentos`, e "de 1 apontamento" sai no singular. O mutante que volta ao texto antigo (`fmtInteiro(n)` + " apontamentos") morre no teste "com 1 apontamento e amostra insuficiente".
- Nenhum teste existente foi alterado. Nenhum número muda.

Provas da revalidação (vitest com `--maxWorkers=1`, com 3 GB disponíveis):
- `textos-plural-telas.test.tsx`, `textos-plural.test.ts` e `apontamento.test.tsx` no head `c9ab3ab`: 3 arquivos, 77 testes, todos passaram.
- Mutante da qualidade geral, numa cópia fora da worktree: morto, 1 falha em 13 testes.
- ci: pendente (não há CI do head no GitLab do front lido daqui).
