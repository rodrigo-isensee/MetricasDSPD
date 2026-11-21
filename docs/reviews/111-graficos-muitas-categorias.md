---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-graficos-muitas-categorias
commit: 36528a87f424c140e330f7606df8c6ae0ad54078
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: gráficos de barras com muitas categorias e frase do S12 (111, E4.9)

Intervalo `gitlab-front/develop...HEAD` (`852d3f0..982c15e`) na `fix/111-graficos-muitas-categorias` do front: 2 commits, `81fa382 fix(web): S12 nomeia o sistema na frase de leitura` e `982c15e feat(web): padrão 10 maiores + Outros num componente só` (25 arquivos, +1032/-240). A `develop` local da worktree está atrasada; a base usada é `gitlab-front/develop`. Lido com `git log`, `git diff` e `grep`, contra `docs/ux/111-graficos-muitas-categorias.md` e as decisões G-1 e G-3 do dono. Nada rodado (sem `pnpm`, por ordem do brief): os mutantes abaixo são lidos contra os testes, não executados. A branch não está no remoto e não há MR: não há CI do head para citar; a suíte completa, e2e incluso, fica para o CI do MR.

## O que conferi

- **Componente único (G-3).** `agruparMaiores.ts` (puro: ordena por volume com desempate pt-BR, corta 10 de 13+, altura 32 x linhas + 56 entre 200 e 480) e `Barras` com a prop `agrupar`. Migrados: S12, O17 (causa e sistema, cada um na sua lista), motivos da sustentação, O19, T5, T7, E7 e AP-PROJETO; o `dezMaiores` do apontamento saiu e o `textos.ts` lê `LIMITE_MAIORES` do componente. A qualidade do apontamento (flags não excludentes, não soma) ficou sem `agrupar`, só com altura automática: correto.
- **Gatilho e Outros (G-1).** Até 12 mostra todas; 13+ dá 10 e `Outros (N substantivo)` por último, cor neutra só em série única, nome no rótulo (CA-16). Tabela equivalente com todas as categorias, coluna "No gráfico" e linha Total da soma dos valores (fora do modo percentual).
- **Medida que não soma.** `somavel: false` corta sem Outros e mostra "Mostrando 10 de N"; nenhum cartão migrado usa esse ramo hoje (T5 e E7 passam contagens no modo percentual, recalculadas sobre a soma).
- **Sem estatística (menos de 20).** Categoria com todos os valores nulos, com 13+, sai do gráfico e de Outros e vai só para a tabela, com aviso da quantidade. O teste de `barras-agrupadas.test.tsx` (CA-13) cai se o filtro `publicavel` regredir (o aviso some).
- **Fontes e pessoas.** Cada gráfico agrupa só a própria lista: S12, O17 e motivos no Acelerato; O19, T5, T7 e E7 no BusinessMap; AP-PROJETO por projeto. Nenhum eixo de pessoa, nenhum Outros por pessoa.
- **Total.** Nos cartões de contagem (S12, O17, motivos, O19, T7, AP-PROJETO) a frase, a barra Outros e a linha Total fecham com a soma das categorias recebidas. No E7 não fecha com o total do cartão (A1).
- **Testes que caem.** Corte, ordem, Outros por último, frase, altura, altura explícita e tabela caem se regredirem. Não caem: o percentual recalculado de Outros (A2) e o rótulo do grupo sem sistema no gráfico do S12 (A3).
- **`git stash` do autor.** Duas rodadas (16:43 e 16:49), ambas já descartadas (`git stash list` vazio). Os objetos que sobraram mostram que nada se perdeu: a árvore rastreada dos dois WIP (`ccf1b90`, `d36c11b`) é igual à do head; dos arquivos não rastreados (`4a8051e`, `d77385d`), cinco estão no head (um com a tipagem `Qualquer` corrigida depois) e três continuam só na árvore, iguais ao guardado: `docs/qa/111-filtros-sustentacao.md`, `docs/qa/111-s12-frase-sistema.md` e `docs/reviews/111-s12-frase-sistema.md`. São pareceres de outras etapas, sem commit; parecer só na árvore não vale.

## Delta da volta (E4.15)

