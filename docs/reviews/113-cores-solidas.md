---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-cores-solidas
commit: 36a7e601f44e1d2fceac4d84cc499e8b54476adb
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-595, barras empilhadas com cores sólidas, sem hachura (E13.2)

Branch `feature/113-cores-solidas` do repositório do front, head `6dc71fb5`, delta sobre `262e083`. O `Revisar-sha` do brief (`ce224f15`) é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `Barras.tsx` (+5 −2), `tema.ts` (+6 −4), `PadroesSvg.tsx` (1 linha), `tokens.css` (+6), testes em `graficos-composicao.test.tsx`, `graficos.test.tsx` e `motivo-nao-classificado.test.tsx`. Dentro do teto H1 (menos de 25 linhas de código). Sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## O que foi lido

- Lugar único: a regra mora no `Barras` (`empilha ? 'liso' : ...`, `Barras.tsx:291`), que cobre `empilhado` e `percentual`; o `marcaDoTipo` também passa a devolver `liso` (redundante com o `Barras`, porque só é usado em gráficos empilhados: O4 por tipo, O7 e `fluxo.tsx:409`), mas coerente.
- Gráfico não empilhado: o ramo `agrupado` do `Barras` é idêntico ao anterior; `Histograma`, `AreaEmpilhada` e `SerieLinhas` não foram tocados; o O4 sem "por tipo" não usa `marcaDoTipo`. Nenhum não empilhado muda.
- Legenda: sai do mesmo `cfg` (`Barras.tsx:369`), então acompanha o `liso`.
- Em andamento: o `Cell` usa `preenchimento('listras', ...)` para `__andamento` (`Barras.tsx:601`), independente de `s.padrao`, e a legenda empurra o item "Em andamento" com `listras` (`Barras.tsx:379`); mantém as listras, e agora é a única textura do gráfico.
- Números: o diff não toca dados, DTO, `useMetrica` nem biblioteca de métricas; nenhum número muda.
- Séries 8 a 10: tipo `IndiceCor`, `PadroesSvg` e `tokens.css` (claro e escuro) andam juntos. Contraste não textual (WCAG 1.4.11, 3:1) conferido: claro sobre `#ffffff` 5,92 / 4,51 / 4,62; escuro sobre `#161c2a` 5,94 / 9,39 / 10,0.
- `CORES_DOS_TIPOS[i] ?? 1`: `i` vem de `Math.max(0, indexOf)` e a lista tem 9 entradas, como `ORDEM_TIPOS`; o fallback nunca dispara.
- Todos os `Barras` empilhados ou percentuais do front foram percorridos (17 usos) para ver se alguma série dependia só do padrão para se distinguir: O15 depende (A1); os demais têm cor distinta por série ou até 6 séries sem cor (o ciclo `corNaPosicao` é de 6; T5 tem 6, S3 tem 5, motivos de S5/S6 até 6).

## Testes

Não rodados: a carga de 1 minuto ficou entre 4,4 e 5,7 em todas as leituras (`uptime`), acima do limite 4 do brief. Os testes novos e o mutante ficam para a volta ou para o QA (E13.3).

## Achados

- A1 (bloqueante) web/src/features/operacional/components/CartaoO15.tsx:105 · As 3 séries do O15 têm cor 7 e só o padrão as distinguia; com liso forçado, barras e legenda ficam iguais (E13: cor distinta por categoria). Dar cor própria a cada grupo e testar 3 fill diferentes.
- A2 (recomendado) web/src/features/estrategico/components/CartaoE2.tsx:70 · A série "(destaque)" do E2 era marcada por `cruzado`; agora é só a cor 6. Continua distinta das demais (ciclo 1 a 5), mas o destaque perdeu o reforço; a leitura é da revisão de UX (E13.4).
- A3 (recomendado) web/src/features/operacional/components/CartaoO12.tsx:21 · Os `padrao` explícitos dos gráficos empilhados (O12, O1, O18, O15, `previsao.tsx`, `fluxo.tsx`, `estrategicas.tsx`, `operacionais.tsx:185`) viram configuração inerte. Sugestão: cartão para removê-los e documentar no `SerieBarra.padrao` que o campo vale só no modo `agrupado`.
- A4 (recomendado) web/src/components/charts/tema.ts:10 · Com o padrão fora do empilhado, a única garantia de distinção é a cor, e `corNaPosicao` cicla em 6: uma futura série 7 sem `cor` repete a série 1 sem aviso. Sugestão: ciclar nas 9 cores distintas (1 a 6, 8 a 10) ou afirmar em teste o limite.

