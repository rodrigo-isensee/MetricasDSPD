---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-textos-demais
commit: 27000f38cc5da9d0cdc7fdc0585a204b429e4639
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-23
---

# Review: 113-como-ler-para-leigos · K-586, textos para leigos dos outros painéis (E8.3)

Branch `feature/113-textos-demais` do repositório do front, head `4c87276e` sobre `7eadd322`. O `Revisar-sha` do brief (`ce224f15`) é do repositório do back; o campo `commit` traz o head revisado aqui. Diff: 9 arquivos (258+, 131−), só textos de `notas.ts` (Tático, Estratégico, Sustentação, Espera invisível, Complementares, Operacional O2 e O3) e testes; nenhum cálculo, contrato ou componente muda. As fórmulas foram conferidas contra o cálculo em `packages/metricas/src/` do back (`origin/develop` = `ce224f15`).

## Achados

- A5 (recomendado) web/src/features/complementares/notas.ts:359 · T14 diz "o time do filtro", mas o cartão segue rotulado "Meu time"; a nota não liga ao rótulo e ficou circular. Ver Detalhe A5.
- A6 (recomendado) web/src/features/tatico/notas.ts:42 · "Semanas para zerar só existe quando a fila não está crescendo"; o código anula também a fila estável (back t4.ts:48). Trocar por "quando a fila está diminuindo".
- A7 (recomendado) web/src/features/complementares/notas.ts:130 · T6 (e E5, linha 174): "sorteando semanas parecidas com as reais"; o núcleo sorteia as semanas reais, com repetição (back montecarlo.ts:106).
- A8 (recomendado) web/src/features/sustentacao/notas.ts:22 · S2 (e S3, linha 32) repetem "Os percentis aparecem escritos como..." sem mostrar percentil; basta "P1 a P5 são prioridades de chamado, não percentis".
- A9 (recomendado) web/src/features/sustentacao/notas.ts:39 · S4 lista "o primeiro nível (N1), os intermediários ou o especialista (N3)" e omite o fornecedor, que o código conta como quarto nível (contratos comum.ts:257, `NIVEIS_RESOLUCAO`; back s4.ts:42). Sugestão: "... ou o especialista (N3), ou pelo fornecedor".

## Detalhe dos achados

- A1: em `packages/metricas/src/businessmap/t4.ts:38-39,60` a razão é `somaC / somaV` sobre as semanas completas; não é a razão das medianas, e com semanas assimétricas os dois números diferem. Texto sugerido: "Razão: total de pedidos que chegaram ÷ total de entregas, nas semanas completas do período". O erro vem da proposta do UX (`docs/ux/113-como-ler-leigos-demais.md:101`, worktree k586-demais), que também precisa de correção.
- A2: `t4.ts:22-24` usa `periodoDe` (`businessmap/comum.ts:24`, `resolverPeriodo(f.periodo, ...)`), o período do painel, e só as semanas completas. Texto sugerido: "Entram as semanas completas do período escolhido no painel".
- A3: `packages/metricas/src/acelerato/s2.ts:59-61` filtra `data_finalizado` no `periodo`; a janela de 12 semanas é a do S1 (`s1.ts:26-28`). Texto sugerido: "Só entram os chamados fechados no período escolhido no painel".
- A4: `packages/metricas/src/acelerato/s5.ts:16-17`, `escalado = N2 || N3 || Fornecedor`. O "(N3)" foi acrescentado pelo autor (a proposta do UX diz só "o especialista") e descreve uma base menor que a real. Texto sugerido: "saíram do primeiro nível (N1) e foram resolvidos em outro nível (N2 ou N3) ou pelo fornecedor".
- A5: o rótulo "Meu time" aparece na legenda e na fatia (`e2e/tests-api/tatico-011-lote2.spec.ts:326,333,336`); "a equipe escolhida no filtro define o time do filtro" ficou circular. Sugestão: "o time escolhido no filtro (no gráfico, \"Meu time\")".

## Sondas

## O que foi conferido e está certo

- Decisão 13a: Meta e Cuidados só ganham o nome do dia a dia; nenhum valor de meta mudou (O2, O3, E1 e os textos de T6, E5, S10 conferidos no diff). O teste novo `notas-leigos.test.ts` prende isso nos 6 painéis.
- Decisão 14a: "cliente" e "solicitante" aparecem como papel (Espera invisível, T1); "área" só em T5 e T12, como origem do pedido, e com "não é nota da área nem comparação entre áreas".
- Nenhuma frase fala de pessoa nem compara times: T14 perdeu a primeira pessoa ("em que atuo"); E8 diz "contribuidores", sem nomear ninguém; T5, T12, T14 e S4 mantêm que não comparam pessoas, times, áreas ou níveis.
- Termos: os nomes "tempo típico (P50)", "prazo seguro (P85)" e "limite do normal (P95)" são os de `web/src/content/termos.ts:72-85`. Tático e Estratégico deixam de chamar `textoTermo` e escrevem a definição no texto, com o sujeito do cartão (frentes, projetos, chamados), como a proposta do UX pede (seção T7, "variante para frentes") e como o Operacional já faz. Nenhum termo novo fora de `termos.ts`.
- Números: nenhum valor inventado; os exemplos com `{...}` da proposta do UX ficaram fora. A única ilustração é "2,5 projetos em Evoluir" (E4, explica a casa decimal), não um valor de métrica.
- Fórmulas conferidas e coerentes com o código: T1 (blocos, `blocos.ts:15-18`; janela de 12 semanas, `t1.ts:22,37`), T2 (janela), T5 (falha = origem preenchida, `t5.ts:16`), T7, T9, E1 (janela e variação contra a janela anterior, `e1.ts:82-86`), E2 (`e2.ts:42-49`), E3 (`e3.ts:31-32`), S1 (janela), S3 (`p1p2Pct` só com 20 no mês, `s3.ts:38`), S4, S6, S7, T6 e E5 (P85 de quantidade conservador, "pelo menos", `montecarlo.ts:85`).
- A regra dos 20 itens no texto bate com o código de hoje (`MINIMO_AMOSTRA = 20` em `packages/contratos/src/comum.ts:4`, `origin/develop`). A decisão 11a (estatística a partir de 1 item, com aviso) ainda não está no código; quando entrar, estas notas terão de mudar junto (risco, não achado).