Lido só `forge-check parecer delta docs/reviews/111-graficos-muitas-categorias.md`: intervalo `982c15e..3490a36`, um commit (`fix(web): volta dos gráficos de barras`), 5 arquivos no domínio (`Barras.tsx`, `planejarBarras.ts`, `operacionais.tsx`, `barras-ajustes.test.tsx`, `ramos.test.tsx`). Nada rodado (sem `pnpm`, por ordem do brief); sem MR, sem CI do head para citar.

- **A1 resolvido no caso apontado.** O total da frase soma visíveis, Outros e sem estatística (Barras.tsx:325), e a frase diz o que ficou fora por ter menos de 20 (quantas categorias e o volume); o teste grava "955 de 1.232" e a frase de fora. A categoria fixa nova do O19 ficou fora dessa soma: A5.
- **A2 resolvido.** `planejar` saiu para `planejarBarras.ts` e é testado direto: Outros em "a" vale 110 de 120; com `porContagem = false` daria 200 e o teste cai.
- **A3 resolvido.** O teste lê as categorias entregues ao `Barras` (mock que só o gráfico alcança): trocar `sistema || SEM_SISTEMA_S12` por `sistema` põe `''` na lista e o teste cai.
- **CA-19 feito.** `larguraRotulosEfetiva` limita o rótulo a 40% abaixo de 640 px, com a barra em pelo menos 120 px; largura lida pelo `onResize` do `ResponsiveContainer` (a prop existe no tipo do recharts instalado). Teste unitário de 320 a 639 px e um desenhado em 360 px. O piso de 48 px só fura a barra mínima abaixo de uns 212 px de gráfico, fora de uso real.
- **UX A1 resolvido.** Linha Total só com `plano.somavel`; teste com `somavel: false` sem Total.
- **UX A2 resolvido.** `margemDoValor` mede pelo maior texto (7 px por caractere + 16, mínimo 40); teste com "1.234,5".
- **UX A6 resolvido.** No percentual, Total só quando os valores são contagens (T5); com `contagens` (E7) sai. Teste dos dois ramos.
- **O19 (meu A4).** `fixaNoFim` põe "Não classificado" depois de Outros, fora do corte e de Outros, também com 12 ou menos; o teste usa a fixa como a maior. Ordem resolvida; a soma da frase não (A5).

## Delta da volta (E4.25)

Lido só `forge-check parecer delta docs/reviews/111-graficos-muitas-categorias.md`: intervalo `3490a36..7d881b4`, um commit (`fix(web): total da frase dos gráficos soma a categoria fixa no fim`), 3 arquivos no domínio (`Barras.tsx`, `planejarBarras.ts`, `barras-ajustes.test.tsx`). Nada rodado (sem `pnpm`, por ordem do brief); sem MR, sem CI do head para citar: a suíte completa, e2e incluso, fica para o CI do MR.

- **A5 resolvido.** `planejar` devolve `volumeFixas` (soma das `fixaNoFim`) e o total da frase passa a ser visíveis + Outros + sem estatística + fixas (Barras.tsx:326), as mesmas parcelas de `plano.todas`, que a linha Total da tabela soma. O percentual usa o mesmo total.
- **Teste cai sem a correção.** barras-ajustes.test.tsx:113 afirma "Os 10 maiores somam 955 de 1.722 chamados (55%)"; sem `volumeFixas` a frase diria "955 de 1.222" (78%) e o teste cai (mutante lido, não executado).
- O O14 saiu desta branch (E4.22); nada dele no intervalo.

## Delta da volta (E4.29)

Lido `forge-check parecer delta docs/reviews/111-graficos-muitas-categorias.md`: intervalo `7d881b4..36528a8`. O merge `d99bf0f` traz `22963b5`, que está em `gitlab-front/develop` (o aviso da ferramenta vem de ela olhar `origin`), sem resolução de conflito (`git show --cc` vazio) e sem tocar `charts/` nem `apontamento/textos.ts`; os outros arquivos do domínio vêm da `develop`. Revisado só `36528a8` (`test(web): fecha a cobertura de 100% dos gráficos de barras`). Nada rodado (sem `pnpm`, por ordem do brief); sem MR, sem CI do head para citar: a suíte completa, e2e incluso, fica para o CI do MR.

