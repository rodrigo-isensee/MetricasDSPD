---
contrato: 0
tipo: adr
pedido: 111-taticas-estrategicas-e-telas
etapa: E4.33
agente: software-architect
estado: aceita
---

# 0003 (emenda F8, pedido 111) - Orçamento do pacote de gráficos medido em duas partes

Estado: aceita (decisão do dono Q-19 = A, 2026-11-21 19:45, pedido 111). Data: 2026-11-20. Medição já aplicada em `web/scripts/size.mjs` (pronto) e no gate `e2e/scripts/tamanho-bundle.mjs`: F8a 127,33 KB e F8b 8,44 KB.
Propósito: decidir a saída técnica para o F8 (pacote de gráficos) de 135,77 KB contra o teto de 135 KB. Público: dono, tech-lead, react-frontend, qa-engineer. Revisão: na próxima leitura em que uma das duas partes passar de 90% do seu teto (F8a 117 KB; F8b 11,25 KB desde a alteração de 2026-11-25), ou em 2027-05-20, o que vier primeiro.
Alterada em 2026-11-25 (pedido 113, E18.310): teto do F8b de 10 KB para 12,5 KB pela decisão do dono 60a (2026-11-25 21:18); ver "Alteração datada de 2026-11-25".

- Emenda do ADR 0003 (`protheus/metricas-dspd`, `docs/architecture/adr/0003-orcamento-de-performance.md`, linha F8). Escrita aqui, no repositório do front, porque o front não tem cópia do ADR 0003; aceita pelo dono, o texto da seção "Decisão" entra no ADR 0003 do back-end como alteração datada, e a linha 5 do ADR 0012 (orçamento do chunk de gráficos) passa a apontar para ela.
- Origem: E4.32 e E4.33 do pedido 111 (histórico de 2026-11-20 23:37 e 23:47).
- **Afrouxa: sim, ADR 0003 F8 (teto de 135 KB fixado pela decisão do dono P-110-32 = B, 2026-11-18 19:38).** O teto efetivo da soma passa de 135 KB para 140 KB. Vai ao dono (R-DECISAO); até a resposta, o F8 de 135 KB vale como está e a branch `fix/111-graficos-muitas-categorias` não é mesclada.
- **Afrouxa (alteração de 2026-11-25): sim, ADR 0003 F8b (teto de 10 KB fixado pela decisão do dono Q-19 = A, 2026-11-21 19:45) passa para 12,5 KB.** Motivo: O20 (etapas do CFD, `feature/113-cfd-etapas`) mede 10,86 KB e o enxugamento sem tirar comportamento aprovado não teve ganho (E18.309: -0,01 KB). Decidido pelo dono (60a, 2026-11-25 21:18, pedido 113, R-DECISAO).

## Contexto

- O F8 é definido como "Recharts + `components/charts`, gzip" e medido por `web/scripts/size.mjs` (pronto) e `e2e/scripts/tamanho-bundle.mjs` (gate), os dois somando `graficos-*` e `charts-*` contra 135 KB (K-426, P-110-32 = B).
- A soma junta duas coisas de natureza diferente: o chunk `graficos-*` (recharts, victory-vendor e d3; cerca de 127 KB gzip), que só muda com versão de dependência e que o time não controla linha a linha; e o chunk `charts-*` (código próprio de `web/src/components/charts`; cerca de 8,4 KB), que cresce com cada pedido de tela.
- O lote dos gráficos com muitas categorias (decisões do dono G-1 e G-3, 2026-11-20 16:11: 10 maiores + Outros, frase da conta, "Ver como tabela" completa, num componente só para todos os gráficos de barras) levou a soma a 135,77 KB (fila1058, head 9b16779a). Estouro de 0,77 KB, 0,6% do teto.
- O react-frontend mediu (E4.32): refatorar o código próprio sem mudar o comportamento aprovado ganha 0,04 KB. Não há folga a tirar do lado que o time controla sem tirar comportamento.
- Com um teto único, 94% do número é a biblioteca. Qualquer crescimento do código próprio estoura o teto sem dizer de onde veio, e uma atualização do recharts pode consumir a folga do código próprio sem ninguém perceber. Foi o que aconteceu aqui: o defeito pedido pelo dono não cabe nos 0,8 KB que a biblioteca deixou.

## Decisão

Saída escolhida: **opção 1, revisão do F8, medindo a biblioteca e o código próprio em separado, cada parte com o seu teto.** Nenhum comportamento aprovado sai.

