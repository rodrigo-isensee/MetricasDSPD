# Revisão de UX do L0 da K-605: base dos gráficos para leigos (pedido 113, E18.14)

Autor: ux-designer. Revisado: `feature/113-graficos-base`, base `093288400075f114c2a9cc3196510ce3314a84b3`. Só leitura, sem execução.
Contra: `docs/ux/113-revisao-graficos.md` (worktree k605-graficos, critérios 5, 6, 8, 9, 10; achados B1 a B3), decisões 26a e Q1 a Q6.

## 0. O que isso não prova

- Tudo é `lido` (código e `tokens.css`). Nada foi renderizado nem medido. O shell não estava disponível nesta sessão: não rodei `forge-check` nem testes. Contraste, leitor de tela e alvo de toque ficam para o QA (`@axe`).
- Contraste calculado à mão a partir dos tokens (WCAG, fundo `--superficie` claro `#ffffff`), `lido`: `--regua-p50` `#00695c` ≈ 6,6:1; `--regua-p85` `#9a4a00` ≈ 6,3:1; `--regua-p95` `#a3123f` ≈ 7,7:1; `--atencao` `#8a5a00` sobre `--atencao-fundo` `#fff4dc` ≈ 5,4:1. Passam 4,5:1 e 3:1. O tema escuro não foi calculado: o QA mede.

## 1. Veredito

**Aprovado com ressalvas.** A base cumpre o que o L0 prometeu (dica com total e unidade nas barras empilhadas, régua com nomes e cores, ponto vazado em linhas, selo, "h" em palavras). Nenhum achado crítico. Há 3 achados altos/médios que devem entrar antes de os lotes L1 a L11 consumirem a base, para não replicar o defeito 11 vezes. O que o L0 construiu mas ninguém usa ainda está em 3.

## 2. Conferência contra a revisão e as decisões

| Item                                 | Pedido                                                                                                                   | Resultado                                                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Decisão 26a: nomes                   | "Tempo típico (P50)", "Prazo seguro (P85)", "Limite do normal (P95)", frase de cada 100 com o número, cor fixa por nível | Cumpre. `regua.ts` tem os três nomes, a ordem 50/85/95 e as variáveis `--regua-*`. A frase é "N de cada 100 itens terminaram em até X". Ver A2 (substantivo fixo). |
| Q1 a Q6                              | O5 só mediana; S5/S6 sempre; O4/O7 5 + Outros; T1 soma das medianas; N1                                                  | Nada disso é do L0 (são L2, L4, L7, L9). Sem conflito no código lido.                                                                                              |
| Critério 5 (dica)                    | Total em negrito primeiro, depois uma linha por série com cor, nome e valor com unidade                                  | Cumpre nas barras empilhadas em contagem (`textoTotalDica`, `tooltip-total`, `tooltip-amostra`). Cobertura parcial: ver M1.                                        |
| Critério 6 (unidade em palavras)     | "h" para "horas"                                                                                                         | Cumpre (`unidades.ts`, usado em dica, régua e eixo Y via `tema.ts`).                                                                                               |
| Critério 8 (régua)                   | Mesmos nome, ordem e cor em todo o sistema                                                                               | Componente pronto; ninguém o usa ainda (seção 3).                                                                                                                  |
| Critério 9 (em andamento nas linhas) | Último ponto vazado e item único de legenda                                                                              | Cumpre em `SerieLinhas`. Ver A1 (texto "mês") e M2.                                                                                                                |
| Critério 10 (selo)                   | "Amostra pequena: 7 itens. Use com cuidado." junto do título, sem "mínimo de 20"                                         | Texto e singular/plural corretos ("1 item"). Selo sem consumidor. Ver B1 (cor).                                                                                    |

## 3. O que está construído mas ainda não aparece ao usuário

`ReguaPercentis` e `SeloAmostraPequena` só estão exportados (`ui/index.ts`); nenhum cartão os renderiza. `LegendaPercentis` continua a mostrar "P50 / P85 / P95", "mínimo de {MINIMO_AMOSTRA} itens" e "O que é percentil?". Ou seja, hoje o leigo ainda vê a legenda antiga em O2, O3, O10 etc. O dono só valida o L0 na homolog pelo que as barras e linhas mudaram. Recomendo dizer isso ao dono ao pedir validação, para ele não esperar a régua na tela antes do L8/L1.

