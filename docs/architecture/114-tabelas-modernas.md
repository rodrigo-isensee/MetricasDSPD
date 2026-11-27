# Tabelas modernas: plano técnico e lotes (pedido 114, E2.1)

Autor: tech-lead · 2026-11-26 · base: protótipo aprovado pelo dono em 26/11 (3a, com o aviso do CA-16) e a decisão 1b
(P-114-1) com as condições do time (bloco Decisões do pedido). Especificação: `docs/ux/114-tabelas-modernas.md` (CA-1 a
CA-16). Código lido: repositório do front, develop `039a6ac` (worktree de leitura `qa-115-front`) e a branch
`fix/113-k651-apontamento-dia-rolagem` (prop `linhasVisiveis`, ainda fora da develop).

Cobre E1 (plano), E2 (plano), E3 (plano) e E4 (componente comum). Só documento: nenhum código, nenhuma dependência nova.

## 1. Ponto de partida (o que o código já tem)
- `web/src/components/ui/TabelaDados.tsx` (147 linhas): cabeçalho fixo, primeira coluna `th scope="row"` fixa à esquerda,
  rolagem interna acima de `LINHAS_TABELA_LONGA` (10, `CartaoLargo.tsx`), corte opcional por `limite` com o botão
  Expandir (`ExpandirLinhas.tsx`, pedido 110 E2.284), nota de amostra pequena (`NotaAmostraTabela.tsx`), `TermoDica` no título.
  Linhas são `Record<string, ReactNode>`: **não há valor de ordenação separado do que se exibe**. É a única mudança de
  contrato do plano (seção 3).
- `RegiaoRolavel.tsx` (K-625): região com rótulo, `tabIndex=0` e rolagem; o K-651 acrescenta `linhasVisiveis` e
  `alturaParaLinhas(n)`, que o seletor de linhas do L1 usa como está.
- 55 usos de `TabelaDados` em 34 arquivos; 7 deles passam `limite` (T5, T7, O2, CartaoBloqueados, CartaoMotivos,
  FalhasRecentes, MudancasCriterio).
- 9 tabelas manuais (`<table>` fora do comum): CartaoDiario (grade pessoa x dia), CartaoT9, CartaoE3, CartaoEI,
  Tendencia, MapaCalor, `taticas.tsx:177` (T11, ano x mês), `operacionais.tsx:452` (retornos origem x destino), AjudaPage
  (Mudanças de critério).

## 2. Ordem e dependências
1. **K-651 na develop do front** antes do L1 (mesmo componente: `TabelaDados.tsx` e `RegiaoRolavel.tsx`). O K-655 e o
   K-661 também mexem no `CartaoDiario.tsx`, na mesma aba e no mesmo agente: o L4f e o L5c esperam os dois na develop.
2. L1 → L2 → L3 em série, no mesmo agente (os três mexem no `TabelaDados.tsx`; diretriz 33).
3. Depois do L3, os lotes L4a a L4f (declaração por painel) podem correr em série no `react-frontend` (limite de 1 cartão
   por agente); cada painel é editado uma vez só, com ordenação, barra e retirada do `limite` juntos.
4. L5a a L5c (tabelas manuais) depois do L4 do painel do mesmo arquivo (`taticas.tsx`, `operacionais.tsx`, `CartaoDiario.tsx`).
5. Cada lote é uma branch no front (`feature/114-l<n>-<slug>`), um PR, integrado sozinho com a suíte verde.

## 3. Contrato do componente comum (E4)
Decisões técnicas do plano (o arquiteto confere este contrato no review do L2, antes do código do L2):