| #   | Item                               | O que soma                                                                                   | Orçamento                                       | Bloqueia                    |
| --- | ---------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------- |
| F8a | Biblioteca de gráficos (gzip)      | chunks `graficos-*` (recharts, victory-vendor, d3-*: o grupo `graficos` do `vite.config.ts`) | < 130 KB                                        | sim                         |
| F8b | Código próprio dos gráficos (gzip) | chunks `charts-*` (`web/src/components/charts`)                                              | < 12,5 KB (era < 10 KB até 2026-11-25)          | sim                         |
| F8  | Total do pacote de gráficos        | F8a + F8b                                                                                    | informativo (no máximo 142,5 KB por construção) | não (impresso no relatório) |

Regras:

- Os dois continuam carregados só pelas rotas com gráfico (a condição do F8 original não muda; F6 continua pegando chunk de gráficos no inicial).
- Cada parte precisa ter pelo menos um chunk lido; parte sem chunk falha (a mesma guarda que o gate já tem para `graficos-*`). Sem isso, mover o código próprio para outro chunk zeraria o F8b.
- O código de gráfico continua em `components/charts`. Mover lógica de gráfico (ex.: `agruparMaiores`, `planejarBarras`) para `features/` ou para outro chunk só para caber no F8b é burla da medida, não remédio.
- F8a estourado: primeiro rever a versão e as importações (ADR 0012), depois propor novo valor ao dono com o número medido. Não se compensa F8a com folga de F8b nem o contrário.
- F8b estourado: primeiro refatorar o código próprio; se o ganho não cobrir sem tirar comportamento aprovado, novo valor vai ao dono com o número medido (igual a esta emenda). Até 2027-05-25 (6 meses da alteração de 2026-11-25), um novo estouro do F8b não vira pedido de número novo: obriga a revisão do desenho (ver "Alteração datada de 2026-11-25").
- Os valores 130 e 10 partem da leitura de 9b16779a (127,4 e 8,4 KB, aproximados pela soma 135,77). O react-frontend imprime as duas partes com duas casas na primeira execução e o número vai à tabela "Leituras"; se F8a medir 130 ou mais nessa leitura, o valor proposto está errado e volta ao arquiteto antes de mesclar.

### O que o react-frontend muda em `web/scripts/size.mjs`

1. Linha 12: em `limites`, troca `graficos: 135` por `graficosBib: 130, graficosProprio: 10`.
2. Linha 20: a classificação passa a separar as duas partes:
   ```js
   else if (/^graficos-/.test(f)) tipo = 'graficos-bib'
   else if (/^charts-/.test(f)) tipo = 'graficos-proprio'
   ```
3. Linhas 47 a 51: troca o bloco do F8 por três linhas impressas e duas verificações:
   ```js
   const gb = soma('graficos-bib')
   const gp = soma('graficos-proprio')
   const temBib = linhas.some((l) => l.tipo === 'graficos-bib')
   const temProprio = linhas.some((l) => l.tipo === 'graficos-proprio')
   console.log(
     `F8a biblioteca de gráficos (graficos-*): ${gb.toFixed(2)} KB (< ${limites.graficosBib}) ${temBib && gb < limites.graficosBib ? 'ok' : 'FALHOU'}`,
   )
   console.log(
     `F8b código próprio dos gráficos (charts-*): ${gp.toFixed(2)} KB (< ${limites.graficosProprio}) ${temProprio && gp < limites.graficosProprio ? 'ok' : 'FALHOU'}`,
   )
   console.log(`F8 total (informativo): ${(gb + gp).toFixed(2)} KB`)
   if (!temBib || gb >= limites.graficosBib) falhou = true
   if (!temProprio || gp >= limites.graficosProprio) falhou = true
   ```
   (Parte sem chunk imprime `FALHOU` e falha, com a mesma frase do gate: "nenhum chunk ... no build: a medida não leu nada".)
4. Comentário da linha 1: "ADR 0003, F6 a F9; F8 em F8a e F8b pela emenda do pedido 111".

E, para o gate medir igual ao pronto (a exigência do K-426), a mesma divisão em `e2e/scripts/tamanho-bundle.mjs`: `LIMITE` com `F8a: 130, F8b: 10` no lugar de `F8: 135` (linha 28), classificação `graficos-*` e `charts-*` em classes separadas (linha 76), dois itens bloqueantes com a guarda de chunk vazio de cada um (linhas 113 a 122) e o comentário das linhas 9 e 10 atualizado. Fora isso, nada muda: nem `vite.config.ts`, nem componente, nem teste.

### Alteração datada de 2026-11-25 (pedido 113, decisão do dono 60a)

