# K-536 - Selo "Atualizando..." sem empurrar o cabeçalho a 375 px

Pedido 112, etapa E1.173. Correção de defeito de interface (bug ux): sem upstream completo de Design Thinking; esta é a especificação curta da correção.

## Limite desta especificação

Medidas vêm do brief e do e2e `e2e/tests/atualizando-contraste-k450.spec.ts` (test.fail), que moram no repositório do front e não estão na worktree: a 375 px o selo da base ocupa 309 de 335 px, o selo Atualizando (100 px) cai numa terceira linha e o cabeçalho do O3 sobe de 216 para 246 px. A largura livre ao lado do botão Recolher não foi medida (`hipótese`); por isso há escolha primária e reserva, e o critério de aceite não depende de qual das duas o front usa. O anúncio de estado existente ("Atualizando painel" / "Painel atualizado") está em `ContextoPainel.tsx` (região única por painel), `lido` no código.

## Comportamento atual (defeito)

O selo Atualizando entra no fluxo da linha de selos só enquanto o cartão recarrega. Quando não cabe, quebra para uma nova linha e desloca o conteúdo abaixo (CLS de 30 px), o mesmo salto que o K-497 quis tirar.

## Alternativas

|                             | Descrição                                                                                 | Prós                                                                                                | Contras                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| A. Reservar a linha         | Contêiner de selos com altura mínima de 1 linha extra a 375 px, selo entra sem mudar nada | Zero salto garantido; independe de largura                                                          | Cabeçalho fixo em 246 px: 30 px de vazio permanente a 375 px, mesmo sem recarga    |
| B. Selo ao lado do Recolher | Selo sai da linha de selos de dado e vai à linha do título/ações, junto ao Recolher       | Sem altura nova; semântica certa (estado do cartão, não selo de dado); cabeçalho continua em 216 px | Exige espaço: título + selo 100 px + Recolher em 335 px; título longo pode quebrar |
| C. Sobrepor (absoluto)      | Selo flutuando sobre o canto                                                              | Sem salto                                                                                           | Cobre conteúdo, falha de reflow/zoom; rejeitada                                    |

## Escolha: B, com A como reserva

- B: o selo Atualizando é estado do cartão, não selo de origem/calibração do dado; pertence à linha do título e ações. Mantém o cabeçalho em 216 px, a altura que o usuário já conhece.
- Reserva A, só se a linha do título não tiver o espaço medido (selo 100 px + intervalo 8 px + Recolher): então a altura é reservada a 375 px apenas, sem lacuna em 768 px e desktop.
- Decisão do dono: nada decidido por ele é alterado (a posição do selo veio de revisão de UX, não de decisão do dono); sem pergunta ao dono.

## Comportamento por largura

- 375 px (e até 639 px): o selo fica na linha do título, à esquerda do Recolher, em linha única; se faltar espaço, o título encurta com reticências (`text-overflow`), nunca o selo quebra nem desce. Altura do cabeçalho fixa.
- 768 px: mesmo posicionamento ao lado do Recolher; há folga, sem reserva.
- Desktop (1024 px e acima): idem; sem mudança visual em relação ao que já cabia.
- Zoom 200% / reflow a 320 px: aceita-se que o conjunto quebre linha, desde que a altura seja a mesma com e sem selo (a reserva A vale aí).

## Foco e leitor de tela

- O selo não é focável e não tem papel interativo; foco continua indo ao Recolher; ordem de foco inalterada.
- O selo é decoração visual do estado: `aria-hidden="true"` no selo, porque o anúncio já vem da região `aria-live` única do painel ("Atualizando painel" / "Painel atualizado"). Evita anúncio duplicado. O `aria-busy` do cartão permanece.
- Não depende só de cor: o selo traz o texto "Atualizando...".
- `prefers-reduced-motion`: sem animação no selo; aparece e some sem transição de altura.

## Contraste (`lido`; o QA mede com `@axe`)

Manter os tokens do selo já cobertos pelo e2e K-450 (texto 4.5:1 sobre o fundo do selo; borda do selo 3:1 contra o fundo do cartão). A correção só muda posição, não cor.

## Critérios de aceite

- `CA-1` QUANDO o cartão do O3 a 375 px passa de repouso a atualizando O SISTEMA DEVE manter a altura do cabeçalho igual à de repouso (216 px, ou 246 px fixos se a reserva A for usada), com variação de 0 px medida por `getBoundingClientRect().height`.
- `CA-2` QUANDO o selo Atualizando some ao fim da recarga O SISTEMA DEVE manter a altura do cabeçalho igual à medida com o selo visível (variação de 0 px).
- `CA-3` ENQUANTO o selo Atualizando está visível a 375 px O SISTEMA DEVE exibi-lo em linha única, na mesma linha do botão Recolher (ou, na reserva A, dentro da linha reservada), com a altura do próprio selo de 1 linha.
- `CA-4` ENQUANTO o selo está visível O SISTEMA DEVE expô-lo com `aria-hidden="true"` e manter uma única região `aria-live` anunciando "Atualizando painel".
- `CA-5` QUANDO a largura é 768 px ou 1280 px O SISTEMA DEVE manter a variação de altura do cabeçalho em 0 px entre repouso, atualizando e repouso.
- `CA-6` QUANDO o teste e2e `atualizando-contraste-k450.spec.ts` roda O SISTEMA DEVE passar sem `test.fail` (CA-1 e CA-2 são o que ele passa a provar: altura medida antes, durante e depois do selo, em 375, 768 e 1280 px).

## O que não deve mudar

- Texto "Atualizando..." e o anúncio "Atualizando painel" / "Painel atualizado".
- Selos de origem e calibração visíveis também com o cartão recolhido.
- Contraste do selo (K-450) e a ordem de foco do cabeçalho.
