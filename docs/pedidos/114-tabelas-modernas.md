# Pedido 114: tabelas mais modernas (linhas por página, ordenar por coluna, layout)

- **Modo:** discovery, depois implementar
- **Objetivo:** deixar as tabelas dos painéis mais modernas: a pessoa escolhe quantas linhas quer ver, reordena clicando no título da coluna, e o visual usa mais recursos de layout.
- **Clareza:** 2 confirmado; 1 no-protótipo; 1 técnico; 0 suposição; 1 pergunta
- **Depende de:** K-625 (rolagem interna das tabelas, na develop do front) e K-651 (10 linhas no card de apontamentos dia a dia, pedido 113), que viram o ponto de partida.

ORDEM DO DONO (2026-11-26 08:05): "as tabelas deveriam ser mais modernas permitir escolher quantas linhas a pessoa quer ver, permitir reordenar ao clicar nas colunas, peca ao ux que faca melhorias para deixar o layout mais moderno usando mais recursos."

## Escopo
- E1. Escolher quantas linhas ver em cada tabela longa (com um padrão de 10, como o K-651) · `confirmado`
- E2. Reordenar ao clicar no título da coluna (crescente, decrescente), com teclado e leitor de tela · `confirmado`
- E3. Layout mais moderno das tabelas, proposto pelo UX com protótipo para o dono validar · `no-protótipo`
- E4. Um componente comum de tabela para todos os painéis, sem tabela com comportamento próprio · `técnico`

## Fora do escopo
- Ranking individual como visão principal, meta por pessoa ou comparação entre times (regra inviolável do CLAUDE.md). PERGUNTA: P-114-1 (ordenar por coluna em tabela que tem pessoa).
- Misturar BusinessMap e Acelerato numa mesma tabela.

## Critério de pronto
- O dono valida o protótipo antes do código (`no-protótipo`).
- Todas as tabelas longas usam o componente comum, com escolha de linhas, ordenação acessível e rolagem interna.

## Etapas
- E1.1 (ux-designer): discovery das tabelas: inventário das tabelas dos painéis, proposta de layout moderno, escolha de linhas por página e ordenação por coluna, protótipo para o dono validar; respeita a regra de não ranking individual.
- E1.2 (ux-designer): ajuste da especificação e do protótipo pela decisão 1b do dono (P-114-1), com as condições do time.
- E2.1 (tech-lead): plano técnico e lotes das tabelas modernas a partir do protótipo aprovado, com classe e portões.

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 08:02): Dono 26/11 08:05 na sessão; cartão K-652 → "as tabelas deveriam ser mais modernas permitir escolher quantas linhas a pessoa quer ver, permitir reordenar ao clicar nas colunas, peca ao ux que faca melhorias para deixar o layout mais moderno usando mais recursos." · cartão: E1
PERGUNTA AO DONO (2026-11-26 08:07): tipo=afrouxa-regra → "P-114-1: nas 4 tabelas que mostram pessoas (Apontamento), como fica a ordenação? 1a) [recomendada] [reversível] ordem por nome; só as colunas Pessoa e Dia ordenam, as de valor não ordenam nem têm barra; custo: nenhum a mais. 1b) todas as colunas ordenam, inclusive horas; custo: vira ranking por pessoa, o que a regra do sistema proíbe."
DECISÃO DO DONO (2026-11-26 08:25): P-114-1, dono 26/11 via assistente 08:24, ciente de que afrouxa a regra de não ranquear pessoas. Aplicação pelo time dentro do CLAUDE.md (ranking individual não pode ser a visão principal): nas 4 tabelas com pessoa a ordem padrão segue por nome; ordenar por horas só por clique da pessoa, sem barra na célula, sem número de posição e sem destaque de primeiro ou último → "1b, todas as colunas" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 09:41): Validação do protótipo 114-tabelas, dono 26/11 via assistente 09:41: aprovado com o aviso Ordem escolhida por você; ela não mede desempenho (CA-16) → "3a Aprovo com aviso" · atributos: confere=seguro; forge=0.47.18

## Histórico
- 2026-11-26 08:05: pedido aberto pela ordem do dono; cartão K-652; E1.1 (ux-designer) a disparar.
- 2026-11-26 08:03: brief selado docs/briefs/114-tabelas-modernas-ux-designer-1.md 9910102f21a51d183aa1cd57ec821b9aaad0cc26dd78ff7227bed8481708aba9
- 2026-11-26 08:06: E1.1 entregue (ux-designer): especificação docs/ux/114-tabelas-modernas.md (CA-1 a CA-13) e protótipo docs/ux/prototipos/114-tabelas/index.html; cerca de 50 usos do TabelaDados e 9 tabelas manuais; 4 tabelas com pessoa (Apontamento: Diário, Matriz, Capacidade e Qualidade por pessoa). Linhas 5/10/25/50/Todas, ordenação por título com aria-sort, amostra pequena sempre no fim, zebra, hover, números à direita, barra na célula só sem pessoa; sem biblioteca externa (ADR 0003). P-114-1 ao dono. Abertas de menor peso (o time decide): não guardar a escolha de linhas entre visitas; densidade compacta depois.
- 2026-11-26 08:59: brief selado docs/briefs/114-tabelas-modernas-ux-designer-2.md b0a6d05224f4532491c64b02733e7c1e23691ec1ed13596866290aafb3f272d8
- 2026-11-26 09:00: E1.2 entregue: especificação e protótipo pela decisão 1b (abre por nome, todas as colunas ordenam, sem barra, posição ou destaque; CA-9, CA-14 a CA-16); linhas não guardadas entre visitas, densidade compacta depois. Aviso Ordem escolhida por você; ela não mede desempenho (CA-16) vai com a validação do protótipo ao dono.
- 2026-11-26 10:01: brief selado docs/briefs/114-tabelas-modernas-tech-lead-1.md 843583876bf59c80c470affaa58e3107909d1db5234939208dd3ff063055b224
- 2026-11-26 10:08: E2.1 plano entregue (docs/architecture/114-tabelas-modernas.md): 12 lotes (L1 linhas, L2 ordenação, L3 visual, L4a a L4f por painel, L5a a L5c tabelas manuais), 2 a 7 arquivos cada, classe N com review, QA e UX; L1 depois do K-651 na develop; sem biblioteca nova, +3 KB gzip em L1 a L3. Decisões do time: P2 AP-MATRIZ ordena (lista das 4 tabelas com pessoa do inventário); P3 a ordem escolhida continua ao trocar filtro na mesma visita. P1 (nas 7 tabelas com limite e Expandir, o seletor substitui o Expandir? toca a decisão E2.284 do pedido 110) vai ao dono antes do L1.