## 4. Achados

### Alto

**A1. Legenda do ponto vazado diz "mês" em gráfico semanal (alto, lido).** `LegendaEmAndamento.tsx` fixa "Ponto vazado: mês em andamento (ainda pode mudar)". `SerieLinhas` aceita pontos `AAAA-MM-DD` (semana ou dia, como o O3 semanal e o T4). Em gráfico semanal o leigo lê "mês" onde o ponto é a semana corrente e conclui que o gráfico mostra mês.
Correção: receber a unidade do período (`mês`, `semana`, `dia`) e escrever "semana em andamento (ainda pode mudar)"; o critério 9 da revisão já pedia "item de legenda único", então o texto varia só na palavra do período, o ponto é o mesmo. Deriva do formato de `x` (comprimento 7 = mês) ou de uma prop `periodo`; escolha do dev.

**A2. "itens" fixo na frase de cada 100 (alto, lido).** `fraseDeCada100` escreve sempre "N de cada 100 itens terminaram em até X". Em S1 e S10 (sustentação) o substantivo é "chamados" (a revisão cita "50 de cada 100 chamados restauram em até X" como boa frase); em O2 o valor é idade de item em andamento, não "terminaram". Mistura de substantivo é regressão de leitura que a decisão 26a quer evitar e fere a regra de que Acelerato e BusinessMap falam línguas diferentes na tela.
Correção: parâmetro `substantivo` ("itens" | "chamados" | "cards") com padrão "itens", e verbo opcional ("terminaram em até" | "ficaram em até"); `ReguaPercentis` repassa as duas props. Teste de regressão: S1 mostra "chamados".

### Médio

**M1. Dica sem unidade fora das empilhadas em contagem (médio, lido).** `TooltipTema` só junta a unidade quando recebe `cores` (`unidade && cores?.[…]`), e `Barras` só passa `total/unidade/cores` quando `comTotal` (empilhado, `somaTotal`, unidade diferente de `%`). Continuam como "Nome: valor", sem unidade, sem total e sem "em andamento": barras agrupadas e simples, barras em `%`, `SerieLinhas` e `AreaEmpilhada` (ambas chamam `TooltipTema` só com `formatar` e `rotuloX`). É o B1 da revisão ("Incidente: 12" sem saber se é item, dia ou chamado) ainda aberto em boa parte dos cartões, e o critério 5 manda a primeira linha ser o número principal quando não há soma.
Correção: (a) separar `unidade` de `cores` no tooltip (a unidade vale sempre que informada); (b) passar `unidade` em `SerieLinhas` e `AreaEmpilhada`; (c) em linhas, dizer na dica "(em andamento, ainda pode mudar)" para o ponto vazado, igual ao que a barra já diz. Pode virar um "L0.1" pequeno antes do L1, ou entrar em cada lote com teste; recomendo L0.1 para ter um só lugar.

**M2. Ponto vazado não é anunciado em texto na tabela e na dica das linhas (médio, lido).** A tabela de `SerieLinhas` já marca "(em andamento)" na linha (bom). Mas o ponto vazado é identificado só por forma (fundo da superfície com contorno), com `aria-hidden` na amostra da legenda e sem nome acessível no ponto. Quem não vê o gráfico tem a tabela; quem passa o mouse não tem a dica (ver M1c). Aceitável pelo que a tabela cobre; fica como melhoria dentro de M1c.

**M3. Selo e marcador de mudança de critério na mesma cor (médio, lido).** `SeloAmostraPequena` usa `border-atencao bg-atencao-fundo text-atencao`; a marca de mudança de critério em `SerieLinhas` usa `var(--atencao)` na linha vertical, rótulo e na lista. Mesma cor, dois sentidos ("amostra pequena" e "o critério mudou"), contra o princípio do critério 4 da revisão (cor reservada para um sentido). O texto de cada um é claro, então não é crítico, e cada um tem ícone ou ⚑.
Correção: manter o selo em amarelo-atenção e tirar a mudança de critério dessa cor (por exemplo neutro com ⚑ e traço tracejado) quando o L5 mexer nas cores de estado; registrar agora para não sumir. Não bloqueia o L0.

