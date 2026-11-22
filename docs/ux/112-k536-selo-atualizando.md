# K-536 - Selo "Atualizando..." sem empurrar o cabeçalho

Pedido 112, etapa E1.173. Correção de defeito de interface (bug ux): sem upstream completo de Design Thinking; esta é a especificação curta da correção.

**Emenda 2026-11-22, etapa E1.244 (K-550):** o desenho que vale é o selo sobreposto à borda superior do cartão (revisão E1.237 do K-537, parecer `docs/ux/112-k537-revisao.md` no repositório do front). A escolha B com reserva A e a vaga fixa de 6,25 rem da E1.228 ficam substituídas; o histórico delas está em "Histórico das escolhas anteriores". Seções emendadas: Emenda, Escolha, Comportamento por largura, Critérios de aceite.

## Emenda (E1.244): selo sobreposto, sem ocupar espaço

**Desenho decidido:** o selo "Atualizando..." fica fora do fluxo, sobre a borda superior do cartão, à direita, como uma etiqueta presa à borda. Não ocupa espaço no cabeçalho, em nenhuma largura.

**O que sai:** a vaga fixa (`min-w-[6.25rem]` e o `span` vazio de 1,375 rem) e qualquer reserva em altura. O selo deixa de ficar entre as ações e o botão Recolher.

**Por quê:** a medida do QA (E1.230, bug K537-1) mostrou que a vaga custava 32 px permanentes, uma linha extra de botões, em 9 cartões a 1280 px (O10, O7, O15, O18, O1, T1, T2, T4, T5) e em 1 cartão por painel a 375 px, nos dois temas. A suposição da E1.228 ("em 768 px e desktop há espaço de sobra") estava errada: a grade estreita o cartão mesmo a 1280 px. Custo contínuo e frequente contra um benefício pontual (o salto só existe durante a recarga lenta). A variante da vaga só abaixo de 768 px também foi recusada: mantém a linha extra no celular e reabre o salto do K-497 no desktop.

**Posição (para o front):** selo `absolute`, à direita (`right-3`, ou `right-4` com `p-4`), sobre a borda superior com metade da altura para fora (`top-0 -translate-y-1/2`), `z-10`, `pointer-events-none`, fundo `bg-superficie` para a borda não passar atrás do texto. Mantém texto, tokens (`border border-borda px-2 py-0.5 text-xs text-texto-2 whitespace-nowrap`) e `aria-hidden="true"`. O cartão ganha `relative`. A metade que entra no cartão (cerca de 11 px) fica abaixo do preenchimento de 12 px: não toca o cabeçalho.

**Corte por ancestral:** se algum ancestral (grade, painel, recolhimento) cortar o que passa da borda (`overflow-hidden`), o selo fica inteiro dentro da borda (`top-0`, sem `-translate-y-1/2`) e o caso vai ao QA.

**Risco aceito:** a etiqueta sobre a borda é um elemento visual novo, fora do padrão atual de selos em linha. Se na revisão visual parecer deslocada, a reserva é voltar o selo ao fluxo sem vaga (aceitando 32 px de salto só durante a recarga), e isso só com aval do dono.

**Decisão do dono:** nada decidido por ele é alterado; a posição do selo veio de revisão de UX e o selo continua sendo estado do cartão, não selo de dado. Sem pergunta ao dono.

## Limite desta especificação

Medidas vêm do brief, do QA (E1.230) e do e2e `e2e/tests/atualizando-contraste-k450.spec.ts`, que moram no repositório do front e não estão na worktree. O defeito original: a 375 px o selo da base ocupa 309 de 335 px, o selo Atualizando (100 px) cai numa terceira linha e o cabeçalho do O3 sobe de 216 para 246 px. O anúncio de estado existente ("Atualizando painel" / "Painel atualizado") está em `ContextoPainel.tsx` (região única por painel), `lido` no código.

## Comportamento atual (defeito)

O selo Atualizando entra no fluxo da linha de selos só enquanto o cartão recarrega. Quando não cabe, quebra para uma nova linha e desloca o conteúdo abaixo (CLS de 30 px), o mesmo salto que o K-497 quis tirar.

## Alternativas

|                                 | Descrição                                                                                 | Prós                                                                                                | Contras                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| A. Reservar a linha             | Contêiner de selos com altura mínima de 1 linha extra a 375 px, selo entra sem mudar nada | Zero salto garantido; independe de largura                                                          | Cabeçalho fixo em 246 px: 30 px de vazio permanente a 375 px, mesmo sem recarga                        |
| B. Selo ao lado do Recolher     | Selo sai da linha de selos de dado e vai à linha do título/ações, junto ao Recolher       | Sem altura nova; semântica certa (estado do cartão, não selo de dado); cabeçalho continua em 216 px | Exige espaço: título + selo 100 px + Recolher em 335 px; título longo pode quebrar                     |
| B'. B com vaga fixa de 6,25 rem | Vaga reservada em largura ao lado do Recolher (E1.228)                                    | Sem salto                                                                                           | Medida do QA: linha extra permanente de 32 px em 9 cartões a 1280 px e 1 por painel a 375 px. Recusada |
| C. Sobrepor (absoluto)          | Selo flutuando sobre a borda superior do cartão, à direita                                | Sem salto e sem linha extra, em qualquer largura                                                    | Exige posição absoluta, cuidado com sobreposição e corte por ancestral. **Escolhida (E1.244)**         |