| Peça | Forma | Por quê |
|---|---|---|
| Valor de ordenação | `ColunaTabela.ordenar?: 'numero' \| 'texto' \| 'data'`; a célula pode ser `celula(exibir, valor)`, com `valor: number \| string \| null`; célula primitiva (`string`/`number`) vale por si | Separa o exibido (`ReactNode`, "1,5 h") do valor (CA-7, seção 8 da spec) sem array paralelo; quem já passa número ou texto não muda nada |
| Coluna que não ordena | sem `ordenar` (texto livre, observações) | Spec 3.2: só ordena se declarada |
| Amostra pequena | `amostraInsuficiente?: (indiceOriginal: number) => boolean`; essas linhas vão ao fim em qualquer sentido; `valor: null` (o "—") também vai ao fim | CA-8 fala da linha inteira, não da célula |
| Tabela com pessoa | `comPessoa?: true`: ignora `barra`, nunca desenha posição nem destaque de primeira ou última linha, mostra o aviso do CA-16 enquanto uma coluna `ordenar: 'numero'` está ativa | CA-9, CA-14, CA-15, CA-16 numa chave só, testável |
| Ordem fixa | `ordemFixa?: true`: sem seletor e sem ordenação (matriz, série temporal, tabela equivalente de gráfico) | CA-13 |
| Título rico | `ColunaTabela.cabecalho?: ReactNode` desenhado no lugar do texto; `titulo` segue `string` para o rótulo "Ordenar por <titulo>" e o anúncio | Tendencia e a grade do Diário têm cabeçalho com marca de quebra e data |
| Estado da tabela | `useState` local (linhas visíveis e ordem); nada em `localStorage` nem na URL | CA-3, CA-9: toda visita abre com 10 linhas e a ordem padrão |

Ordem padrão = a ordem em que as linhas chegam ao componente. Nas 4 tabelas com pessoa, quem chama garante a ordem por
nome (A a Z, `Intl.Collator('pt-BR')`), com teste. Comparação: número por valor, texto por `Intl.Collator('pt-BR',
{ sensitivity: 'base', numeric: true })`, data por instante; empate preserva a ordem original (ordenação estável).

As 4 tabelas com pessoa (inventário da spec, seção 2): `AP-DIARIO` (TabelaDoMapa, CartaoDiario), `AP-MATRIZ`
(CartaoMatriz), `AP-CAPACIDADE-PESSOA` (CartoesCapacidade) e `AP-QUALIDADE-PESSOA` (CartoesQualidade). A seção 4 da spec
cita "CartaoDiario, CartoesCapacidade, CartoesQualidade e a tabela por pessoa"; este plano usa a lista do inventário (o UX
corrige a seção 4 na mesma passada, item P2 abaixo).

## 4. Lotes do react-frontend
Contagem de arquivos pela regra do `forge-check classe` (código e documentação; testes fora). Teto de linhas: código,
adições mais remoções, fora testes e documentação (H1). Cada lote leva a documentação técnica afetada no mesmo PR
(`praticas.md`, item 7): o contrato no JSDoc do componente e `docs/tecnica/tabela-dados.md` no repositório do front,
criado no L1.