**M4. Critério 10 da revisão tem uma contradição minha, e o código seguiu a metade certa (médio, documento).** A revisão geral dizia que ponto de linha com poucos itens também fica vazado, "diferente do em andamento". Dois pontos vazados com sentidos distintos não se distinguem. O L0 implementou só o vazado do "em andamento" (correto). Decisão de design, sem mudar regra de dado: **vazado fica exclusivo do período em andamento**; amostra pequena em linha é avisada pelo selo no título e pela dica ("baseado em N itens, amostra pequena"), não por outra forma de ponto. Corrijo o critério 10 da revisão no próximo toque desse documento. Quem implementar o L8 e o K-592 não deve criar um segundo ponto vazado.

### Baixo

**B1. Selo amarelo com ícone e texto (baixo, lido).** `text-xs` com `px-2 py-0.5` ≈ 20 px de altura. Não é controle interativo, então os 24 px de alvo não se aplicam. `text-xs` (12 px) é o menor texto da base e está no aviso mais importante da decisão 11a; recomendo `text-sm` quando o selo entrar no cartão. Ícone `alerta` conferir `aria-hidden` no componente `Icone` (não li).

**B2. Frase "terminaram em até" com decimal (baixo, lido).** `ReguaPercentis` formata com uma casa quando o valor é fracionado ("8,5 dias úteis"); o padrão do pedido é número inteiro de dias úteis em frase de leitura. O formatador é injetável, então cada cartão escolhe; no L1/L8 passar inteiro.

**B3. Nome acessível da régua (baixo, lido).** `aria-label="Régua de percentis"` na lista usa a palavra técnica que a decisão 26a tira da tela. Para leitor de tela, trocar por "Tempo típico, prazo seguro e limite do normal". Sem prejuízo visual.

**B4. Texto do rótulo da dica em amostra pequena (baixo, lido).** O critério 5 pedia a última linha "baseado em N itens, amostra pequena" na dica. Não existe no `TooltipTema` (a `nota` existe e serve). Aceito: depende de o back mandar `n`; entra no K-592/L8, não no L0.

## 5. Nomes, frases e traços (conferência pedida)

- Nomes em palavras: "Tempo típico", "Prazo seguro", "Limite do normal" com a sigla entre parênteses (`rotuloDoNivel`). Correto e igual a `termos.ts`.
- Traços: P50 contínuo, P85 tracejado, P95 pontilhado (`REGUA`) além da cor. A cor não é o único canal. Boa decisão; manter os mesmos traços em `SerieLinhas.dash` (valores `7 4` e `2 4`) e na régua (`6 3` e `1.5 3`): diferentes em px mas visualmente equivalentes; baixo risco, conferir na homolog.
- Cores: três famílias distintas (verde-azulado, laranja-queimado, carmim). Os dois últimos podem ficar parecidos para quem tem deuteranopia; o traço compensa. Medir na homolog (`lido`).
- Legenda do mês em andamento: ponto vazado em `--texto-2` neutro, não na cor da série: correto para ser um item único; ver A1 pelo texto.
- Selo: "Amostra pequena: 7 itens. Use com cuidado." igual ao texto aprovado, sem "mínimo de 20".

## 6. O que fica para os lotes L1 a L11

| Pendência                                                                                                                              | Lote                                                              |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Trocar `LegendaPercentis` (e "mínimo de 20 itens") por `ReguaPercentis`; linhas de referência coloridas em O2, O3, T7, E1, E6, S1, S10 | L8 (e L9, L10); a remoção do texto "mínimo de 20" vai com a K-592 |
| Textos "menos de 20 itens" em `Barras.tsx` (linhas 501 e 512), `AjudaPage`, `notas.ts`, `fluxo.tsx`, `operacionais.tsx`, `taticas.tsx` | K-592 (decisão 11a); não é L0                                     |
| Selo de amostra pequena nos cartões e a dica "baseado em N itens"                                                                      | K-592 + L1 em diante, conforme o `n` chegar do back               |
| Dica com unidade fora das empilhadas e dica de linhas (M1)                                                                             | L0.1 (recomendado)                                                |
| Ponto vazado em barras? (já existe listra), mapa de calor e área empilhada sem marca                                                   | L10/L11                                                           |
| Cores de estado x tipo, fim das texturas, cor do marcador de critério (M3)                                                             | L5                                                                |
| Eixo duplo                                                                                                                             | L6                                                                |
| Régua no O9 (3 linhas P85), O5, S3/S5/S6, horas por tipo                                                                               | L1, L4, L2, L3                                                    |