Na versão original (E1.173) a C era rejeitada por "cobrir conteúdo e falhar em reflow/zoom"; a posição na faixa da borda, fora da área do cabeçalho, e os critérios de aceite abaixo tratam esse risco.

## Escolha: C, selo sobreposto à borda superior (emenda E1.244)

- O selo Atualizando é estado do cartão, não selo de origem/calibração do dado; continua com o mesmo texto, tokens e `aria-hidden`.
- Nenhum espaço no fluxo: a altura do cabeçalho é a mesma com e sem selo, e não há vaga permanente.
- Com o cartão recolhido, o selo some (`!recolhido`), como antes; o cartão continua na tela.

## Comportamento por largura

- 320, 375 e 768 px e 1280 px: o selo flutua sobre a borda superior, à direita; a altura do cabeçalho não muda com o estado.
- Zoom 200% com 320 px de layout: idem; o selo fica na faixa da borda, acima do conteúdo, sem cobrir código, título nem botões.
- Cartão recolhido: sem selo.

## Foco e leitor de tela (inalterados)

- O selo não é focável e não tem papel interativo; foco continua indo ao Recolher; ordem de foco inalterada (Nota, ações, tabela, Ocultar, Recolher). `pointer-events-none` impede que ele intercepte cliques.
- O selo é decoração visual do estado: `aria-hidden="true"`, porque o anúncio já vem da região `aria-live` única do painel ("Atualizando painel" / "Painel atualizado"). Evita anúncio duplicado. O `aria-busy` do cartão permanece.
- Não depende só de cor: o selo traz o texto "Atualizando..." e borda.
- `prefers-reduced-motion`: sem animação no selo; aparece e some sem transição.

## Contraste (`lido`; o QA mede com `@axe`)

Manter os tokens do selo já cobertos pelo e2e K-450 (texto 4.5:1; borda 3:1). A correção só muda posição, não cor; o fundo passa a ser `bg-superficie`, que o QA mede nos dois temas com o selo de pé.

## Critérios de aceite

- `CA-1` QUANDO o cartão passa de repouso a atualizando, em 320, 375, 768 e 1280 px e no zoom 200% com 320 px de layout, O SISTEMA DEVE manter a altura do cabeçalho igual à de repouso (variação de 0 px medida por `getBoundingClientRect().height`, sem valor absoluto, porque a altura depende do texto da base e do filtro). Isso inclui 8 dos 9 cartões de 1280 px (4 de 5 no painel operacional e 4 de 4 no tático) e os cartões de 320 e 375 px que tinham a linha extra. O O1 fica de fora da medida a 1280 px: ele não reage ao filtro de equipe, que é o gatilho que o e2e usa para pôr os cartões em atualização, então o teste não consegue medi-lo nesse estado; o desenho é o mesmo e o selo dele segue o CA-3. O e2e exige no mínimo 4 de 5 no operacional e 4 de 4 no tático.
- `CA-2` QUANDO o selo Atualizando some ao fim da recarga O SISTEMA DEVE manter a altura do cabeçalho igual à medida com o selo visível, nas mesmas larguras e no zoom do CA-1 (variação de 0 px).
- `CA-3` ENQUANTO o selo Atualizando está visível O SISTEMA DEVE exibi-lo fora do fluxo, sobre a borda superior do cartão à direita, sem cobrir código, título nem botões (incluindo Recolher), com a altura do próprio selo de 1 linha.
- `CA-4` ENQUANTO o selo está visível O SISTEMA DEVE expô-lo com `aria-hidden="true"` e manter uma única região `aria-live` anunciando "Atualizando painel".
- `CA-5` QUANDO o cartão está recolhido O SISTEMA DEVE não exibir o selo Atualizando.
- `CA-6` QUANDO o teste e2e `atualizando-contraste-k450.spec.ts` roda O SISTEMA DEVE passar sem `test.fail` e sem depender de vaga reservada (altura medida antes, durante e depois do selo, nas larguras do CA-1).
- `CA-7` ENQUANTO o selo está visível O SISTEMA DEVE manter a ordem de foco do cabeçalho e não receber foco nem cliques.

Mudanças em relação à versão E1.173: CA-1 e CA-2 trocam 216/246 px por variação de 0 px e ganham 320 px e zoom 200%; o CA-3 antigo ("mesma linha do Recolher") vira "sobre a borda, sem cobrir"; o CA-5 antigo (768 e 1280 px) foi absorvido pelo CA-1; CA-5 e CA-7 são novos.

## O que não deve mudar

- Texto "Atualizando..." e o anúncio "Atualizando painel" / "Painel atualizado".
- Selos de origem e calibração visíveis também com o cartão recolhido.
- Contraste do selo (K-450) e a ordem de foco do cabeçalho.

## Histórico das escolhas anteriores

- E1.173: escolha B (selo ao lado do Recolher), reserva A em altura só a 375 px, "sem lacuna em 768 px e desktop".
- E1.228: aceita a vaga fixa de 6,25 rem em todas as larguras, CA-1 e CA-2 sem valor absoluto.
- E1.237: aceitação da vaga revogada pela medida do QA (E1.230); selo sobreposto.
- E1.244: esta especificação passa a descrever o desenho que ficou.