## Detalhe do A1

"Contido pela equipe", "Chegou ao negócio" e "Escapou para produção" (`CartaoO15.tsx:11` a `:13`) têm `cor: 7` comum e padrões `liso`, `listras` e `cruzado`; com o `Barras` forçando `liso` no empilhado (`Barras.tsx:291`), o `fill` das três vira `var(--serie-7)` (`Barras.tsx:591`), na barra e na legenda.

## Revalidação (head 0068d2bd)

Delta lido por `forge-check parecer delta docs/reviews/113-cores-solidas.md`, intervalo `6dc71fb5..0068d2bd`: `9e8916e` (`Barras.tsx`, `tema.ts`, `CartaoO15.tsx`, `graficos.test.tsx`) e o merge `ccfcd43` (só `app.test.tsx`, O4 empilhado por tipo, já revisado em `113-o4-o7-tipos.md`). Testes não rodados: carga de 1 minuto em 6,08 e 6,33 (`uptime`), acima do limite 4 do brief; sem PR, a suíte inteira fica para o CI.

- A1: código resolvido. O15 com `cor` 1, 2 e 3 e `padrao: 'liso'` por grupo (`CartaoO15.tsx:11` a `:13`, `:108`); barras e legenda saem do mesmo `cfg`, então as três ficam distintas. Falta o teste (A5).
- Borda (A1 do QA): `stroke` `var(--superficie)` com 2 px só quando `empilha` (`Barras.tsx:588`, `:604`), no `Bar` e no `Cell`; o ramo `agrupado` mantém `corSerie` e a espessura de antes (o `Cell` agora repete explicitamente o `strokeWidth` do `Bar`, mesmo valor). `--superficie` existe nos dois temas (`tokens.css:12`, `:54`).
- A4: resolvido. `corNaPosicao` percorre 1 a 6 e 8 a 10 e só cicla a partir da 10ª série (`tema.ts:9` a `:13`); `PadroesSvg` já define padrões para 8 a 10, então `SerieLinhas`, `Histograma` e `AreaEmpilhada`, que também usam `corNaPosicao`, continuam com padrão válido. Efeito fora do empilhado: série 7 a 9 sem `cor` deixa de repetir a 1, o que só melhora a distinção.
- A2 e A3 seguem recomendados, sem mudança.

## Achados da revalidação

- A5 (bloqueante) web/src/features/operacional/components/CartaoO15.tsx:108 · pendente: o teste que o A1 pedia ("testar 3 fill diferentes") não veio. Nenhum teste renderiza o O15 nem os rótulos "Contido pela equipe", "Chegou ao negócio" e "Escapou para produção" (busca em `web/src/**/*.test.tsx`: zero ocorrências), então voltar `cor: g.cor` para `cor: 7` passa na suíte. Regra do projeto: todo bug corrigido ganha teste que falha antes e passa depois (`praticas.md`, seção 4). Sugestão: o molde de `graficos-composicao.test.tsx:146` (fill do `rect[rx]` da legenda) aplicado ao `CartaoO15`, esperando três valores distintos.
- A6 (recomendado) web/src/components/charts/graficos.test.tsx:147 · O teste de `corNaPosicao` afirma só as posições 0 e 6; o "sem repetir até a 10ª série" não está afirmado (uma lista com cor repetida nas posições 7 e 8 passa). Sugestão: afirmar que as posições 0 a 8 dão 9 cores distintas, nenhuma 7, e que a 9 volta à 1.
- A7 (recomendado) web/src/components/charts/Barras.tsx:588 · A borda de 2 px não tem teste (atributo só do SVG; a prática do projeto testa componentes pela tabela e pelo texto). A conferência fica com a revalidação do A1 do QA ou com o e2e visual.

## Segunda revalidação (head ebcc0642)

Delta lido por `forge-check parecer delta docs/reviews/113-cores-solidas.md`, intervalo `0068d2bd..ebcc0642`: só `ebcc064`, 43 linhas de teste em `semanal.test.tsx`, `graficos.test.tsx` e `graficos-composicao.test.tsx`; nenhum código de produção mudou. Carga de 1 minuto em 3,65 e 3,55 (`uptime`, `/proc/loadavg`) antes de cada rodada.

