---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-k660-textos-tatico
commit: 7398fe2403b7c2dd90c752ec17213f8720095922
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.26 item 3 (K-660, textos do Tático, sem o T4)

Objeto: commit `c1e0cf89` do front, base develop `a8f62b82`, 10 arquivos, +70/-24. Lido contra `docs/qa/115-tatico.md` (D5, D7, D8, D10, D11 a D14), as decisões 8a (T5) e do T7 sem limite, e a develop do back: `packages/metricas/src/businessmap/t3.ts`.

## Achados
- A1 (bloqueante) web/src/features/complementares/notas-sem-simulado.test.ts:22 · O teste ainda espera o `T3.cuidados` antigo ("use o tempo em execução para conferir"). O texto novo (notas.ts:36, "(o ciclo inteiro)") deixa a suíte vermelha. Atualize a expectativa para o texto novo, sem afrouxar o `toBe`.
- A2 (bloqueante) web/src/features/tatico/components/CartaoT3.tsx:26 · `unidadeDe(q)` compara `q === 1` com o valor bruto, mas `tempo.quantidade` é fracionário (t3.ts, `r2(du(...))`) e a tela mostra `fmtInteiro`. Com 1,3 dia aparece "1 dias úteis de ciclo", que é o próprio D12. Compare o valor exibido (`Math.round(q) === 1`) e cubra com teste.
- A3 (recomendado) web/src/features/tatico/components/CartaoT7.tsx:39 · A dispersão agrupa por título (`Set` de `p.projeto`, `indexOf` na linha 99), então frentes de P-0008 e P-0011 caem na mesma coluna. O D7 fica corrigido só nas barras e no T9. A API não manda o id do projeto na idade da frente: vira cartão de contrato no back.
- A4 (recomendado) web/src/features/tatico/components/CartaoT7.tsx:35 · Faltam testes para os textos novos: plurais do T7 (leitura e NumeroGrande), plural do T3, texto do T5 ("mesmo período, seis meses antes"), uma casa decimal no gráfico do T1 e o chip de meta do T7. Só o `rotuloProjeto` e a troca de regex do T3 têm teste.
- A5 (recomendado) web/src/features/tatico/components/CartaoT4.tsx:32 · A volta corrigiu o plural da chegada, mas a saída segue fixa: com vazão mediana 1 a leitura diz "e saem 1 (medianas)". Mesma regra da chegada (`fmtNumero(v) === '1'` dá "sai") e um caso no it.each do T4. Vira cartão.

## Parecer
**Reprovado** por A1 (teste vermelho provado) e A2 (plural ainda errado no caso que o D12 aponta, porque o tempo é fracionário).

O que confere:
- **D14, mapeamento contra o t3.ts do back:** `FATIA_DO_TIPO` põe Trabalho de produto (e Iniciativa) em Produto; Habilitador em Habilitador; Defeito em produção, Incidente e Requisição em Correção em produção; Dívida técnica e Melhoria em Saúde técnica e de processo. A nota nova diz exatamente isso, com os nomes do filtro. Iniciativa entra em "qualquer tipo sem categoria própria". A falta de duas fatias na base fictícia é dado do mock e não muda com texto.
- **D5:** o "tempo em execução" soma `cicloHU` (t3.ts:49,59), do início à entrega, com filas e bloqueios. A unidade, a dica e a nota agora dizem "ciclo (início à entrega)" e separam isso do bloco Execução do T1.
- **D8:** o chip de meta do catálogo diz "Sem limite de frentes, por decisão do dono", igual à nota e ao selo.
- **D10 (decisão 8a):** "contra o mesmo período, seis meses antes", e a nota do T5 diz que a conta é a mesma.
- **D11:** o T1 diz que o P85 é do tempo total (entrada até entrega) e o T2 diz que é do ciclo (início até entrega).
- **D13:** `fmtNumero(v, 1)` no gráfico do T1, igual à tabela.
- **Nenhum número muda:** o diff só mexe em texto, plural, formatação e rótulo. `rotulosDeProjetos` é apresentação pura.
- **Testes não afrouxaram:** a troca no tatico.test.tsx:205 mantém a mesma força (regex do texto novo).

Provas (vitest com `--maxWorkers=1`):
- `src/features/tatico/` e `complementares/notas-sem-simulado.test.ts`: 5 arquivos, 49 testes, 1 falhou (A1, "traz os textos novos do catálogo de textos"); os outros 48 passaram.
- `rotuloProjeto.test.ts`: passou.
- ci: pendente (não há CI do head no GitLab do front lido daqui). Suíte inteira com o CI; o autor roda `pnpm --dir web test` antes da volta.

