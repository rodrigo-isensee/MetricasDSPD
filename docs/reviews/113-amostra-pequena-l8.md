---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-amostra-pequena-l8
commit: d7989b1e4f83720993fbd28ca38dbf10fc576609
parecer: aprovado
revisor: tech-lead
data: 2026-11-24
---

# Review: K-592 L8, textos da regra dos 20 itens (E10.18)

- Branch `docs/113-amostra-pequena-l8`, base `develop` em `4785de1f`, head `eb334b09` (um commit: `docs: regra dos 20 itens vira aviso de amostra pequena...`). Oito arquivos.
- Base: decisões 4a (2026-11-23 14:36), 11a (16:53) e 18b (21:10) do dono, pedido 113; ADR 0039 §7 (frases do L8); ADR 0020 R4-8.
- Review independente: não escrevi estes textos.

## Conferência

- **CLAUDE.md:18** (regra inviolável): "abaixo de 20 itens a estatística sai com o aviso ... e quantos itens entraram, nunca sem eles, a partir de 1 item e em todas as métricas", com as decisões 4a e 11a, a data, T2.6, ADR 0039 e a regra anterior com data. Bate com 4a e 11a e com a frase do ADR 0039 §7.
- **CLAUDE.md:16** (cláusula o3): percentual por pessoa a partir de 1 apontamento, abaixo de 20 com o aviso e a contagem, decisão 18b com data e a regra anterior. Ordem neutra, sem semáforo, sem meta, sem comparação entre times e fora da exportação continuam no texto. "Fora da tela principal" não é regra nova: já está na checagem final do briefing (`briefing-execucao-metricas.md:631`).
- **Briefing**: 4.2 (linha 150), T2.5 (311), T6.2 (474, SLE com aviso pela 11a), 7.1 exceção do Apontamento (578, 18b), 7.3 (593) e checagem final (630). Cada um diz só a decisão, com a data. Sobra nenhuma frase "abaixo de 20, não publicar" no briefing (grep de `não publicar`, `mínimo`, `20 itens`). As linhas 245 e 304 ("amostra de 20 cards") são critérios de conferência manual, fora da regra.
- **ADR 0020 R4-8**: o3 nova com a 18b, a data, a ADR 0039 e a regra anterior. As outras cláusulas e as proibições continuam.
- **ADR 0039**: aceita, com P-K592-1 (a) e P-K592-2 (c) respondidas pela 11a e a 18b no cabeçalho. Tem critério de reversão (60 dias, P85 com amostra pequena contra o P85 aos 20) e "Por que o existente não basta". BusinessMap e Acelerato seguem separados: uma linha de referência por domínio na marca T2.6 (§5), e o L3c sem import de `businessmap`.
- **politica-de-mudanca.md:33**: a frase do ADR 0039 §7. A outra linha só muda espaçamento.
- **Linguagem ubíqua**: Taxa e Amostra mínima (`PISO_AMOSTRA = 1`, critério com data). O resto são separadores de tabela.
- **apontamento.ts**: só comentários, conferidos com o código na develop. `completos` usa `taxa` e já leva `pct` de 1 a 19 (`packages/metricas/src/businessmap/apontamento/qualidade.ts:24`). `porFlag` continua em `pctComPiso` até o L4. `prettier --check` está verde.
- **Biblioteca de cálculo §3.4**: `PISO_AMOSTRA = 1` (`comum.ts:13`), `amostraPequena` (`estatistica.ts:20`), `estatistica`/`taxa` com valor de 1 a 19 e Monte Carlo com `valor` (`montecarlo.ts:12-13`) batem com o código. O que não bate está no A1.
- **Regras invioláveis**: nenhum texto cria ranking, meta por pessoa, avaliação individual ou comparação entre times, e nenhum mistura BusinessMap com Acelerato.
- **Fora do conteúdo**: o commit reformata em massa (linhas em branco no briefing e no CLAUDE.md, separadores de tabela). Com `git diff -w` sobram 28 linhas de mudança real. A renderização não muda (a linha "Restrição que não se negocia" já era continuação preguiçosa do item anterior).

## Achados

- A1 (bloqueante) docs/tecnica/biblioteca-de-calculo.md:114 · afirma no presente que histograma, O15, semáforo, SLE e pct por pessoa já saem de 1 a 19 com a marca; o código não faz (histograma.ts:101 e o15.ts:26 dão null; a linha 135 diz o contrário). Separar regra de estado.
- A2 (recomendado) docs/tecnica/biblioteca-de-calculo.md:161 · cita `pontoEsperaAmostraPequena` como já emitido; sem chamador de produção (espera.ts:61). Citar `estatisticaEspera` e o L3 para o ponto da série.
- A3 (recomendado) packages/contratos/src/apontamento.ts:217 · comentário "% só com n >= 20" vencido pelo L2 (`taxa` dá `pct` de 1 a 19); mesma classe do A6 do L2.
- A4 (recomendado) CLAUDE.md:18 · "em todas as métricas" pode ser lido como valendo para `MINIMOS_PESQUISA` (anonimato), que a ADR 0039 §1.4 mantém; acrescentar a ressalva.
- A5 (recomendado) docs/briefing-execucao-metricas.md:1 · cerca de 190 linhas em branco de reformatação no mesmo commit da regra; separar em commit `style(docs)` próprio.

## Detalhe dos achados

