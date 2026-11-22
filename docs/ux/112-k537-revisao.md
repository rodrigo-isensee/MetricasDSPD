---
contrato: 0
pedido: 112-prontos-e-recomendados
etapa: E1.247
agente: ux-designer
---

# Revisão de UX: K-537 (pedido 112, E1.228)

Branch `fix/112-k537-k539-selo-preferencias`, head 3ac327a9. Revisão pelo código e pelos testes, sem execução: todo item de acessibilidade é `lido`, nenhum é `medido`. Sem PR; este parecer não afirma CI verde (a suíte, e2e incluso, fica para o CI do PR). Referências: especificação `docs/ux/112-k536-selo-atualizando.md` (develop do back) e `docs/ux/112-k497-revisao.md`.

## Veredito

REVISTO na E1.237 (ver "Revalidação"): a aceitação da vaga fixa de 6,25 rem, dada na E1.228, está revogada; o selo passa a flutuar sobre a borda do cartão, sem vaga. Texto original da E1.228: aceito a vaga fixa de 6,25 rem (cerca de 100 px) ao lado do Recolher, em troca de nenhum salto do cabeçalho. Sem achado bloqueante. Não é escolha de produto que exija o dono: a posição do selo veio de revisão de UX e nenhuma decisão do dono é alterada; o custo é só de folga visual. A especificação do K-536 precisa de emenda (A1).

## Por que aceito (lido)

- O defeito original é o salto de conteúdo (CLS). O K-497 já o tinha como alvo e a revisão dele (A1, revalidação) previu que o selo na linha dos selos podia quebrar; a vaga elimina a causa (o grupo de botões não ganha linha nova ao atualizar), em vez de reservar altura.
- Custo: `CartaoMetrica.tsx:293` reserva `min-w-[6.25rem]` + `h-[1.375rem]` com o selo ausente. A folga vazia fica à esquerda do Recolher (somados 8 px do `gap-2`). Em 768 px e desktop há espaço de sobra; a 320 e 375 px a vaga pode empurrar Recolher e demais botões para a linha de baixo mesmo sem recarga. Isso é custo permanente, mas estável (a altura não muda com o estado), e é melhor que o salto pontual.
- Alternativa de menor custo, se o dono ou o QA acharem a folga estranha em telas largas: aplicar a vaga só abaixo de 768 px (`max-md:`), mantendo o selo em fluxo a partir de 768 px, onde a folga cobre os 100 px. Não recomendo agora: o e2e mede 0 px em 768 e 1280 px com a vaga, e a diferença não justifica um segundo regime.
- O selo continua sendo estado do cartão e não selo de dado (a escolha B da especificação do K-536).

## Revalidação (E1.237): decisão sobre a vaga, com a medida do QA

Entrada: parecer do QA E1.230 e bug K537-1 (`docs/qa/bugs/k537-1-vaga-linha-extra-botoes.md`), medidos por sonda: a vaga de 6,25 rem custa 32 px permanentes (uma linha de botões) em 1 cartão a 320 px, 1 por painel a 375 px (EI-FL3 de 284 para 316 px) e 9 cartões a 1280 px (O10, O7, O15, O18, O1, T1, T2, T4, T5), nos dois temas. A suposição da E1.228 ("em 768 px e desktop há espaço de sobra") estava errada: a grade deixa o cartão estreito mesmo em 1280 px. Aquela aceitação fica revogada; a emenda 1 abaixo (reserva em largura em todas as larguras) deixa de valer.

Comparação (hipótese: as 9 ocorrências em 1280 px são as que o dono vê no uso diário; não há dado de uso para pesar o contrário):

| Saída                                  | Custo                                                                                                                           | Benefício                                        | Veredito                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| Manter a vaga                          | 32 px permanentes em 9 cartões no desktop e 1 por painel no celular, para evitar um salto que só existe durante a recarga lenta | Sem salto                                        | Recusada: custo contínuo e frequente contra benefício pontual              |
| Vaga só abaixo de 768 px (`max-md:`)   | Salto de 32 px no desktop, só nos 9 cartões, durante a recarga; no celular o custo permanente de 1 linha por painel continua    | Sem salto no celular                             | Recusada: mantém o custo no celular e reabre o defeito do K-497 no desktop |
| **Selo sobreposto, sem ocupar espaço** | Nenhum espaço no fluxo; exige posição absoluta e cuidado com sobreposição e corte                                               | Sem salto e sem linha extra, em qualquer largura | **Escolhida**                                                              |

