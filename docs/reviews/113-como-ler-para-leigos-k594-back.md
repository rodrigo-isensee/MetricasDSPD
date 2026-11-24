---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-o3-faixas
commit: 611872567bc2478d2c64d8b4118a3ccb74293eb6
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-594 back, faixas de dias úteis do O3 (E12.5)

Escopo: commits 0200ba44 e 56bf1cbb sobre `develop` ce224f15 (decisão 6a do dono: O3 em barras por faixa de dias úteis, sem o P95 no gráfico), contra a proposta `docs/ux/113-o3-grafico.md` (seção 2, lacuna 2, CA-8 e CA-11).

## O que foi conferido

- **Biblioteca (T2.5, CA-11):** `faixasDiasCiclo` (`packages/metricas/src/core/histograma.ts:152`) reusa `contarFaixas` e `indiceFaixa` (floor do valor, faixas inteiras e inclusivas) e o `percentil` da biblioteca; nenhum cálculo novo fora de `packages/metricas`. Ok.
- **20 itens:** `publicavel(a.valores.length)` devolve null abaixo de 20; `calcularO3` só espalha `faixasDias` quando não é null (`o3.ts:131`). A amostra é a mesma de `estatistica` (mesmo `naJanela` da classe), logo faixas e percentis aparecem e somem juntos. Ok.
- **Story, frente e projeto nunca juntos:** a amostra é `amostraBM('story', …)` por tipo, a mesma origem e granularidade do `estatistica` da classe; nada de Acelerato. Ok.
- **Largura e barras:** 8 faixas fechadas de largura `w` mais a aberta `8w+`, logo 9 barras (teto 10). `w` é a menor de 3, 5, 10, 20, 50 com P85 < 8w, senão 100. Com floor, P85 < 8w garante floor(P85) ≤ 8w-1, isto é, o P85 cai numa faixa fechada sempre que `w` < 100. Ok.
- **Contrato:** `faixasDias` opcional no Zod (`schemas.ts:189`) e fora do `required` da classe no `openapi.json` (conferido por script: `required` = tipo, n, estatistica, pontos, serieP85, variacaoP85). Nenhum consumidor em `web/` nem `server/` lê o campo ainda; nada quebra. O `docs/contratos/metricas/O3.md` e a fotografia `snapshots/resultados/O3.json` só acrescentam linhas (diff de 30 inserções e 0 remoções na fotografia): na base fictícia, P50, P85, P95, n e série ficaram iguais, o que reforça o CA-8.
- **CA-8:** `o3.ca8.test.ts` compara o mesmo contexto com a função ligada e desligada (mock que devolve null) e prova `estatistica`, `n`, `serieP85` e todo o resto do JSON iguais, sem o campo novo. O "antes" é simulado, não o código da base, mas a fotografia acima cobre o lado do código antigo. Ok.
- **Regra de largura (pergunta do brief):** é decisão técnica aceitável, não precisa ir ao dono. A proposta de UX delega explicitamente ("o back-end/biblioteca escolhe de forma que haja no máximo 10 barras, e a última é aberta"), a regra só agrupa contagens, não altera percentil, n, janela nem critério de cálculo (T2.6 não se aplica) e é determinística. Falta só registrá-la no contrato (A2).

## Testes rodados (carga de 1 min abaixo de 4, vitest com 2 workers)

- `npx vitest run --maxWorkers=2 src/core/histograma.faixasDias.test.ts src/businessmap/o3.ca8.test.ts src/businessmap/businessmap.test.ts` em `packages/metricas`, no head 56bf1cbb: 3 arquivos, 26 testes, todos verdes.
- Mutantes numa cópia por `git archive` (`mktemp -d`, fora da worktree), mesmos 3 arquivos; ver `## Sondas`.
- Suíte inteira e `pnpm run pronto`: não rodados (brief); valem o CI do MR e o PQ do autor.

## Sondas

- S1 · `const largura = 3 + 0 * p85` no lugar de `LARGURAS_CICLO.find(...) ?? LARGURA_CICLO_MAXIMA` (`histograma.ts:155`) · espera: algum teste vermelho · obtido: 26 de 26 verdes (mutante vivo).
- S2 · `p85 <= FECHADAS_CICLO * w` no lugar de `<` (`histograma.ts:155`) · espera: teste da borda vermelho · obtido: 3 de 3 verdes em `histograma.faixasDias.test.ts` (mutante vivo).
- S3 · `if (false) return null` no lugar de `if (!publicavel(...)) return null` (`histograma.ts:153`) · espera: vermelho · obtido: `abaixo de 20 itens não publica faixas` vermelho (morto; o sed também trocou a guarda irmã da linha 102, o que derrubou mais 2 testes, sem mudar a conclusão).

## Achados