| Lote | Comportamento (um só) | Arquivos (lista fechada) | Teto de linhas | CA |
|---|---|---|---|---|
| L1 | Seletor "Linhas visíveis" (5, 10 padrão, 25, 50, Todas (n)) e rodapé "Mostrando N de T"; some com 5 linhas ou menos; não aparece onde há `limite` (Expandir) nem `ordemFixa` | `web/src/components/ui/TabelaDados.tsx`, `web/src/components/ui/SeletorLinhas.tsx` (novo), `web/src/components/ui/index.ts`, `docs/tecnica/tabela-dados.md` (novo) · 4 | 110 | CA-1, CA-2, CA-3 |
| L2 | Ordenar pelo título: botão no `th`, ciclo crescente, decrescente, padrão; `aria-sort`; anúncio `aria-live`; foco fica no título; "Voltar à ordem padrão"; amostra pequena e `null` no fim; `celula()`; `comPessoa` (sem posição, aviso CA-16); `ordemFixa` | `web/src/components/ui/TabelaDados.tsx`, `web/src/components/ui/ordenacao.ts` (novo, função pura), `web/src/components/ui/CabecalhoOrdenavel.tsx` (novo), `web/src/components/ui/index.ts`, `docs/tecnica/tabela-dados.md` · 5 | 150 | CA-4 a CA-9, CA-13 a CA-16 |
| L3 | Visual moderno: zebra suave, divisórias finas, destaque ao passar o mouse, título alinhado com o número, `tabular-nums`, estado vazio com orientação, `BarraCelula` (`aria-hidden`, valor sempre escrito; bloqueada com `comPessoa`), chip "Menos de 20 itens" com texto, 375 px com a página sem rolagem lateral | `web/src/components/ui/TabelaDados.tsx`, `web/src/components/ui/BarraCelula.tsx` (novo), `web/src/components/ui/NotaAmostraTabela.tsx`, `web/src/components/ui/index.ts`, `web/src/styles/tokens.css` (só se o token de zebra faltar), `docs/tecnica/tabela-dados.md` · 6 | 130 | CA-10, CA-11, CA-12, CA-15 (barra) |
| L4a | Operacional (FL1): declarar `ordenar`, `barra` e `ordemFixa`; tirar `limite` (se P1 = substituir) | `web/src/features/operacional/components/CartaoBloqueados.tsx`, `CartaoO2.tsx`, `CartaoO3.tsx`, `CartaoO7.tsx`, `CartaoO9.tsx`, `web/src/features/operacional/resumo/SerieMensal.tsx` (`ordemFixa`) · 6 | 90 | CA-4, CA-7, CA-13 |
| L4b | Tático e Estratégico: idem | `web/src/features/tatico/components/CartaoT1.tsx`, `CartaoT4.tsx`, `CartaoT5.tsx`, `CartaoT7.tsx`, `web/src/features/complementares/taticas.tsx`, `web/src/features/complementares/estrategicas.tsx` · 6 | 110 | idem |
| L4c | Sustentação: idem | `web/src/features/sustentacao/components/CartaoS1.tsx`, `CartaoS2.tsx`, `CartaoS3.tsx`, `CartaoS4.tsx`, `CartaoS7.tsx`, `CartaoMotivos.tsx`, `web/src/features/complementares/sustentacao.tsx` · 7 | 120 | idem |
| L4d | Complementares, Percepção e tabelas de gráfico: idem (`GraficoBase` e `ParEspera` com `ordemFixa`) | `web/src/features/complementares/fluxo.tsx`, `operacionais.tsx`, `previsao.tsx`, `web/src/features/percepcao/Distribuicao.tsx`, `web/src/components/charts/GraficoBase.tsx`, `web/src/components/charts/ParEspera.tsx` · 6 | 120 | idem |
| L4e | Dados e Catálogo: idem | `web/src/features/dados/FalhasRecentes.tsx`, `HistoricoColetas.tsx`, `MudancasCriterio.tsx`, `web/src/features/catalogo/CatalogoPage.tsx` · 4 | 70 | idem |
| L4f | Apontamento: `comPessoa` nas 4 tabelas com pessoa, ordem padrão por nome, todas as colunas ordenáveis (1b); `AP-CAPACIDADE-MENSAL` com `ordemFixa`; Distribuição sem pessoa com `ordenar` e `barra` | `web/src/features/apontamento/components/CartaoDiario.tsx`, `CartaoMatriz.tsx`, `CartoesCapacidade.tsx`, `CartoesQualidade.tsx`, `CartaoDistribuicao.tsx` · 5 | 100 | CA-9, CA-13 a CA-16 |
| L5a | Tabelas manuais em lista (1): T9 e E3 passam ao `TabelaDados` | `web/src/features/tatico/components/CartaoT9.tsx`, `web/src/features/estrategico/components/CartaoE3.tsx` · 2 | 120 | E4 |
| L5b | Tabelas manuais em lista (2): EI e Ajuda passam ao `TabelaDados` | `web/src/features/espera-invisivel/components/CartaoEI.tsx`, `web/src/features/ajuda/AjudaPage.tsx` · 2 | 90 | E4 |
| L5c | Matrizes passam ao `TabelaDados` com `ordemFixa` e `cabecalho` | `web/src/components/ui/TabelaDados.tsx` (`cabecalho`), `web/src/features/percepcao/Tendencia.tsx`, `web/src/features/apontamento/components/CartaoDiario.tsx` (grade), `web/src/components/charts/MapaCalor.tsx`, `web/src/features/complementares/taticas.tsx` (T11), `web/src/features/complementares/operacionais.tsx` (retornos), `docs/tecnica/tabela-dados.md` · 7 | 150 | CA-13, E4 |

Nomes de arquivo sem pasta numa linha repetem a pasta do primeiro da mesma linha. Teste de cada lote fica ao lado do
arquivo (`*.test.tsx`) e não conta. Arquivo fora da lista ou lote acima do teto: o autor para e volta ao tech-lead, que
corta (H1); passar do teto só com `teto: excedido, <n> linhas, <motivo>` no PR.

Se a soma das remoções do L5c passar de 150 (cada `<table>` manual tem de 40 a 80 linhas), ele se divide em L5c (cabecalho,
Tendencia e grade do Diário) e L5d (MapaCalor, T11 e retornos), nessa ordem.

