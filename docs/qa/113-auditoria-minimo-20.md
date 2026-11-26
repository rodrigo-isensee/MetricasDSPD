---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k592-l4a-tambem
commit: 0c9094e0a5166504d19f3cf10aad0fa27d4bb310
parecer: reprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 1
bugs_medios: 9
bugs_baixos: 2
data: 2026-11-25
---

# Auditoria de QA: o valor aparece abaixo de 20 itens em todas as métricas? (E18.316, decisão 11a, ADR 0039)

Resposta curta: **não**. No back, o valor de 1 a 19 já sai em quase tudo (núcleo + irmãos `<campo>AmostraPequena` da L3a/L3b/L3c, que estão na homolog), mas sobram 8 pontos sem valor e sem lote. No front, **só o O3 mostra o valor** abaixo de 20 (e nem a tabela dele); todo o resto ainda mostra o aviso sem número, e o texto "ainda sem valor calculado" do `AmostraInsuficiente` do L7 descreve isso. É a queixa do dono (21:44).

Auditoria de leitura e execução parcial, sem diff novo a revisar: não há mutante nem "vermelho antes do verde" (nenhum teste de correção foi escrito). Sem PR da auditoria: `ci: não se aplica`.

## Refs lidas

| Camada | Ref | sha |
|---|---|---|
| Back, homolog (= develop, 0 commits à frente) | `origin/develop` / `origin/homolog` | `c0d86b03a` / `e794ac8fa` |
| Back, L4a (esta worktree, aprovado) | `feature/113-k592-l4a-tambem` | `8c2f00493` (revisar `0c9094e0a`) |
| Back, L4b | `feature/113-k592-l4b-apontamento` | `2d6a06255` = base: **branch vazia, sem commit** |
| Back, L6 | `feature/113-k592-l6-semaforo` | `5250526d9` (aprovado) |
| Front, develop | `gitlab-front/develop` | `8a790a3` |
| Front, L7 | `feature/113-k592-l7-amostra` | `65b97e4` (lote 1 + delta; fora da develop do front) |

## Execução

- Sonda no núcleo (fora da worktree, em pasta temporária, 1 worker): com n = 5, `percentis` sai `insuficiente` **com** `valor` (p50 3, p85 4,4, p95 4,8), mas `histograma()` sai `null` e `pontoEspera()` sai `{cliente:null,time:null,indicePct:null}`. Prova os achados A1 e A2.
- L4a: e7, t11, t8, o21, t13 e `k592-l4a-qa.test.ts`: 6 arquivos, 93 testes verdes (1 worker).
- L6: `qa-k592-l6-semaforo.test.ts` e `visaoGeral.test.ts`: 2 arquivos, 108 testes verdes (1 worker).
- Pacote que o front instala: `@metricas-dspd/contratos@0.6.0` (`web/node_modules`) traz a L1 e o `faixasDiasAmostraPequena` do O3, mas **não** traz `p85AmostraPequena`, `sleAmostraPequena`, `pctAmostraPequena`, `densidadeAmostraPequena`, `itensAmostraPequena`, `participacaoAmostraPequena` nem `statusMetaAmostraPequena` (grep em `dist/*.js`: 0). O back tem a mesma versão `0.6.0` (de 22/11, antes da L1): falta publicar versão nova e subir o pin (ADR 0034) antes de qualquer lote de front que leia os irmãos.

## Tabela métrica a métrica

Legenda do back: **H** = aparece hoje na homolog; **L4a / L4b / L6** = aparece depois desse lote; **FALTA** = sem lote. Front: **hoje** = `gitlab-front/develop`; **L7** = branch `feature/113-k592-l7-amostra`; **sem valor** = a tela mostra só o aviso e `n`, nunca o número.