## Testes (worktree, 2 workers)

- O brief pede conferir `sustentacao/ramos.test.tsx` e `complementares/t15-tamanho-sprints.test.tsx`, que o autor disse ter ajustado e que não estão no commit: no head `4c87276e`, sem alteração na árvore, os dois passam. Rodada 1: esses dois, `notas-leigos`, `notas-sem-simulado`, `termos` e os `ramos` de Tático, Estratégico e Complementares: 8 arquivos, 96 de 96 verdes. Rodada 2: os testes que leem as notas (`componentes`, `complementares/notas`, `o14-textos-largura`, `taticas`, `exportar/modelo`, `exportar/selecao`, `setor-aplicaveis`, `sustentacao/notas`) e as pastas `operacional`, `espera-invisivel` e `visao-geral`: 29 arquivos, 466 de 466 verdes.
- Carga: a rodada 1 começou com carga de 1 minuto de 3,26. A rodada 2 começou com 6,59 (o pico subiu entre a leitura e o disparo) e o mutante com 4,15; as duas passaram do teto de 4 do brief. Fica registrado.

## Mutantes (revisor, cópia por `git archive 4c87276` em pasta de `mktemp -d`, apagada depois)

- M1 `operacional/notas.ts` O2.meta "limite do normal (P95)" → "P95" · espera: o teste da decisão 13a falha · obtido: `notas-leigos.test.ts` com 1 falha (`expected [ 'operacional/O2.meta' ] to deeply equal []`) e 5 passaram. Morto.

## Revalidação (volta 1, delta 4c87276e..27000f38)

- Delta lido: `forge-check parecer delta docs/reviews/113-textos-demais.md` · revalida: sim · intervalo `4c87276e..27000f38` · no domínio só `web/src/features/sustentacao/notas.ts` e `web/src/features/tatico/notas.ts` (3 linhas trocadas, só texto).
- A1 (bloqueante na rodada 1) resolvido, tatico/notas.ts:42: "total de pedidos que chegaram ÷ total de entregas, nas semanas completas do período" = back t4.ts:55-57,76 (`somaC / somaV` sobre as semanas completas).
- A2 (bloqueante na rodada 1) resolvido, tatico/notas.ts:42: "Entram as semanas completas do período escolhido no painel" = t4.ts:31,33,55 (`periodoDe`, `semanasEntre`, filtro `!emAndamento`).
- A3 (bloqueante na rodada 1) resolvido, sustentacao/notas.ts:20: "chamados fechados no período escolhido no painel" = s2.ts:59-61 (`data_finalizado` no `periodo`).
- A4 (bloqueante na rodada 1) resolvido, sustentacao/notas.ts:50: "resolvidos em outro nível (N2 ou N3) ou pelo fornecedor" = s5.ts:17-18 (`N2 || N3 || Fornecedor`).
- O "(N3) do S6" que o autor deixou: o S6 (sustentacao/notas.ts:58-67) não fala de N3 nem de nível. A base dele são os fechados no período, nos fluxos do PROC (s6.ts:22-25), e o texto bate. O "especialista (N3)" que sobrou está no S4 (linhas 39 e 43). Chamar o N3 de especialista é o mesmo nome do S5 e não diverge do código. Falta o fornecedor no `oQueE` do S4: virou A9 (recomendado), não bloqueia porque nenhuma fórmula é descrita errada.
- Testes: nenhum teste prende as frases trocadas (busquei as antigas e as novas em `web/src` e `e2e`: só aparecem nos dois `notas.ts`). Nesta volta não rodei teste: a carga de 1 minuto estava em 7,07, acima do teto de 4 do brief. O delta é só texto e fica com o CI do PR.

## Parecer

Aprovado no head `27000f38`. Os quatro bloqueantes da primeira rodada (A1 a A4) foram corrigidos com o texto sugerido e conferidos contra t4.ts, s2.ts e s5.ts do back (`origin/develop` = `ce224f15`). A5 a A9 são recomendados e viram cartão depois do merge.

Primeira rodada (head `4c87276e`): reprovado por A1 (T4, razão descrita como razão de medianas), A2 (T4, janela de 12 semanas), A3 (S2, janela de 12 semanas) e A4 (S5, base só N3).

- suíte: não rodada inteira (fica para o CI do PR); itens do diff na rodada 1: rc=0, 37 arquivos, 562 testes; na volta: não rodados (carga 7,07, delta só de texto)