## 5. As 9 tabelas manuais (E4)
| Tabela | Tipo | Decisão | Quando |
|---|---|---|---|
| CartaoT9 (avanço e escopo por projeto) | lista | migra; a barra segmentada segue como conteúdo da célula; sem `ordenar` na coluna da barra | L5a |
| CartaoE3 (iniciativas e resultados) | lista de texto | migra; ordena só por Iniciativa | L5a |
| CartaoEI (composição, dentro de `details`) | lista curta | migra; Chamados e Horas com `ordenar: 'numero'` (o "—" é `null`) | L5b |
| AjudaPage (Mudanças de critério) | lista estática | migra, ordem fixa por data (registro de mudança, T2.6) | L5b |
| Tendencia (pergunta x trimestre) | série temporal | migra com `ordemFixa` e `cabecalho` (marca de questionário alterado) | L5c |
| CartaoDiario, grade pessoa x dia | matriz | migra com `ordemFixa` e `cabecalho`; ordem por nome mantida; células de calor como conteúdo | L5c |
| MapaCalor | matriz | migra com `ordemFixa` | L5c (ou L5d) |
| `taticas.tsx:177` (T11, ano x mês) | matriz | migra com `ordemFixa` | L5c (ou L5d) |
| `operacionais.tsx:452` (retornos origem x destino) | matriz | migra com `ordemFixa`; o destaque de linha reaberta segue com texto "(reaberto)", não só cor | L5c (ou L5d) |

Nenhuma fica manual. Matriz ganha só o visual (CA-13).

## 6. Testes e oráculo
- **Unitários (autor, Vitest + Testing Library, ao lado do arquivo):** `ordenacao.ts` com casos de borda: empate estável;
  `null` e amostra pequena no fim nos dois sentidos; "Álvaro" antes de "Bruno" (acento); "10" depois de "9"; número
  formatado ("1.234,5 h") ordenado por `valor`; data cronológica; lista vazia. `TabelaDados`: seletor some com 5 linhas,
  aparece com 6 (CA-2); padrão 10 (CA-3); remontar volta a 10 e à ordem padrão (CA-9); `comPessoa` com `barra` declarada não
  desenha barra (CA-15); aviso só com coluna numérica ativa (CA-16); `ordemFixa` sem botão nem seletor (CA-13).
- **Ramo de falha de cada guarda** com teste de comportamento (não de texto da fonte): `linhas <= 5`, `limite` presente,
  `ordemFixa`, `comPessoa`, `valor === null`, `amostraInsuficiente`. A mutação roda só no diff do lote (V2), onde a
  ferramenta alcança o repositório do front.
- **Oráculo do QA (classe N, aceite do pedido sem ver o código), escrito em paralelo ao L1:**
  `e2e/tests/tabelas-modernas-114.spec.ts` no front, a partir de CA-1 a CA-16. O autor roda e não edita.
  - axe sem violações (`@axe-core/playwright`, já no `e2e/package.json`) em Operacional, Tático, Sustentação e
    Apontamento, com uma tabela ordenada e com o seletor aberto, nos dois temas.
  - Teclado: Tab até o título, Enter e Espaço fazem o ciclo de 3 passos; o foco não sai do título; o texto do `aria-live`
    confere; `aria-sort` no `th` ativo e `none` nos outros ordenáveis (CA-4 a CA-6).
  - 375 px: `document.scrollingElement.scrollWidth <= innerWidth` com a tabela mais larga (CA-11).
  - Apontamento: abre por nome; ordenar Apontado (h) mostra o aviso; nenhuma barra, posição ou destaque (CA-14 a CA-16).
- Os E2E existentes que dependem do Expandir nas 7 tabelas com `limite` (`expandir.test.tsx`, specs `grade-sem-vazios-*`)
  mudam no L4 do painel, se P1 = substituir.

## 7. Orçamento de tamanho (ADR 0003), sem biblioteca externa
- Nenhuma dependência nova: ordenação com `Array.prototype.sort` (estável desde ES2019) e `Intl.Collator` nativos; grade
  externa descartada (spec, seção 3).
- `components/ui` entra no JS inicial: o teto é o F6 (< 200 KB gzip; folga medida de 13,24 KB, ADR 0003, linha 134).
  **Teto do pedido: +3 KB gzip no JS inicial somando L1 a L3**, e +1 KB somando L4 a L5 (as migrações tiram marcação).