**Decisão (UX, não é escolha de produto):** o selo "Atualizando..." sai do grupo de botões e passa a flutuar sobre a borda superior do cartão, à direita (como uma etiqueta presa à borda), fora do fluxo. A vaga e o `span` vazio são removidos. Nenhuma decisão do dono é alterada: o selo continua sendo estado do cartão (escolha B do K-536), com o mesmo texto, tokens e `aria-hidden`.

O que o front precisa mudar (`CartaoMetrica.tsx`):

1. Remover o `span` vazio da vaga (`:293`) e o `min-w-[6.25rem]` do selo (`:288`); o selo deixa de ficar entre `acoes` e Recolher.
2. Dar `relative` ao contêiner do cartão (`:237`) e posicionar o selo com `absolute right-3 top-0 -translate-y-1/2` (`right-4` em `p-4`), `z-10`, `pointer-events-none`, fundo `bg-superficie` para a borda não passar por trás do texto, mantendo `border border-borda px-2 py-0.5 text-xs text-texto-2 whitespace-nowrap` e `aria-hidden="true"`. Metade da altura (cerca de 11 px) entra no cartão e fica abaixo do `p-3` (12 px): sem sobrepor o cabeçalho; conferir também `p-4`.
3. Conferir que nenhum ancestral do cartão corta o que passa da borda (`overflow-hidden` na grade, no painel ou no recolhimento); se cortar, usar `top-0` com `translate-y-0` e `-mt` zero, mantendo o selo inteiro dentro da borda, e levar o caso ao QA.
4. Em 320 px e zoom 200%, o selo não pode cobrir o código ou o título do cartão nem o botão Recolher: ele fica acima do conteúdo, na faixa da borda. O QA mede: altura do `header` igual com e sem o selo nos 9 cartões a 1280 px e nos cartões de 320 e 375 px (variação 0 px, e também igual à altura sem a vaga, ou seja, a linha extra some); axe com o selo de pé nos dois temas (contraste do selo sobre `bg-superficie`).
5. Testes: o CA-1 e o CA-2 do K-536 (variação 0 px) valem sem mudança de texto; o e2e do selo deixa de depender da vaga. Recolhido, o selo some como antes (`!recolhido`).

Risco aceito: a etiqueta sobre a borda é um elemento visual novo; é de baixa fidelidade ao padrão atual de selos (que ficam em linha). Se na revisão visual ela parecer deslocada, a reserva é voltar o selo ao fluxo sem vaga (aceitando o salto de 32 px só durante a recarga), e isso só com aval do dono.

## Revalidação (E1.247): o implementado segue a decisão da E1.237

Revisão pelo código e pelo e2e, sem execução: itens `lido`, nenhum `medido`; sem PR, o CI do head (e2e incluso) fica para o PR. Veredito: APROVADO pela UX, sem achado novo.

- Posição (lido): `CartaoMetrica.tsx:231-258`. Contêiner `relative`; selo filho direto dele, `absolute top-0 -translate-y-1/2`, `right-4` (`right-3` na variante compacta), fora do fluxo; vaga e `span` vazio removidos. Igual à decisão.
- Sobreposição (lido): metade da altura do selo (cerca de 11 px) entra no cartão e cabe no padding (12 px no compacto, 16 px no normal); o e2e (`:88-103`, `:320`) testa que o selo não intersecta código, título nem botões do `header`, e que o centro fica na borda (±1 px) e dentro da largura do cartão (`:335-336`).
- Corte (lido): nenhum `overflow-hidden` em ancestral do cartão; os que existem (`taticas.tsx`, `CartaoO2.tsx`, `CartaoT9.tsx`) são barras internas.
- Contraste do fundo (lido): `bg-superficie` + `text-texto-2` + `border-borda`, os tokens já medidos; o axe com o selo de pé segue em `:199-235`. Medição final é do QA.
- Foco e leitor de tela (lido): `aria-hidden="true"`, `pointer-events-none`, sem `tabIndex`; ordem de foco e a região `aria-live` única do painel como estavam; `aria-busy` mantido; some quando recolhido.
- Cobertura do e2e (lido): 12 casos (3 larguras × 4 painéis), cabeçalho com altura igual antes e durante.
- Ausência do O1 a 1280 px: aceitável. O O1 não reage ao filtro de equipe (limitação da fonte do cartão, não da interface), o critério exige 4 dos 5 listados (`minimo: 4`) e o O1 usa o mesmo componente, a mesma classe e a mesma variante dos outros quatro; o selo é medido se aparecer (`for (const c of comSelo)`). Sem perda de cobertura do desenho.