- A1 (bloqueante) packages/metricas/src/core/histograma.faixasDias.test.ts:23 · teste "prazos longos alargam a largura" não confere a largura: com largura fixa 3 (S1) tudo segue verde e o P85 (112) cairia em "24+"; a regra de cálculo nova fica sem teste. Afirmar `f[0]` = 0-19 (w=20) e um caso com P85 de 400 ou mais (w=100).
- A2 (recomendado) docs/contratos/metricas/O3.md:1 · a regra de largura (candidatas 3, 5, 10, 20, 50 e 100; menor com P85 < 8w; 8 fechadas mais a aberta; floor do valor) aparece só no comentário do código; registrar na seção de regras de cálculo do contrato, fora das marcas geradas, para o front e o QA lerem o mesmo critério.
- A3 (recomendado) packages/metricas/src/core/histograma.faixasDias.test.ts:23 · borda P85 = 8w exato sem caso (S2 vivo); um caso com P85 exatamente 24 prova que a largura sobe para 5.
- A4 (recomendado) packages/metricas/src/core/histograma.ts:161 · a faixa aberta do O3 rotula `24+` e o `rotulo` dos demais histogramas rotula `+23` para o mesmo conceito; o `24+` segue a proposta de UX, mas a convenção dupla merece cartão para unificar.
- A5 (recomendado) packages/metricas/src/businessmap/o3.ts:110 · a mesma amostra (`amostraBM('story', naJanela.map(...), janela)`) é montada duas vezes, uma em `classesNaJanela` e outra aqui; dá para devolver a amostra junto do `estatistica` e reusá-la.

## Revalidação (head 7c40f138, E12.8)

- Delta lido: `forge-check parecer delta docs/reviews/113-como-ler-para-leigos-k594-back.md` deu o intervalo 56bf1cbb..7c40f138 e, no domínio, só `packages/metricas/src/core/histograma.faixasDias.test.ts` (+42 linhas, 0 remoções); fora do domínio, os pareceres de review e QA de ae2f09e7. Nenhuma linha de produção mudou: `git diff ae2f09e7 7c40f138 -- packages/metricas/src/core/histograma.ts` vazio; a regra de largura (`histograma.ts:155`) é a revisada.
- Testes novos: 12 escalas de P85 (2, 23, 24, 39, 40, 79, 80, 159, 160, 399, 400, 900) com a largura esperada, 9 faixas, primeira e oitava fechadas, aberta `8w+` e o P85 numa faixa fechada quando w < 100; e o caso de prazos longos (10 a 130, P85 112) que afirma `0-19`, a faixa `100-119` com o P85 e `160+`. A1 resolvido; A3 resolvido (caso 24 sobe para 5).
- Rodado no head (carga de 1 min entre 2,5 e 3,9; vitest com 2 workers): `histograma.faixasDias.test.ts` com 5 de 5 verdes; `eslint` no arquivo com rc=0. Suíte inteira: vale o CI do MR.
- Mutantes numa cópia por `git archive` em pasta de `mktemp -d`, removida depois (S4 a S6).

## Sondas (revalidação)

- S4 · `const largura = 3 + 0 * p85` (`histograma.ts:155`, o S1) · espera: vermelho · obtido: 2 de 5 vermelhos (escalas e P85 de 112); morto.
- S5 · `p85 <= FECHADAS_CICLO * w` (`histograma.ts:155`, o S2) · espera: vermelho · obtido: 1 de 5 vermelho (escalas, caso 24); morto.
- S6 · `?? 50` no lugar de `?? LARGURA_CICLO_MAXIMA` (`histograma.ts:155`) · espera: vermelho · obtido: 1 de 5 vermelho (escalas, casos 400 e 900); morto.

## Revalidação (head 61187256, E12.10)

- Delta lido: `forge-check parecer delta docs/reviews/113-como-ler-para-leigos-k594-back.md` deu o intervalo 7c40f138..61187256, sem o que veio da `develop` (merge 11e417de da base b2cbb864); no domínio, só `packages/metricas/src/core/histograma.ts` (+2, -1): saiu o ramo `f.min === f.max` do rótulo das faixas fechadas, com comentário no lugar.
- Inalcançável, conferido na fonte: as faixas fechadas são `{ min: i * largura, max: (i + 1) * largura - 1 }` (`histograma.ts:158`), logo `max - min = largura - 1`; `largura` só assume 3, 5, 10, 20, 50 (`LARGURAS_CICLO`) ou 100 (`LARGURA_CICLO_MAXIMA`), então `max - min >= 2` e `min === max` nunca ocorre; `contarFaixas` (`histograma.ts:89`) repassa `min` e `max` das definições sem alterá-los. A faixa aberta segue `${min}+`. O rótulo não muda em nenhum caso alcançável.
- Rodado no head (vitest com 2 workers): `histograma.faixasDias.test.ts` e `o3.ca8.test.ts`, 2 arquivos, 6 de 6 verdes. Sem mutante: a mudança só remove um ramo morto, sem guarda nova. Suíte inteira e cobertura de 100 por cento do pacote: vale o CI do MR.

## Parecer

Aprovado no head 61187256: a remoção do ramo morto não muda comportamento; A2, A4 e A5 seguem recomendados e viram cartão depois do merge.

Parecer anterior (7c40f138): aprovado; A1 e A3 resolvidos pelo teste, sem mudança de produção.

Parecer anterior (56bf1cbb): reprovado por A1: corrigir o teste (só teste, sem mudar código de produção) e devolver para revalidação pelo delta. O código de produção está correto e dentro do teto (cerca de 40 linhas fora testes e documentação); A2 a A5 viram cartão depois do merge se não entrarem na volta.