- Cada PR traz o número do script `size` antes e depois (F6 e F7), medido, nunca "ok" sem número. Se a folga do F6 cair
  abaixo de 8 KB, o lote para e volta ao arquiteto e ao tech-lead.

## 8. Classe e portões
- **Classe N** em todos os lotes (código do front fora de caminho de controle; `forge-check classe` confirma por lote).
- Portões de cada lote, no mesmo commit: **code review** (tech-lead, `docs/reviews/114-l<n>.md`), **QA**
  (`docs/qa/114-l<n>.md`, com o oráculo da seção 6) e **revisão de UX** da interface implementada
  (`docs/ux/114-l<n>-revisao.md`). O L2 leva também a conferência do contrato pelo arquiteto (seção 3) dentro do review.
- Segurança: sem gatilho (nenhum dado novo, nenhuma rota, nada no back-end). O L4f mostra os mesmos dados de pessoa que já
  aparecem; o review confere CA-14 e CA-15 contra a regra de não ranking (CLAUDE.md, aplicação da decisão 1b).
- Integração: um lote por vez na develop do front, suíte verde sozinha; promoção pelo fluxo de homologação de sempre.

## 9. Perguntas abertas (antes do lote indicado; não se decidem por inferência)
- **P1 (UX, antes do L1, toca a decisão E2.284 do pedido 110):** nas 7 tabelas com `limite` (5 linhas e Expandir), o
  seletor substitui o Expandir, com o padrão de 10 do CA-3? Recomendação do time: sim; o `RodapeExpandir` segue só nas
  listas que não são tabela. Até a resposta, o L1 convive: onde há `limite`, o seletor não aparece. Se a resposta
  exigir o dono (muda decisão anterior dele), o Jarvis pergunta.
- **P2 (UX, junto da P1):** corrigir a seção 4 da spec para a lista das 4 tabelas com pessoa do inventário e confirmar que
  `AP-MATRIZ` (pessoa x nível, com Total da linha) é tabela ordenável pela 1b e não matriz do CA-13. O plano assume que é
  ordenável.
- **P3 (UX, revisão do L2):** a ordem escolhida segue ao trocar um filtro na mesma visita, ou volta ao padrão? O plano
  assume que segue enquanto a tabela está montada.

## 10. Critério de reversão
Cada lote é um PR revertível sozinho. Se o seletor ou a ordenação gerar defeito em produção, `git revert` do lote volta ao
comportamento anterior sem migração de dados (tudo é estado de tela). Se o F6 estourar, os lotes L1 a L3 voltam até a
medida caber.

## 11. Conferência do L2 e orçamento do L3 (E2.10)
Autor: software-architect · 2026-11-26 · lido: diff do L2 (`c924748`, worktree `front-114-l1`, em cima do L1 `352f959`),
`web/scripts/size.mjs`, `web/vite.config.ts` e o `web/dist` do build do L2 na mesma worktree. Só leitura; nada medido de
novo (os números de tamanho são os do autor).

### 11.1 Contrato do L2 contra a seção 3
| Peça (seção 3) | No L2 | Veredito |
|---|---|---|
| Valor de ordenação | `ordenar?: TipoOrdem` na coluna; `celula(exibir, valor)` (classe `CelulaOrdenavel`), `LinhaTabela = Record<string, ReactNode \| CelulaOrdenavel>`; primitiva vale por si (`valorDaCelula`) | conforme |
| Coluna que não ordena | sem `ordenar`: sem botão e sem `aria-sort` (teste CA-4/CA-5) | conforme |
| Amostra pequena e `null` | `amostraInsuficiente(indiceOriginal)` e `null` no fim nos dois sentidos, ordem original entre eles; número ou data inválidos também vão ao fim | conforme (a extensão para inválidos é coerente com o "—") |
| Tabela com pessoa | `comPessoa`: aviso do CA-16 só com coluna `numero` ativa; não há barra, posição nem destaque no componente | conforme no L2; a guarda da barra (CA-15) passa ao L3, com teste |
| Ordem fixa | sem botão, sem `aria-sort`, sem seletor (CA-13) | conforme |
| Título rico (`cabecalho`) | ausente | conforme: é do L5c (seção 4) |
| Estado | `useState` local; nada guardado; remontar volta à ordem padrão (CA-9) | conforme; P3 segue a suposição do plano (a ordem vale enquanto a tabela está montada e reaplica quando as linhas mudam) |
| Ordem padrão e comparação | ordem de chegada; `Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })`; ordenação estável; ordena todas as linhas antes do corte | conforme |