Nenhuma remoção muda o que a tela mostra:
- **Rótulo do eixo (Barras.tsx:157).** `payload?.value ?? ''` virou padrão `payload = { value: '' }`: igual sem payload; com payload, o recharts sempre passa o `value` da categoria (string).
- **Margem do valor (Barras.tsx:335).** Passou de `cfg[0]` para o maior entre todas as séries; só vale com `mostraValor`, que exige `unico` (`cfg.length === 1`): mesma conta.
- **`formatter` do `LabelList` (Barras.tsx:531).** Sai o `typeof v === 'number'`. Valor nulo não chega ao formatter: o `Label` do recharts 3.11 devolve `null` para valor `isNullish` antes de formatar (`Label.js:327`); valor número passa igual. Sem rede própria: A6.
- **`substantivo` (Barras.tsx:323).** `agrupar?.substantivo ?? ''` uma vez; a frase só existe com `plano`, que só existe com `agrupar`. Mesmo texto.
- **Singular de Demais (textos.ts:357).** `corte.demais` só não é vazio com 13 ou mais projetos (`agruparMaiores.ts:48`), logo `n >= 3`: o singular nunca aparecia (G-1).
- **Testes novos.** Tooltip de Outros com a nota e barra comum sem nota, formato da série em linha e o fallback, `TooltipTema` com e sem nota, ordem com categoria sem valor até 12, e as bordas de `planejar` no percentual (contagem ausente conta zero, volume zero dá nulo e não 0/0, série não medida fica nula). O caso do E7 com `porNatureza = []` mantém o sistema na tabela. Afirmam valores, não só passam pelas linhas.

## Achados

- A1 (bloqueante) web/src/components/charts/Barras.tsx:374 · O total da frase só soma categorias com estatística: no E7 com 13+ sistemas, os de menos de 20 saem e "de T entregas" fica abaixo de `r.total`; o teste (estrategicas.test.tsx:455) grava "255 de 329" com total 500. G-1 pede total preservado: usar o total do cartão ou dizer o volume de fora.
- A2 (bloqueante) web/src/components/charts/barras-agrupadas.test.tsx:127 · O teste do CA-12 só afirma o volume de Outros (120), que não depende de `porContagem`. Com `porContagem = false` (Barras.tsx:170), Outros soma percentuais e o empilhado 100% vira a média proibida, e a suíte segue verde. Afirmar o valor de Outros (110 de 120 em "a").
- A3 (bloqueante) web/src/features/complementares/ramos.test.tsx:341 · Reincide o A1 do review anterior (111-s12-frase-sistema). `getAllByText(...).length > 0` também acha a linha da tabela de reincidência (sustentacao.tsx:413), então trocar `sistema || SEM_SISTEMA_S12` (sustentacao.tsx:394) por `sistema` não derruba o teste. Afirmar o rótulo dentro da `figure`.
- A4 (recomendado) web/src/features/complementares/operacionais.tsx:168 · No O19, `ordenarMotivos` põe "Não classificado" por último (MotivoBloqueio.tsx:25). O `Barras` reordena por volume, então o gráfico e a tabela do cartão ficam em ordens diferentes e, com 13+, o motivo pode entrar em Outros. A spec não trata esse caso: vira pergunta à UX ou ao dono, sem inferir.
- A5 (bloqueante) web/src/components/charts/Barras.tsx:325 · O total da frase ignora `plano.fixas`: no O19 com 13+ motivos e Não classificado, a frase diz "955 de 1.222" e 78% (caso de barras-ajustes.test.tsx:99, NC = 500), e a linha Total da tabela soma 1.722. G-1 pede total preservado: somar as fixas e afirmar o total nesse teste.
- A6 (recomendado) web/src/components/charts/barras-cobertura.test.tsx:135 · Sem o `typeof` no formatter (Barras.tsx:531), o nulo só não vira "0" porque o recharts pula valor nulo antes de formatar. O teste da categoria sem valor não afirma a ausência do rótulo "0" nem lê a tabela que o nome promete; afirmar os dois.