- **O que muda:** o teto do F8b passa de < 10 KB para < 12,5 KB. F8a (< 130 KB), a definição das partes, a guarda de chunk vazio e as regras acima não mudam. O total informativo passa a ter no máximo 142,5 KB por construção.
- **Afrouxa: sim, ADR 0003 F8b, 10 para 12,5 KB.** Decisão do dono 60a (2026-11-25 21:18, registrada no pedido 113, `docs/pedidos/113-como-ler-para-leigos.md`), resposta à pergunta 60 (2026-11-25 20:51, tipo afrouxa-regra).
- **Motivo, com as medidas:** a develop com o O1F já lia 9,96 KB no F8b (99,6% do teto, acima dos 90% que pedem revisão; achado A3 do parecer E18.308). O O20 (etapas do CFD, `feature/113-cfd-etapas`) levou o F8b a 10,87 KB no lote A (2026-11-25 20:42). O enxugamento do código real sem tirar comportamento aprovado rendeu 0,01 KB (E18.309: só `AreaEmpilhada.tsx`, 10,86 KB). A tentativa anterior, mover bytes de suporte para um grupo `apoio-graficos` no `vite.config.ts` (9,90 KB), foi julgada contorno pela regra "o código de gráfico continua em `components/charts`" (parecer E18.308, A1 e A2) e desfeita; essa leitura não conta.
- **Folga:** 10,86 KB contra 12,5 KB é 86,9% do teto novo (13% de folga, cerca de 1,6 KB). A revisão por 90% passa a disparar em 11,25 KB. Custo: a rota com gráfico baixa cerca de 0,9 KB gzip a mais que com o teto antigo; F6 (inicial de `/`) não muda.
- **Onde se aplica:** o número entra nos dois portões, `web/scripts/size.mjs` (pronto) e `e2e/scripts/tamanho-bundle.mjs` (gate), e nos testes deles, pela etapa E18.311 (react-frontend). Os dois precisam imprimir o mesmo teto; até lá o F8b de 10 KB continua valendo nos scripts.
- **Cláusula reforçada (vale até 2027-05-25):** se o F8b estourar de novo nos 6 meses seguintes a esta alteração, não se propõe outro número ao dono. O estouro obriga rever o desenho antes de qualquer novo teto; a revisão é do arquiteto, com ADR nova, e o valor que sair dela vai ao dono (R-DECISAO). As duas peças entram juntas:
  1. gráficos menos usados carregados sob demanda (`import()` na rota que os usa), sem tirar comportamento aprovado;
  2. medida por rota: o orçamento passa a somar o que cada rota com gráfico baixa (biblioteca, código próprio e chunks sob demanda daquela rota), para que mover código para um chunk sob demanda não zere a medida, que é o mesmo contorno do `apoio-graficos`.

## Alternativas

- **Teto único de 140 KB.** Uma linha só, mesmo afrouxamento. Recusada como principal: mantém o problema que gerou este estouro (a biblioteca esconde o crescimento do código próprio e vice-versa). Fica como resposta B ao dono, se ele preferir um número só.
- **(2) Tabela sob demanda.** Tira a "Ver como tabela" do chunk e a carrega por `import()`. Muda o comportamento aprovado (G-1: lista completa em "Ver como tabela") e quebra os testes que a leem de imediato. Recusada pelo brief e pela regra de não cortar comportamento aprovado.
- **(3) Alias do Vite trocando `d3-time-format` por stub.** O d3 vem embutido no `victory-vendor` (`victory-vendor/es/d3-time-format.js`), e o recharts resolve a escala pelo nome dentro do d3-scale; qualquer `scale="time"` ou `"utc"` futuro quebra em tempo de execução, sem teste de unidade que pegue (o jsdom não desenha os eixos como o navegador). Hoje `web/src` não usa escala de tempo (busca por `scale=`, `scaleTime`, `timeFormat`: zero ocorrências), mas o stub dependeria de um detalhe interno de duas bibliotecas de terceiros e teria de ser refeito a cada atualização. O ganho não foi medido. Recusada: troca 0,77 KB por uma fragilidade permanente fora do controle do time.
- **(4) Cortar texto aprovado.** Recusada: é comportamento aprovado pelo dono (frase da conta, G-1).
- **Mover a lógica pura dos gráficos para fora de `components/charts`.** Baixaria o F8 sem mudar o tamanho total que a rota baixa. Recusada: burla a definição do F8.
- **Exceção com prazo pela regra "O que bloqueia a entrega" do ADR 0003** (arquiteto e tech-lead). Recusada aqui: o teto de 135 KB é decisão do dono de dois dias atrás; uma exceção aprovada só pelo time contornaria essa decisão (R-CONFORMIDADE). Pode ser a resposta C ao dono, se ele quiser liberar já e decidir o desenho depois.

## Consequências