| Métrica | Back: valor de 1 a 19 | Front: valor na tela | Plano mínimo para o que falta |
|---|---|---|---|
| O1 | H (`taxa`); veredito: L6 | sem valor (`CartaoO1.tsx:66` só em `ok`) | back: nada; front: `CartaoO1.tsx` |
| O2 | referência H; `situacao` de cada item e `statusMeta`: **FALTA** (`o2.ts:62,94`: só com referência `ok`) | sem valor (`CartaoO2.tsx:127,150`) | back node-backend: `o2.ts`, `schemas.ts` (irmão `situacaoAmostraPequena`, `statusMetaAmostraPequena`); front: `CartaoO2.tsx` |
| BLOQUEADOS, O7, O17, O20, E3, E4, E8, T9 | sem corte de 20 (contagem) | n/a | nada |
| O3 | H (percentis, `faixasDias`, linhas); `serieP85` e `variacaoP85`: **FALTA** (`o3.ts:150-154`, `p85NaJanela` devolve null com n < 20) | **hoje e L7**: percentis e histograma com selo (`CartaoO3.tsx:42,107`); tabela por tipo sem valor (`:80-82` chama `CelulaInsuficiente` sem valor); série e variação sem valor | back: `o3.ts`, `schemas.ts` (irmão por ponto da série e da variação); front: `CartaoO3.tsx:80-82`, gráfico da série |
| O4 | H (`estatistica`) | sem valor (`CartaoO4.tsx:29,96,109`) | front: `CartaoO4.tsx` |
| O5 | H | sem valor (`complementares/fluxo.tsx:40,97`; texto antigo `:55`) | front: `fluxo.tsx` |
| O6 | H; veredito: L6 | sem valor (`fluxo.tsx:118`) | front: `fluxo.tsx` |
| O8 | H (estatística e mediana por tamanho `medianaAmostraPequena`); `acimaP85AnteriorPct` sai null se a janela anterior tem < 20 (`o8.ts:60`): FALTA (baixa) | sem valor (`fluxo.tsx:211`, `:193` ainda diz "de 20 itens mínimos") | back: `o8.ts` (opcional); front: `fluxo.tsx` |
| O9 | H (relógios, histogramas e série mensal com irmãos) | sem valor (`CartaoO9.tsx:25-26,123`) | front: `CartaoO9.tsx` |
| O10 | H (`p50/p85AmostraPequena`; empilhado não tem corte) | sem valor (`CartaoO10.tsx:72,106`) | front: `CartaoO10.tsx` |
| O11, O14, O15, O16 | H (irmãos da L3a) | sem valor (O15: `CartaoO15.tsx:54`; os demais em `complementares/operacionais.tsx`) | front: `CartaoO15.tsx`, `operacionais.tsx` |
| O12, O13, O18, O19, O24, O25, O26 | H (núcleo: `taxa`/`estatistica`/`pctDiasUteis` com `valor`) | sem valor (`CartaoO18.tsx:16` mostra "indisponível"; O19 `operacionais.tsx:130,211`; O24-O26 `operacionais.tsx`/`taticas.tsx`) | front: `CartaoO18.tsx`, `operacionais.tsx`, `taticas.tsx` |
| O21, T13 | H (núcleo, confirmado no review do L4a); L4a prova com testes | sem valor (`operacionais.tsx:399`, `taticas.tsx:455` "menos de 20 itens no tipo") | front: `operacionais.tsx`, `taticas.tsx` |
| O22 | estatística H; **histograma FALTA** (`o22.ts:87,103`, `histograma()` null) | sem valor | back: `core/histograma.ts`, `o22.ts`, `schemas.ts`; front: card O22 |
| O27 | taxa por tipo H; **`causas` FALTA** (`o27.ts:36`: só `t.status === 'ok'`, devolve null) | sem valor (`CartaoO27.tsx:91` "Menos de {MINIMO} bugs") | back: `o27.ts`, `schemas.ts` (irmão `causasAmostraPequena`); front: `CartaoO27.tsx` |
| T1 | H | sem valor (`CartaoT1.tsx:43,89`: "Amostra pequena: N itens, sem barra") | front: `CartaoT1.tsx` |
| T2 | H (`sleAmostraPequena`); veredito: L6 | sem valor (`CartaoT2.tsx:78` "de 20 itens mínimos") | front: `CartaoT2.tsx` |
| T3 | H (`pctAmostraPequena` por fatia) | sem valor (`CartaoT3.tsx:23-24,61,87`) | front: `CartaoT3.tsx` |
| T4 | H; veredito: L6 | sem valor (`CartaoT4.tsx:31,64`) | front: `CartaoT4.tsx` |
| T5 | H (`anteriorPct`/`variacaoPct` com irmão); **ranking `variacaoSemestre` só com sistema de 20+** (`t5.ts:71`): FALTA | sem valor (`CartaoT5.tsx:30,113`) | back: `t5.ts` (`comPct` aceitar `insuficiente` com `valor`); front: `CartaoT5.tsx` |
| T6, E5 (Monte Carlo) | H (núcleo `estatistica`: de 1 a 19 sai com `valor`; E5 `medianaAmostraPequena`) | sem valor (`previsao.tsx:62,83,99,376`) | front: `previsao.tsx` |
| T7 | referência H; **histograma FALTA** (`t7.ts:36,91`); **`idades[].situacao` fica `sem-referencia`** (`t7.ts:72`) | sem valor (`CartaoT7.tsx:22,142`) | back: `histograma.ts`, `t7.ts`; front: `CartaoT7.tsx` |
| T8 | **L4a** (`entreguePct` e irmãos); hoje: `insuficiente` sem valor (`t8.ts:140,145`) | sem valor (`previsao.tsx:160-169` "abaixo de 20 sprints nada é publicado") | front: `previsao.tsx` |
| T10, T12, T14, E6, E9 | H (núcleo). T14: a ocultação de projeto por privacidade (`outrosPublicavel`) é outra regra, fora desta | sem valor (`taticas.tsx`, `estrategicas.tsx:203`) | front: `taticas.tsx`, `estrategicas.tsx` |
| T11 | **L4a** (`mediaMensalAmostraPequena`, `anosAmostraPequena`) | sem valor | front: `taticas.tsx` |
| T15 | H, mas `valor` de 1 a 19 sai **sem arredondar** (`t15.ts:29-39` só arredonda no ramo `ok`): baixa | sem valor (`previsao.tsx:227-240`) | back: `t15.ts` (arredondar nos dois ramos); front: `previsao.tsx` |
| E1 | H (`atualAmostraPequena`, `anteriorAmostraPequena`, variação) | sem valor (`CartaoE1.tsx:31,48` "de 20 projetos mínimos") | front: `CartaoE1.tsx` |
| E2 | H (`pctAmostraPequena`); veredito: L6 | sem valor (`CartaoE2.tsx:29,83` "de 20 itens mínimos") | front: `CartaoE2.tsx` |
| E7 | **L4a** (`participacaoAmostraPequena`) | sem valor (`estrategicas.tsx:283,312`) | front: `estrategicas.tsx` |
| S1 | estatística H; **`razaoMediana` e `razaoP85` ficam null** (`s1.ts:64,73`: só `est.status === 'ok'`); veredito: L6 | sem valor (`CartaoS1.tsx:78,161`) | back: `s1.ts` (calcular a razão do `valor`, ou irmão); front: `CartaoS1.tsx` |
| S2, S8 | H (`taxa`); veredito: L6 | sem valor (`CartaoS2.tsx:45,94`) | front: `CartaoS2.tsx` |
| S3, S4, S5, S6 | H (L3c, `pctPequeno` em `acelerato/comum.ts:92`) | sem valor: S3 (`CartaoS3.tsx:32,109,129` "— menos de 20 chamados"), S4 (`CartaoS4.tsx:54,100`), S5 Motivos (`CartaoMotivos.tsx:72,111`: selo, mas percentual `—` e texto "de 20 itens mínimos"), S6 (`CartaoS6.tsx:18`) | front: `CartaoS3.tsx`, `CartaoS4.tsx`, `CartaoMotivos.tsx`, `CartaoS6.tsx` |
| S7, S9, S11, S12 | H (núcleo) | sem valor (`CartaoS7.tsx:49`, `sustentacao.tsx:333`) | front: `CartaoS7.tsx`, `sustentacao.tsx` |
| S10 | estatística H; **histograma FALTA** (`s10.ts:47`; `schemas.ts:1435` `histograma ... nullable()`) | sem valor (`sustentacao.tsx:266`) | back: `histograma.ts`, `s10.ts`, `schemas.ts`; front: `sustentacao.tsx` |
| EI_FL1, EI_FL2, EI_FL3, EI_SUST | estatística do segmento H; **série mensal FALTA** (`businessmap/ei.ts:102`, `acelerato/ei.ts:106`: `pontoEspera` devolve null; o helper `pontoEsperaAmostraPequena` existe em `core/espera.ts:61`, só testado, sem chamador, e o schema do ponto não tem o irmão: `schemas.ts:874-882`) | sem valor (`CartaoEI.tsx:228,302,328`) | back: `ei.ts` (BM e AC), `schemas.ts`; front: `CartaoEI.tsx` |
| PV1 (pesquisa) | fora da 11a: `MINIMOS_PESQUISA` e anonimato intactos (ADR 0039, §Segurança) | n/a | nada |
| TENDENCIA_FLUXO, TENDENCIA_SUST | H (repassa `estatistica` e `taxa` com `valor`; `tendencia.ts:52` só reembala) | série sem valor (`SerieLinhas.tsx:124` "— amostra insuficiente"; `TendenciaSustentacao.tsx`) | front: `SerieLinhas.tsx`, `TendenciaSustentacao.tsx` |
| VISAO_GERAL | **L6** (O1, E2, P1) com o veredito; **alertas agregados T2, T4, S1, S2, O2 só contam classe com 20+** (`visaoGeral.ts:152-155,270-278`): FALTA, e é decisão de regra (contar ou não a classe pequena no "x de y fora da meta") | sem valor (`VisaoGeralPage.tsx:79`, `textos.ts:75` "Amostra pequena: N itens") | dono decide a regra do agregado; depois back `visaoGeral.ts` e front |
| Apontamento (utilização, participação, matriz, flags) | **L4b: sem código** (branch = base); hoje `pctComPiso` devolve só `n` (`apontamento/comum.ts:44`; schema `apontamento.ts:78-96` sem `pct`) | sem valor (`CartaoDistribuicao.tsx:182`, `CartoesCapacidade.tsx:16`, `CartoesQualidade.tsx`) | back: L4b (`comum.ts`, `apontamento.ts`, `qualidade.ts`); front: os três cartões, depois do K548-6a |
| Resumo, Exportação | n/a (consomem) | sem valor: `operacional/resumo/modelo.ts:59,153,174,253,319,445` ainda dizem "o mínimo é 20"; `exportar/modelo.ts:244,277` escreve "mínimo de 20 itens" e troca `insuficiente` por texto | front: `resumo/modelo.ts`, `exportar/modelo.ts` |