A3 e A4 ficam atendidos (lido). Resta A1 (emenda da especificação do K-536 no back), que não bloqueia.

## Foco, leitor de tela e contraste (lido)

- Foco: a vaga e o selo são `span` sem `tabIndex`, sem papel e sem handler; a ordem de foco do cabeçalho não muda (Nota, ações, tabela, Ocultar, Recolher). Nenhum alvo de toque novo.
- Leitor de tela: ambos os `span` são `aria-hidden="true"` (`:286` e `:293`); o anúncio segue na região `aria-live` única do `ContextoPainel` ("Atualizando painel" / "Painel atualizado") e o `aria-busy` do cartão fica (`:235`). A vaga vazia não é lida. Sem anúncio duplicado.
- Não depende só de cor: texto "Atualizando..." e borda. Movimento: o selo não anima; o trilho tem `motion-reduce:animate-none`.
- Contraste: o selo usa `text-xs text-texto-2` e `border-borda`, os tokens que o K-450 e o K-497 já mediram; só a posição mudou. O e2e `atualizando-contraste-k450.spec.ts:175-211` roda o axe com o selo de pé. A medição é do QA (`@axe`).
- Recolhido: o selo e a vaga somem (`!recolhido`); o estado vai no texto do resumo (`:155`), como antes.

## Emenda à especificação do K-536 (necessária)

A implementação diverge da especificação em três pontos, todos aceitos:

1. Reserva em largura (vaga fixa em todas as larguras), não em altura só a 375 px. A seção "Escolha: B, com A como reserva" e "Comportamento por largura" dizem "sem lacuna em 768 px e desktop"; passa a existir folga de cerca de 100 px também ali.
2. CA-1 e CA-2 falam em altura de 216 px (ou 246 fixos) a 375 px: trocar por "variação de 0 px do cabeçalho", sem valor absoluto, porque o valor depende do texto da base e do filtro.
3. Acrescentar 320 px e zoom 200% como larguras testadas (o spec já aceitava quebra de linha com altura igual).

O CA-3 ("linha única, mesma linha do Recolher") vale como está, com a ressalva do A2.

## Achados

- A1 (recomendado) docs/ux/112-k536-selo-atualizando.md:21 · a especificação do K-536 (no back) ainda descreve reserva em altura a 375 px e "sem lacuna" em 768 px; emendar para a vaga fixa de 6,25 rem em todas as larguras, CA-1 e CA-2 sem valor absoluto, mais 320 px e zoom 200%.
- A2 (recomendado) e2e/tests/atualizando-contraste-k450.spec.ts:167 · o CA-2 compara só a altura da linha do título depois do selo; o cabeçalho inteiro não é comparado porque o texto da base muda com o filtro. Aceitável, mas a linha do título só vale como prova se ela abrigar toda a quebra do grupo de botões; confirmar no CI a 320 px.
- A3 (recomendado) web/src/components/ui/CartaoMetrica.tsx:293 · medido pelo QA (K537-1): a vaga de 6,25 rem cria 32 px permanentes em 9 cartões a 1280 px e 1 por painel a 375 px. Remover a vaga e flutuar o selo sobre a borda superior (absolute, fora do fluxo), conforme "Revalidação (E1.237)".
- A4 (recomendado) web/src/components/ui/CartaoMetrica.tsx:237 · ao sobrepor o selo, conferir que nenhum ancestral corta o que passa da borda e que o selo não cobre título, código nem Recolher a 320 px e zoom 200%; o QA mede a altura do header igual com e sem o selo e roda o axe nos dois temas.