## 7. O que não deve mudar (viram teste de regressão)

- Dica empilhada: primeira linha em negrito "Rótulo: total unidade" e uma linha por série com amostra de cor.
- Ponto vazado só no período em andamento; ponto cheio nos demais; sem ponto interpolado em lacuna.
- Régua sempre na ordem 50, 85, 95, só os níveis presentes, com frase de cada 100.
- Selo no singular com "1 item".

## 9. Revalidação da volta (E18.18, 2026-11-24)

Tudo `lido` (código na worktree `front-113-l0`); nada renderizado nem medido, nenhum teste rodado por mim.

| Achado                                | Resultado                                     | Evidência (lido)                                                                                                                                                                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1 legenda do andamento com o período | **Resolvido.**                                | `LegendaEmAndamento` recebe `periodo` (`mês`, `semana`, `dia`, `período`) e escreve "Ponto vazado: semana em andamento (ainda pode mudar)". `SerieLinhas` sem a prop diz "mês" se `x` tem 7 caracteres (AAAA-MM) e "período" nos demais, que é honesto quando não sabe. `CartaoT4` passa `periodo="semana"`.            |
| A2 frase de cada 100 e régua          | **Resolvido.**                                | `fraseDeCada100` usa substantivo e verbo parametrizados (padrão "itens" e "terminaram"): "85 de cada 100 itens terminaram em até 9 dias úteis". `ReguaPercentis` repassa `texto`. Leitura limpa, com número, verbo e unidade em palavras.                                                                               |
| B3 nome acessível da régua            | **Resolvido.**                                | `aria-label="Tempo típico, prazo seguro e limite do normal"`, sem a palavra "percentil".                                                                                                                                                                                                                                |
| Rótulos P50 e P95 pela fonte única    | **De acordo com a 26a no que é fonte única.** | `termos.ts`: `p50` = "Tempo típico (P50)", `p85` = "Prazo seguro (P85)", `p95` = "Limite do normal (P95)", iguais a `rotuloDoNivel` em `termos-base.ts`. As definições também usam o nome ("Tempo típico: 50 de cada 100 itens..."). A Ajuda lista os termos na ordem do array, então a troca não perde o P50 de lugar. |

### Ressalvas novas (não bloqueiam o L0)

- **M5 (médio). "Em toda tela" ainda não vale para os textos que não vêm de `termos.ts`.** Seguem com a sigla pura: cabeçalhos "P50"/"P95" em `previsao.tsx`, `sustentacao.tsx`, `taticas.tsx`, `operacionais.tsx`; linhas de referência `rotulo: 'P50'` e `'P95'` em `CartaoO2` e `'P50 (mediana)'` em `CartaoE1`; textos corridos "P50 ... · P85 ..." em `operacionais.tsx`, `sustentacao.tsx`, `taticas.tsx`, `estrategicas.tsx`, `fluxo.tsx`; legendas como "(P50, P85 e P95)". Já estavam mapeados para L1 a L11 e K-592 (seção 6); a troca em `termos.ts` apenas torna a inconsistência visível: onde o título vem do termo (dica ligada ao cabeçalho) o leigo vê o nome, e na coluna ao lado vê "P50". Orientação: cada lote usar `rotuloDoNivel` e não digitar a sigla; QA do lote deve procurar "P50"/"P95" sem o nome.
- **B2 (baixo) segue aberto.** `ReguaPercentis` formata com uma casa por padrão ("8,5 dias úteis"); passar `formatar` inteiro nos cartões.
- **B5 (baixo).** O padrão "terminaram" é errado para idade de item em andamento (O2) e para espera (S1); o cartão tem de passar `texto` com o verbo certo ("ficaram", "esperaram"). Risco de esquecimento no lote; incluir no teste do L1/L8.
- Mantidas as pendências M1, M2, M3, M4, B1, B4 da seção 4, não tocadas pela volta.

Veredito da revalidação: **aprovado.** A1, A2 e B3 estão resolvidos; M5 é pendência dos lotes seguintes.

## 8. Provas

- PQ-1: `web/package.json` existe na worktree (confirmado por listagem, não por `test -e`).
- PQ-2: `forge-check docs` não rodei (sem shell nesta sessão); fica para o assistente antes do commit.