## Os 3 componentes que o review do L7 deixou para os lotes seguintes (K-639)

1. `web/src/components/ui/SeletorLocal.tsx:85`: aba com `(amostra insuficiente)`; deveria dizer "amostra pequena" e o `n`.
2. `web/src/components/charts/SerieLinhas.tsx:124`: ponto de série nulo vira "— amostra insuficiente" na tabela alternativa; some o valor que o servidor mandar.
3. `web/src/features/complementares/sustentacao.tsx:333`: S11, "Amostra insuficiente (N avaliações)" sem a taxa (que o núcleo já devolve em `pct`).

Há ainda `MINIMO_AMOSTRA` em uso nos lotes seguintes (`fluxo.tsx:193`, `previsao.tsx:160-169`, `resumo/modelo.ts`) e cerca de 25 textos com "de 20 itens mínimos" / "menos de 20" no front (grep da seção acima).

## Critério → teste → resultado (11a: "em todas as métricas")

| Critério | Prova | Fronteira protegida | Resultado |
|---|---|---|---|
| Núcleo devolve valor de 1 a 19 | sonda `percentis` n = 5; testes L4a e L6 | n = 1 a 19 | ok |
| Histograma devolve valor de 1 a 19 | sonda `histograma` n = 5 → `null` | n = 5 | **falha** (A1) |
| Série mensal da EI devolve valor de 1 a 19 | sonda `pontoEspera` n = 5 → nulls | n = 5 | **falha** (A2) |
| Front mostra o valor com o selo, em cada cartão | leitura de `.valor` nos cartões: só `CartaoO3.tsx:42` lê sem exigir `ok` | n = 1 a 19 | **falha** (A10) |
| Nenhum número abaixo de 20 sem aviso e `n` | L7 `AmostraInsuficiente` (n sempre) e `SeloAmostraPequena` | n = 1 | ok nos pontos em que o valor aparece |