- Melhora: estouro passa a dizer de onde veio; atualização do recharts e crescimento de tela deixam de disputar a mesma folga; o código próprio ganha um teto apertado (19% de folga) que obriga a olhar o custo de cada componente novo.
- Piora: o teto efetivo da soma sobe 5 KB (3,7%). Na rede corporativa e com o chunk fora do inicial, o efeito no LCP de `/` é nulo (F6 não muda) e nas rotas com gráfico é da ordem de 25 ms a 1,6 Mbps (perfil 4G do orçamento móvel); F12 (alerta, < 500 KB) continua com folga.
- A manter: dois limites em dois scripts (pronto e gate) que precisam dizer o mesmo; o QA confere que os dois imprimem F8a e F8b iguais.
- Não muda: F6, F7, F9, F11, a forma de medir (gzip sobre `dist/assets`) e a divisão em chunks do `vite.config.ts`.

## Por que o existente não basta

Não cria mecanismo novo (é a mesma medida, dividida). Mesmo assim, a evidência de que o teto único não basta: fila1058 (2026-11-20 23:37) caiu só no F8 com 135,77 KB, e a E4.32 mediu que o lado controlável (código próprio) só rende 0,04 KB sem tirar comportamento; a folga de 0,8 KB que restava era sobra da biblioteca, não do código do time.

## Critério de reversão

Se, nas próximas 3 leituras do F8 em lotes que não mexem em gráfico nem atualizam o recharts, F8a e F8b nunca falharem sozinhos, mas a soma ficar acima de 135 KB em todas, a divisão não trouxe sinal novo e volta a valer um teto único, com o valor decidido pelo dono. E se F8b for afrouxado mais de uma vez em 6 meses, o teto do código próprio deixou de conter o crescimento e o desenho é revisto (por exemplo, gráficos menos usados em chunk sob demanda).

Reforço de 2026-11-25 (decisão 60a): o primeiro afrouxamento do F8b já aconteceu (10 para 12,5 KB). Um novo estouro do F8b até 2027-05-25 é o fato que dispara a revisão: gráficos menos usados sob demanda e medida por rota (seção "Alteração datada de 2026-11-25"), sem pedir outro número antes dela.

## Leituras

| Data       | Medida                                                                                                                                                                   | Veredito (manter, ajustar, reverter)                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| 2026-11-20 | fila1058, head 9b16779a: F8 (soma) 135,77 KB; graficos-* cerca de 127 KB e charts-* cerca de 8,4 KB (relato do react-frontend, E4.32; sem as duas partes com duas casas) | pendente: dono decide; react-frontend imprime F8a e F8b na primeira execução com o script novo |
| 2026-11-21 | head c5f5e3c (review E4.91), primeira leitura das duas partes com o script dividido: F8a 127,33 KB (teto 130) e F8b 8,45 KB (teto 10)                                    | manter: as duas partes dentro do teto; o critério de reversão começa a contar daqui            |
| 2026-11-25 | develop com o O1F (lote A do pedido 113, 20:42): F8b 9,96 KB, 99,6% do teto de 10 KB, acima dos 90% que pedem revisão (achado A3 do parecer E18.308)                     | rever: leitura que dispara a revisão deste ADR; sem estouro, mas sem folga para a próxima tela |
| 2026-11-25 | `feature/113-cfd-etapas` (O20, etapas do CFD): F8b 10,87 KB no lote A; 10,86 KB depois do enxugamento E18.309 (-0,01 KB) e do desfazer do grupo `apoio-graficos`         | ajustar: teto F8b para 12,5 KB (decisão 60a); 86,9% do teto novo                               |

DECISÃO DO DONO (2026-11-21 19:45): Q-19 = A: limite dividido, biblioteca de gráficos até 130 KB e código próprio até 10 KB, medidos à parte; registrada no pedido 111 (`docs/pedidos/111-taticas-estrategicas-e-telas.md`). Medição aplicada em `web/scripts/size.mjs` e no gate `e2e/scripts/tamanho-bundle.mjs`, com F8a 127,33 KB e F8b 8,44 KB. Pergunta feita: "F8 (gráficos) mede 135,77 KB contra 135 KB por causa dos gráficos com muitas categorias que você pediu. A) medir a biblioteca (< 130 KB) e o código do time (< 10 KB) em separado (recomendado); B) teto único de 140 KB; C) exceção até 2026-11-27 e decidir depois." reabre se: (para A ou B recusadas) uma versão do recharts que baixe o F8a em 1 KB ou mais.

DECISÃO DO DONO (2026-11-25 21:18): "60a: subir o teto F8b (código próprio dos gráficos, ADR 0003) de 10 KB para 12,5 KB por alteração datada do ADR 0003; as etapas do O20 entram hoje. Se precisar afrouxar de novo em 6 meses, revê-se o desenho dos gráficos." Registrada no pedido 113 (`docs/pedidos/113-como-ler-para-leigos.md`). reabre se: (para 60b recusada) um novo estouro do F8b até 2027-05-25.