- Rodados os três arquivos com `vitest run --maxWorkers=2`: 3 arquivos, 69 testes verdes.
- A5: resolvido. `semanal.test.tsx` renderiza o O15 com 20 bugs e confere o `fill` do `rect[rx]` da legenda de cada grupo: `var(--serie-1)`, `var(--serie-2)` e `var(--serie-3)`. Mutante numa cópia por `git archive` em pasta de `mktemp -d` (`cor: g.cor` trocado por `cor: 7` em `CartaoO15.tsx:108`): o teste cai, com os três grupos em `var(--serie-7)`.
- A6: resolvido. `graficos.test.tsx` afirma 9 cores distintas nas posições 0 a 8 e a posição 9 igual à 0. Não afirma a ausência da cor 7, mas o conjunto de 9 distintas já impede a repetição que o A6 apontava.
- A7: resolvido. `graficos-composicao.test.tsx` confere `stroke` `var(--superficie)` em todos os segmentos do empilhado e a ausência dele no lado a lado.
- A2 e A3 seguem recomendados (cartão depois do merge).

Sem bloqueante aberto: parecer aprovado no head `ebcc0642`. A suíte inteira fica para o CI do PR.

## Terceira revalidação (head 36a7e601)

Delta lido por `forge-check parecer delta docs/reviews/113-cores-solidas.md`, intervalo `ebcc0642..36a7e601`. A ferramenta avisou que o merge `670bcd6` não está na `origin/develop` local e listou tudo o que ele trouxe; o remoto do front é `gitlab-front`, e `670bcd6` é ancestral de `gitlab-front/develop` (conferido com `git merge-base --is-ancestor`). O que esse merge trouxe (O4 empilhado por tipo, O7 em um gráfico só, P50, S3 e textos) já tem parecer próprio (`113-o4-o7-tipos.md` e os demais). Comparando o diff de produção da branch sobre a base antiga (`3e31eed..ebcc0642`) com o diff sobre a develop nova (`670bcd6..36a7e601`), fora de testes, a única diferença própria é a linha do `marcaDoTipo`; nenhum outro código de produção mudou. Pareceres em conflito ficaram na versão da develop.

- `tema.ts:39` a `:40`: `CORES_DOS_TIPOS[i] ?? 1` virou `CORES_DOS_TIPOS[i] as IndiceCor`. Prova conferida: `ORDEM_TIPOS` e `CORES_DOS_TIPOS` têm 9 entradas cada, e `i = Math.max(0, indexOf(tipo))` fica entre 0 e 8; o `as` só atende ao acesso indexado sem garantia, sem mudar o valor. Tipo desconhecido segue na cor 1 (`indexOf` = -1, `i` = 0, cor 1), afirmado em `graficos.test.tsx:150`.
- `barras-cobertura.test.tsx:229` a `:257` (novo): no modo agrupado, série `contorno` desenha `stroke-width` 2 em cada barra, e série lisa, 1.
- Carga de 1 minuto em 3,77 a 3,79 antes da rodada: `vitest run --maxWorkers=2` em `barras-cobertura.test.tsx` e `graficos.test.tsx`, 2 arquivos, 28 testes verdes.
- Mutante numa cópia por `git archive` em pasta de `mktemp -d` (removida depois): `s.padrao === 'contorno' ? 2 : 1` trocado por `1` no `Cell` (`Barras.tsx:605`): o teste do contorno cai. A mesma troca só no `Bar` (`Barras.tsx:589`) sobrevive, porque o `Cell` de cada ponto repete a espessura e prevalece sobre a do `Bar` (A8).
- A2 e A3 seguem recomendados (cartão depois do merge).

## Achados da terceira revalidação

- A8 (recomendado) web/src/components/charts/Barras.tsx:589 · O `strokeWidth` do `Bar` é sombreado pelo do `Cell` (`:605`), desenhado para cada ponto; trocar a expressão do `Bar` por `1` passa na suíte. Sugestão: uma só fonte da espessura, ou anotar que a do `Bar` não vale para as barras.

Sem bloqueante aberto: parecer aprovado no head `36a7e601`. A suíte inteira fica para o CI do PR.