## Achados

- A1 (bloqueante) packages/metricas/src/core/histograma.ts:101 · `histograma()` devolve `null` com n < 20: T7 (`t7.ts:36,91`), O22 (`o22.ts:87,103`) e S10 (`s10.ts:47`) sem valor; a P-K592-2 (c) manda o histograma entrar. Sem lote. `node-backend`: irmão aditivo no núcleo e nos três.
- A2 (bloqueante) packages/metricas/src/core/espera.ts:51 · série mensal das 4 EI sai null abaixo de 20 (`businessmap/ei.ts:102`, `acelerato/ei.ts:106`); `pontoEsperaAmostraPequena` (`:61`) não tem chamador e o schema (`schemas.ts:874-882`) não tem o irmão. `node-backend`: ligar e abrir o campo.
- A3 (bloqueante) packages/metricas/src/businessmap/o3.ts:150 · `serieP85` (pontos) e `variacaoP85` do O3 ficam null/`indisponivel` com n < 20 (`p85NaJanela`, `o3.ts:45`); o P85 do tipo aparece, mas a série e a variação não. Plano: `node-backend`, irmão por ponto e na variação.
- A4 (bloqueante) packages/metricas/src/businessmap/o2.ts:62 · O2 (`situacao` por item, `statusMeta` `:94`) e T7 (`idades[].situacao`, `t7.ts:72`) tratam referência `insuficiente` como `sem-referencia` mesmo com `valor`. L6 não cobre. `node-backend`: molde do `statusMetaAmostraPequena`.
- A5 (bloqueante) packages/metricas/src/acelerato/s1.ts:64 · S1 `razaoMediana` e `razaoP85` ficam null com n < 20 (`s1.ts:64,73`) mesmo com `est.valor`. Plano: `node-backend`, calcular a razão do `valor` (irmão `razao...AmostraPequena`).
- A6 (bloqueante) packages/metricas/src/businessmap/o27.ts:36 · O27 `causas` (distribuição por causa raiz) é null com bugs-com-causa < 20 (`t.status === 'ok'`). Plano: `node-backend`, irmão `causasAmostraPequena` com `n`.
- A7 (bloqueante) packages/metricas/src/businessmap/t5.ts:71 · T5 `variacaoSemestre` só considera sistema com estatística `ok` (20+); com todos os sistemas pequenos o bloco sai vazio. Plano: `node-backend`, `comPct` aceitar `insuficiente` com `valor`, com o irmão.
- A8 (bloqueante) packages/metricas/src/businessmap/apontamento/comum.ts:44 · L4b não tem código (branch = base `2d6a06255`): utilização, participação, matriz e flags do Apontamento seguem só com `n` (`pctComPiso`; `apontamento.ts:78-96`). Plano: `node-backend`, L4b, depois do K548-6a.
- A9 (bloqueante) packages/metricas/src/visaoGeral.ts:152 · alertas agregados (T2, T4, S1, S2, O2) só contam classe com 20+ (`:152-155,270-278`, head do L6). Decisão de regra: o dono diz se a classe pequena entra no "x de y". `tech-lead` leva ao dono (R-DECISAO).
- A10 (bloqueante) web/src/features/operacional/components/CartaoO3.tsx:42 · só o O3 lê o `valor` de `insuficiente`; os demais cartões exigem `ok` ou mostram só o aviso (tabela acima). `react-frontend`: lotes por grupo com teste de componente; antes, publicar os pacotes e subir o pin.
- A11 (recomendado) web/src/features/operacional/components/CartaoO3.tsx:80 · a tabela por tipo do O3 chama `CelulaInsuficiente` sem passar o `valor`, embora a célula já saiba mostrá-lo (L7); o selo e o número aparecem no cartão, mas a tabela diz "— amostra pequena".
- A12 (recomendado) packages/metricas/src/businessmap/t15.ts:29 · de 1 a 19 sprints o `valor` do T15 sai sem arredondar (só o ramo `ok` arredonda); o número chega com muitas casas. O8 `acimaP85AnteriorPct` (`o8.ts:60`) também fica null quando a janela anterior tem < 20.

## Ordem sugerida (arquivos e agentes)

1. `node-backend`, um lote só para A1 + A2 + A3 (núcleo `histograma`/`espera`, T7, O22, S10, EI, O3 série; `schemas.ts`, fotografias, `openapi.json`); outro para A4 + A5 + A6 + A7 (O2, T7 situação, S1 razão, O27 causas, T5 ranking). Ambos aditivos em objeto aberto, sem aceite.
2. L4b (A8), L6 e L4a já estão no caminho; A9 pergunta ao dono antes.
3. Publicar `@metricas-dspd/contratos` e `metricas` e subir o pin do front; só então os lotes de front (A10), K-639 inclusive.
4. QA: oráculo por métrica (n = 1, 19, 20) para todos os itens acima e, no front, o teste de componente do ADR 0039 (nenhum número < 20 sem "amostra pequena" e `n`) por grupo de cartões.