- **A1:** o teste `core.test.ts:180` afirma `null` com 19 no histograma. O `porFlag` e a utilização por pessoa seguem em `pctComPiso` até o L4, e o semáforo e o SLE até o L6. A ressalva da linha 118 cobre só "campos de corte próprio", e o histograma não é um deles. O brief pede que os textos não prometam o que só vem nos lotes L3 a L7. Correção sugerida: deixar a regra ("vale para todas as métricas, decisão 11a") e escrever o estado de hoje em frase separada. Já saem de 1 a 19: `estatistica`, `taxa`, `pctDiasUteis`, Monte Carlo e `estatisticaEspera`. Seguem sem número abaixo de 20 até o lote de cada um: histograma (ainda sem lote, A8 do L2), O15 (L3a), `porFlag`/utilização por pessoa (L4), semáforo e SLE (L6). Ajustar também a linha 135.
- **A3:** o L8 já atualizou os comentários das linhas 239-241 do mesmo arquivo. A classe "comentário vencido pela troca do critério" volta neste pedido (A6 do L2).
- **A5:** `format:check` não cobre `docs/` nem `CLAUDE.md`. Com `git diff -w` sobram 28 linhas de mudança real, e a renderização não muda.

## Verificações

- `npx prettier --check packages/contratos/src/apontamento.ts`: "All matched files use Prettier code style!".
- Diff de `apontamento.ts` só em comentários (filtro das linhas `+`/`-` fora de comentário: vazio). Não há guarda mudada, então não há mutante a declarar.
- Suíte, `pronto` e CI: não rodados nem citados. A branch não foi enviada, e o diff de código é só comentário.
- `test -e docs/briefing-execucao-metricas.md`: existe.

## Sem achado de segurança

O texto não abre dado novo. O `pct` por pessoa de 1 a 19 é `k / n` de um "k de n" que já é publicado (parecer do L2), e a 18b é decisão do dono.

## Revalidação (head d7989b1e, E10.20)

- Delta lido por `forge-check parecer delta docs/reviews/113-amostra-pequena-l8.md` (intervalo `eb334b09..d7989b1e`): `CLAUDE.md`, `docs/briefing-execucao-metricas.md`, `docs/tecnica/biblioteca-de-calculo.md` e `packages/contratos/src/apontamento.ts`. Cada frase nova foi conferida contra o código da develop (`4785de1f`, que a branch carrega sem mudança de código).
- **A1 resolvido.** `biblioteca-de-calculo.md:114` ficou só com a regra (11a, 18b). A linha 115 diz o estado de hoje, e tudo bate com o código. Saem de 1 a 19 com a marca: `estatistica` (`estatistica.ts:26-31`), `taxa` (`:65-69`), `pctDiasUteis` (`:77-90`), Monte Carlo (passa por `estatistica`) e `estatisticaEspera` (`espera.ts:42-47`). Seguem nulos abaixo de 20: O15 (`o15.ts`, `contagemDaFase`), `porFlag` e utilização (`pctComPiso`, `apontamento/comum.ts:43-46`, `qualidade.ts:27`, `capacidade.ts:22`) e o histograma (`histograma.ts:101`). A linha 136 também foi corrigida. A linha 119 ("enquanto o lote de uma métrica não chega, ela segue sem o número") cobre o que a lista não nomeia, e nada é prometido no presente.
- **A2 resolvido.** `biblioteca-de-calculo.md:162` cita `estatisticaEspera` como o que sai hoje e diz que `pontoEspera` segue nulo abaixo de 20 (`espera.ts:51-52`), sem chamador de produção para `pontoEsperaAmostraPequena`. Um grep fora de testes acha só a definição.
- **A3 resolvido.** `apontamento.ts:217` agora diz "% a partir de 1 (abaixo de 20, amostra pequena)", o que bate com `completos: taxa(...)` (`qualidade.ts:24`). O diff fora de comentário está vazio, e o `prettier --check` está verde.
- **A4 resolvido** no CLAUDE.md:20 e no briefing 4.2. A ressalva "respondentes por grupo" bate com `MINIMOS_PESQUISA` (`contratos/src/comum.ts:29`) e com a ADR 0039 §1, item 4.
- **A5** (reformatação no mesmo commit) não foi tratado na volta. Continua `recomendado` e vira cartão depois do merge.

## Achados da revalidação

- A6 (recomendado) docs/tecnica/biblioteca-de-calculo.md:115 · a atribuição de lotes diverge da ADR 0039 §6. O21 (FL1) e E7, T8, T11 e T13 (FL2/FL3) estão no L4 (objetos fechados), não no L3a nem no L3b. A participação da matriz por pessoa e a da distribuição (`pctComPiso` em `matriz.ts:37` e `distribuicao.ts:29`) também são do L4 e não aparecem na lista. Não bloqueia, porque nenhuma delas é dada como já pronta e a linha 119 vale para todas.
- A7 (recomendado) docs/tecnica/biblioteca-de-calculo.md:162 · "preparação do L3b" não tem respaldo na ADR 0039. `pontoEspera` serve o EI do BusinessMap (`businessmap/ei.ts:102`, FL1 a FL3) e do Acelerato (`acelerato/ei.ts:106`), e nenhum lote L3 inventaria o EI. Escrever "sem lote ainda" e levar o EI ao inventário do L5 (risco r1 da ADR).

## Verificações da revalidação

- `npx prettier --check packages/contratos/src/apontamento.ts`: "All matched files use Prettier code style!".
- O diff de `apontamento.ts` fora de comentário está vazio. Não há guarda mudada, então não há mutante.
- Suíte e CI não foram rodados: a volta é só de texto e de comentário.