## Revalidação (volta E2.30, delta `c1e0cf8..23234d5`, E2.35)

Delta lido por `forge-check parecer delta docs/reviews/115-k660-textos-tatico.md` (intervalo `c1e0cf89..23234d56`): `notas-sem-simulado.test.ts`, `CartaoT3.tsx`, `CartaoT4.tsx`, `tatico/notas.ts`, `tatico.test.tsx` e o teste novo `plurais-e-rotulos.test.tsx`. Cerca de 10 linhas de código fora de testes, dentro do H1.

- **A1 fechado.** O `toBe` do `T3.cuidados` segue exato, com o texto novo ("use o tempo de ciclo (do início à entrega) para conferir"), igual a `tatico/notas.ts:36`.
- **A2 fechado.** `unidadeDe` compara `Math.round(q) === 1` (`CartaoT3.tsx:29` e `:32`). O `fmtInteiro` usa `Intl.NumberFormat` com 0 casas, que arredonda 0,5 e 1,5 para cima como o `Math.round` nos valores positivos: o singular segue o número exibido. O caso 1,3 dia ("1 dia útil", nunca "1 dias") está no teste novo; com a guarda antiga (`q === 1`) esse caso fica vermelho.
- **Rótulo do alternador:** "Tempo em execução" virou "Tempo de ciclo" no rótulo, na dica e na nota, e o teste do alternador acompanha pelo nome acessível. Coerente com o D5.
- **T4 (plural da chegada, pedido pelo QA na E2.27):** `verboChegar` e o substantivo comparam o texto exibido (`fmtNumero(v) === '1'`), então 1,04 (exibido "1") fica no singular e 1,5 no plural. O it.each cobre 1, 2, 0 e 1,5. A saída ficou de fora (A5, recomendado).
- **A4 quase todo fechado:** há teste para os plurais do T3, T4 e T7 (leitura e números grandes), para a casa decimal do T1 e para o rótulo com id do T9. Faltam o texto do T5 e o chip de meta do T7, que seguem recomendados e não bloqueiam.
- **Nenhum número muda:** o delta só mexe em texto, plural e testes.

Provas (vitest com `--maxWorkers=1`, 4 GB livres):
- `src/features/tatico/` e `complementares/notas-sem-simulado.test.ts`: 6 arquivos, 59 testes verdes.
- Suíte inteira: não rodada aqui (fica com o CI e o autor).
- ci: pendente (não há CI do head no GitLab do front lido daqui).

Parecer da revalidação: **aprovado** no head `23234d5`. A3, A4 (resto) e A5 viram cartão depois do merge.

## Revalidação (volta E2.45, delta `16c81b4..7398fe2`, E2.49)

Delta lido por `git diff 16c81b4 7398fe2`: só `web/src/features/tatico/rotuloProjeto.ts`, +7/-3, dentro do H1. O `16c81b4` (anterior a esse delta) só tira uma asserção de tipo do `plurais-e-rotulos.test.tsx` e soma os pareceres; nenhum código de produção.

- **Mesmo comportamento.** O `Map` de contagem com `(... ?? 0) > 1` virou dois `Set` (`vistos`, `repetidos`): um título entra em `repetidos` quando aparece pela segunda vez, que é exatamente "contagem > 1". Título fora da lista dava 0 antes e fica fora de `repetidos` agora: sem id nos dois casos.
- **Sonda de equivalência** (teste temporário, apagado depois, comparando a versão antiga com a nova no mesmo vitest): lista vazia, título único, títulos distintos, três repetidos, "Sem projeto" único, "Sem projeto" repetido, título vazio repetido e um item fora da lista. Saídas iguais em todos.
- **Cobertura do arquivo:** 100% de ramos (4/4), comandos, funções e linhas, com o `rotuloProjeto.test.ts` e os testes do Tático.
- **typecheck, eslint e prettier** no arquivo do delta: verdes.

Provas (vitest com `--maxWorkers=1`, load1 abaixo de 9 antes de rodar):
- `src/features/tatico/` com a sonda: 6 arquivos, 58 testes verdes; cobertura v8 de `rotuloProjeto.ts`: Branches 100% (4/4).
- `npx eslint src/features/tatico/rotuloProjeto.ts`: saída 0; `npx prettier --check`: "All matched files use Prettier code style!"; `tsc -b --noEmit`: saída 0.
- Suíte inteira e e2e: não rodadas aqui (ficam com o CI; as falhas de e2e do lote foram carga, segundo o autor).
- ci: pendente (não há CI do head no GitLab do front lido daqui).

Parecer da revalidação: **aprovado** no head `7398fe2`. A3, A4 (resto) e A5 seguem como cartão depois do merge.