Contrato aprovado para o L3 e o L4. Um cuidado para o L4 (achado A1): coluna `ordenar: 'numero'` com célula primitiva de
texto formatado ("1,5 h") não tem valor numérico e cai inteira no fim, sem erro. Toda coluna numérica formatada no L4
usa `celula()`, e o teste de cada painel ordena ao menos uma coluna numérica e confere a primeira linha.

O teto de linhas do L2 (cerca de 240 contra 150) é do review do tech-lead (H1, linha `teto: excedido` no PR); não muda o
contrato.

### 11.2 Conta do F6 para o L3 e o L4
- **A premissa da seção 7 estava errada.** `components/ui` não entra no JS inicial: o F6 (`size.mjs`) soma os `.js` citados
  no `dist/index.html` (entrada e `modulepreload`), e o chunk `ui-*.js` não está lá; é carregado com as rotas. No build do
  L2, "Ordenar por", "Linhas visíveis", o aviso do CA-16 e o texto da `NotaAmostraTabela` estão só em `ui-C73FchzD.js`.
  Por isso o F6 não mudou no L1 nem no L2 (196,67 KB) e o chunk `ui` subiu de 13,75 para 14,63 KB.
- **A folga de 3,33 KB não é consumo do 114.** Ela caiu de 13,24 KB (ADR 0003, linha 134) para 3,33 KB por outras
  entregas, antes deste pedido medir algo. A regra "abaixo de 8 KB, para" protegia o F6 contra o código da tabela, que não
  está no F6.
- **L3 cabe, sem corte nem adiamento.** Os arquivos do L3 (`TabelaDados`, `BarraCelula` novo, `NotaAmostraTabela`,
  `index.ts`) vão para o chunk `ui` (F7, alerta em 60 KB; folga de cerca de 45 KB). `tokens.css` vai para o CSS inicial,
  fora do F6 (que é só JS). Estimativa do L3: de +0,5 a +1,5 KB no chunk `ui`, 0 no F6.
- **L4 e L5:** declarações nos painéis, nos chunks de rota (F7); 0 no F6.
- **Sem pergunta ao dono:** nenhum custo, nenhum corte de escopo e nenhum limite do ADR 0003 muda.

Regra que substitui o "+3 KB no F6" e o "abaixo de 8 KB" da seção 7, para L3 a L5:
1. F6 com variação de 0,00 KB no lote (antes e depois no PR). Qualquer aumento significa que o código da tabela entrou no
   grafo inicial: o lote para e volta ao arquiteto e ao tech-lead.
2. Chunk `ui` até 16,5 KB gzip no fim do L3 (cerca de +3 KB sobre a base anterior ao L1, o teto original do pedido).
3. O L3 não edita módulo que está no grafo inicial (`content/termos.ts`, `Dica`, `Botao`, `ErroPagina`, nem o shell) e não
   importa `components/ui/TabelaDados` de lá. O texto do chip "Menos de 20 itens" fica no componente, não em `termos.ts`.

Fora do 114: com 3,33 KB, o F6 pode estourar com a próxima entrega que toque o grafo inicial (achado A2).

### 11.3 Critério de reversão desta conferência
Se o PR do L3 mostrar F6 maior que 196,67 KB, ou se o chunk `ui` aparecer no `dist/index.html`, a seção 11.2 deixa de
valer: volta a regra da seção 7 e o L3 para até nova conta.

## Achados
- A1 (recomendado) web/src/components/ui/ordenacao.ts:38 · coluna `ordenar: 'numero'` com célula primitiva de texto formatado ("1,5 h") cai no fim sem aviso; no L4, toda coluna numérica formatada usa `celula()` e o teste do painel confere a primeira linha ordenada.
- A2 (recomendado) docs/architecture/adr/0003-orcamento-de-performance.md:134 · F6 com folga de 3,33 KB (196,67 KB), contra os 13,24 KB registrados; não é do 114, mas a próxima entrega que toque o grafo inicial pode estourar. Atualizar a linha e abrir um cartão para achar quem consumiu os ~10 KB.
