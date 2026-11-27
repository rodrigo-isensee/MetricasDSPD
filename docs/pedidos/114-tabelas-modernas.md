# Pedido 114: tabelas mais modernas (linhas por página, ordenar por coluna, layout)

- **Modo:** discovery, depois implementar
- **Objetivo:** deixar as tabelas dos painéis mais modernas: a pessoa escolhe quantas linhas quer ver, reordena clicando no título da coluna, e o visual usa mais recursos de layout.
- **Clareza:** 2 confirmado; 1 no-protótipo; 1 técnico; 0 suposição; 1 pergunta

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
- E2.2 (react-frontend): lote L1 do plano 114: seletor Linhas visíveis no componente comum.
- E2.3 (tech-lead): code review do L1 das tabelas no head 352f959a.
- E2.4 (qa-engineer): QA do L1 das tabelas no head 352f959a.
- E2.5 (ux-designer): revisão de UX do L1 das tabelas no head 352f959a.
- E2.6 (react-frontend): L2 das tabelas, ordenar pelo título da coluna, na mesma branch do L1.
- E2.7 (tech-lead): code review do L2 das tabelas no head c924748.
- E2.8 (qa-engineer): QA do L2 das tabelas no head c924748.
- E2.9 (ux-designer): revisão de UX do L2 das tabelas no head c924748 (só leitura).
- E2.10 (software-architect): conferência do contrato do L2 (seção 8 do plano) e conta do F6 para o L3 (folga de 3,33 KB, abaixo dos 8 KB em que o plano manda parar).
- E2.11 (react-frontend): L3 das tabelas, visual moderno, na mesma branch do L1 e do L2, com os recomendados baratos do L2.
- E2.12 (tech-lead): code review do L3 das tabelas no head b7c50a6.
- E2.13 (qa-engineer): QA do L3 das tabelas no head b7c50a6.
- E2.14 (ux-designer): revisão de UX do L3 das tabelas no head b7c50a6 (só leitura).
- E2.15 (react-frontend): L4a das tabelas, Operacional, sem mexer nas tabelas com limite (P1 aberta), com os recomendados baratos do L3.
- E2.16 (tech-lead): code review do L4a das tabelas no head 37768c6.
- E2.17 (qa-engineer): QA do L4a das tabelas no head 37768c6.
- E2.18 (ux-designer): revisão de UX do L4a das tabelas no head 37768c6 (só leitura).
- E2.19 (react-frontend): volta do lote do front das tabelas L1 (dois testes do Apontamento vermelhos na junção com a develop do front).

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 08:02): Dono 26/11 08:05 na sessão; cartão K-652 → "as tabelas deveriam ser mais modernas permitir escolher quantas linhas a pessoa quer ver, permitir reordenar ao clicar nas colunas, peca ao ux que faca melhorias para deixar o layout mais moderno usando mais recursos." · cartão: E1
PERGUNTA AO DONO (2026-11-26 08:07): tipo=afrouxa-regra → "P-114-1: nas 4 tabelas que mostram pessoas (Apontamento), como fica a ordenação? 1a) [recomendada] [reversível] ordem por nome; só as colunas Pessoa e Dia ordenam, as de valor não ordenam nem têm barra; custo: nenhum a mais. 1b) todas as colunas ordenam, inclusive horas; custo: vira ranking por pessoa, o que a regra do sistema proíbe."
DECISÃO DO DONO (2026-11-26 08:25): P-114-1, dono 26/11 via assistente 08:24, ciente de que afrouxa a regra de não ranquear pessoas. Aplicação pelo time dentro do CLAUDE.md (ranking individual não pode ser a visão principal): nas 4 tabelas com pessoa a ordem padrão segue por nome; ordenar por horas só por clique da pessoa, sem barra na célula, sem número de posição e sem destaque de primeiro ou último → "1b, todas as colunas" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 09:41): Validação do protótipo 114-tabelas, dono 26/11 via assistente 09:41: aprovado com o aviso Ordem escolhida por você; ela não mede desempenho (CA-16) → "3a Aprovo com aviso" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 15:22): tipo=contradicao → "P-114-P1: nas 7 tabelas que hoje mostram 5 linhas e um botão Expandir (decisão sua do pedido 110), o seletor de linhas novo 1a) substitui o Expandir, abrindo com 10 linhas como as outras (recomendado, tudo igual); 1b) essas 7 ficam com o Expandir como estão"
DECISÃO DO DONO (2026-11-26 16:45): P-114-P1, dono 26/11 via assistente: o seletor de linhas novo substitui o Expandir nas 7 tabelas, abrindo com 10 linhas como as outras (muda a decisão E2.284 do pedido 110); entra nos lotes L4 de cada painel, a começar por Bloqueados e O2 do Operacional → "1a" · atributos: confere=seguro; forge=0.47.18

## Histórico
- 2026-11-26 08:05: pedido aberto pela ordem do dono; cartão K-652; E1.1 (ux-designer) a disparar.
- 2026-11-26 08:03: brief selado docs/briefs/114-tabelas-modernas-ux-designer-1.md 9910102f21a51d183aa1cd57ec821b9aaad0cc26dd78ff7227bed8481708aba9
- 2026-11-26 08:06: E1.1 entregue (ux-designer): especificação docs/ux/114-tabelas-modernas.md (CA-1 a CA-13) e protótipo docs/ux/prototipos/114-tabelas/index.html; cerca de 50 usos do TabelaDados e 9 tabelas manuais; 4 tabelas com pessoa (Apontamento: Diário, Matriz, Capacidade e Qualidade por pessoa). Linhas 5/10/25/50/Todas, ordenação por título com aria-sort, amostra pequena sempre no fim, zebra, hover, números à direita, barra na célula só sem pessoa; sem biblioteca externa (ADR 0003). P-114-1 ao dono. Abertas de menor peso (o time decide): não guardar a escolha de linhas entre visitas; densidade compacta depois.
- 2026-11-26 08:59: brief selado docs/briefs/114-tabelas-modernas-ux-designer-2.md b0a6d05224f4532491c64b02733e7c1e23691ec1ed13596866290aafb3f272d8
- 2026-11-26 09:00: E1.2 entregue: especificação e protótipo pela decisão 1b (abre por nome, todas as colunas ordenam, sem barra, posição ou destaque; CA-9, CA-14 a CA-16); linhas não guardadas entre visitas, densidade compacta depois. Aviso Ordem escolhida por você; ela não mede desempenho (CA-16) vai com a validação do protótipo ao dono.
- 2026-11-26 10:01: brief selado docs/briefs/114-tabelas-modernas-tech-lead-1.md 843583876bf59c80c470affaa58e3107909d1db5234939208dd3ff063055b224
- 2026-11-26 10:08: E2.1 plano entregue (docs/architecture/114-tabelas-modernas.md): 12 lotes (L1 linhas, L2 ordenação, L3 visual, L4a a L4f por painel, L5a a L5c tabelas manuais), 2 a 7 arquivos cada, classe N com review, QA e UX; L1 depois do K-651 na develop; sem biblioteca nova, +3 KB gzip em L1 a L3. Decisões do time: P2 AP-MATRIZ ordena (lista das 4 tabelas com pessoa do inventário); P3 a ordem escolhida continua ao trocar filtro na mesma visita. P1 (nas 7 tabelas com limite e Expandir, o seletor substitui o Expandir? toca a decisão E2.284 do pedido 110) vai ao dono antes do L1.
- 2026-11-26 11:58: brief selado docs/briefs/114-tabelas-modernas-react-frontend-1.md 14180cbd7ecbbfe010794fc0d99430e85e9437368f95116befcd4ba9854c7913
- 2026-11-26 12:40: E2.2 L1 entregue (front-114-l1, sem commit): SeletorLinhas (5, 10, 25, 50, Todas) e rodapé Mostrando N de T, abre com 10, some com 5 ou menos, não aparece com limite, linhasVisiveis fixo nem ordemFixa; docs/tecnica/tabela-dados.md; suíte web 2642 verde; tamanho F6 sem mudança mensurável. P1 da UX (o seletor substitui o Expandir nas 7 tabelas com limite?) segue aberta, decide no L4.
- 2026-11-26 13:03: brief selado docs/briefs/114-tabelas-modernas-tech-lead-2.md 74e0a964a7aa7fc277b1f7996813acfa5ffe4ae0f2a0ce59771ed83e6ae2ecb0
- 2026-11-26 13:03: brief selado docs/briefs/114-tabelas-modernas-qa-engineer-1.md 00094bda76e4fc4470dbaf27e88320f1e6eddf193b962beabe2ea7357bcf684d
- 2026-11-26 13:03: brief selado docs/briefs/114-tabelas-modernas-ux-designer-3.md 496051c12153e90c768ec6f1e40dc544f7fb9041f7e4858e96649daa38136a6a
- 2026-11-26 13:06: E2.5 UX do L1 aprovada sem bloqueante (rótulo, opções, rodapé, some com 5 ou menos, 375 px). Recomendados: A1 posição do seletor abaixo da tabela contra a barra acima do protótipo; A2 anúncio da mudança (aria-live); A3 aria-controls; A4 padrão 10 com altura fixa em vez de alturaParaLinhas(10). Entram na volta se review ou QA trouxerem bloqueante; senão, cartão.
- 2026-11-26 13:12: E2.3 review do L1 aprovado (98 linhas, F6 sem mudança, 7 de 9 mutantes mortos). Recomendados: A1 e A2 testes do aria-describedby e do Math.min; A3 26 das 34 tabelas ganham o seletor antes do L4, inclusive séries e matrizes (CA-13): DECISÃO DO TIME, o L1 só sobe à homolog junto do L4 que marca ordemFixa, ou junto do lote que corrige isso; A4 a folga do F6 na develop é 3,33 KB (não 13,24): o arquiteto refaz o teto antes do L2. Falta o QA E2.4.
- 2026-11-26 13:15: E2.4 QA do L1 aprovado (CA-1 a CA-3 numa página real, teclado, axe 0 violações em 5 rotas; A1 e A2 recomendados). L1 aprovado em review, QA e UX; commit dos pareceres; sobe à homolog só junto do L4 (DECISÃO DO TIME do review A3).
- 2026-11-26 14:46: brief selado docs/briefs/114-tabelas-modernas-react-frontend-3.md bbd6f803f37b2ffb7f8052a92c49cd5b65515cf1c819382034cbd6d8977bae7d
- 2026-11-26 14:46: E2.6 L2 (ordenar pelo título) disparado na mesma branch do L1 (corte por arquivo), com os recomendados baratos do L1 no mesmo arquivo. L1 e L2 sobem juntos com o L4; o L4 depende da P1 (seletor substitui o Expandir?), ainda não perguntada.
- 2026-11-26 14:47: Linha Depende de (K-625 e K-651) retirada: os dois já estão na develop e na homolog, e a ferramenta lia como bloqueio falso. O review E2.3 do L1 existe (aprovado 13:12, parecer na worktree). L2 redisparado.
- 2026-11-26 14:48: brief selado docs/briefs/114-tabelas-modernas-react-frontend-5.md 956370250b2966a1032e7844639abe99832e970be8f6810c12a72d57f35208f1
- 2026-11-26 14:53: brief selado docs/briefs/114-tabelas-modernas-software-architect-1.md 81e0d5777501a24f4d0cbb5ab8a10ad8fd7b2c79a64a0798b44e4310bf4c16be
- 2026-11-26 14:53: brief selado docs/briefs/114-tabelas-modernas-tech-lead-3.md 3d7e35f98b355e7af61feb9130c7a48eed5102334a4b53a5bbffe2d71c85adf3
- 2026-11-26 14:54: brief selado docs/briefs/114-tabelas-modernas-qa-engineer-2.md 3fb454425c24163966c796c58c9bc3ad961053bac8ef8ee5e44cbc567dacb148
- 2026-11-26 14:54: brief selado docs/briefs/114-tabelas-modernas-ux-designer-4.md ea5b9b446dac591118772b02d745ea375e95d4b23d999a7d891d548fda2408e2
- 2026-11-26 14:55: E2.9 UX do L2 aprovada sem bloqueante; recomendados A1 aviso no anúncio do leitor de tela, A2 aria-label do botão, A3 teste do sufixo do rodapé, A4 ordem ativa se a coluna sair. Aguarda review E2.7, QA E2.8 e arquiteto E2.10.
- 2026-11-26 14:56: E2.8 QA do L2 aprovado (c924748), 0 bugs; 4 de 4 mutantes mortos; recomendados A1 teste nomeado de CA-14, A2 teste do rodapé ordenada por X (coincide com UX A3). Axe no navegador fica para quando uma tabela declarar ordenar (L4).
- 2026-11-26 14:56: E2.10 arquiteto: contrato do L2 confere com a seção 3; o chunk ui não entra no F6 (só no F7), então o L3 cabe sem corte nem pergunta ao dono. Regra nova L3 a L5: F6 sem variação, chunk ui até 16,5 KB no fim do L3, L3 não toca módulos do carregamento inicial. A1 recomendado (coluna numérica com texto formatado cai no fim) vai ao L4; A2 a folga do F6 caiu de 13,24 para 3,33 KB por outras entregas: cartão K-678. Para a retro: briefs de UX e arquiteto ainda trazem PQ com test -e, que eles não rodam.
- 2026-11-26 15:01: E2.7 review do L2 aprovado (c924748): 202 linhas de código, PR L1 mais L2 com 296, teto aceito com a marca no PR; 7 de 11 mutantes mortos, 2 equivalentes; recomendados A1 célula vazia numérica ordena como 0, A2 data deve ser ISO, A3 teste do sufixo do rodapé. L2 aprovado nos três portões e no arquiteto. E2.11 L3 disparado na mesma branch com os recomendados baratos do L2.
- 2026-11-26 15:01: brief selado docs/briefs/114-tabelas-modernas-react-frontend-6.md de4673896040552397c59079210d507fb7f66c3205b69d90efb8b6c1b34bbc9f
- 2026-11-26 15:12: E2.11 L3 entregue (b7c50a6): zebra, destaque, tabular-nums, estado vazio com orientação, BarraCelula sem barra em comPessoa (CA-15 com teste), recomendados do L2; F6 sem variação, chunk ui 15,02 KB (teto 16,5). Achado do autor: o L2 não construía com tsc -b (TS1294), corrigido no L3; o review deve rodar pnpm run typecheck.
- 2026-11-26 15:13: brief selado docs/briefs/114-tabelas-modernas-tech-lead-4.md a98897a1bbe50dc6d1eed36ba8ce49cd89f7bcf97a9d77ee84a23f9ce589ec22
- 2026-11-26 15:13: brief selado docs/briefs/114-tabelas-modernas-qa-engineer-3.md ae051ea2ffaac1cd8f49b5cee758526fe5020bdd553e2d519a42a89303730709
- 2026-11-26 15:13: brief selado docs/briefs/114-tabelas-modernas-ux-designer-5.md 2f5645ff51e9ed351986a3714b34079ddab4a7935884383662f3e9114ff52567
- 2026-11-26 15:14: E2.14 UX do L3 aprovada sem bloqueante; recomendados A1 barra à esquerda do número desalinha (largura mínima no número), A2 estado vazio em duas linhas e vazio próprio onde não há período ou filtro: vão ao L4 (mesmo arquivo e mesmo agente).
- 2026-11-26 15:18: E2.13 QA do L3 aprovado (b7c50a6): CA-15, CA-14, CA-10, chip e barra cobertos; contraste calculado acima do mínimo; recomendado A1 teste do valor zero sem barra (vai ao L4). Página real só no L4 (nenhuma tabela usa barra ainda). K-663 servidor em fb4f289cb: portões E18.429 a E18.431 disparados.
- 2026-11-26 15:22: E2.12 review do L3 aprovado (cerca de 85 linhas); recomendados A1 escala da barra inclui amostra insuficiente, A2 aviso do eslint. L3 aprovado nos três portões. L4a disparado sem mexer nas tabelas com limite: a P1 (seletor substitui o Expandir) muda decisão antiga do dono (110 E2.284) e vai à fila de perguntas.
- 2026-11-26 15:23: brief selado docs/briefs/114-tabelas-modernas-react-frontend-7.md e663746522035a268a6540c2d4e32ac56df978989b7f79784e13a917a6f47279
- 2026-11-26 15:44: brief selado docs/briefs/114-tabelas-modernas-tech-lead-5.md a999dde2596afacf851e9b222f7698c3d8a6e3af497b34463947fa62253259e0
- 2026-11-26 15:44: brief selado docs/briefs/114-tabelas-modernas-qa-engineer-4.md a80e318d90fab6e38952508232cc9fe1ae01e0b37e3e64a8473c994a88f78bc1
- 2026-11-26 15:44: brief selado docs/briefs/114-tabelas-modernas-ux-designer-6.md 51dbfb05d7817337f405ac9f592b2d35e4be122f74e95a3c26fb32fda16c244e
- 2026-11-26 15:44: E2.15 L4a entregue (37768c6): O3 e O7 ordenam com barra, O9 e SerieMensal com ordemFixa, Bloqueados e O2 intocados (P1 aberta), recomendados do L3 incluídos; F6 sem variação. Portões E2.16 a E2.18 disparados.
- 2026-11-26 15:52: E2.16 review do L4a aprovado (37768c6), sem achados, cerca de 90 linhas; tamanho conferido no CI do PR do lote. Aguarda QA E2.17.
- 2026-11-26 16:12: E2.17 QA do L4a aprovado (37768c6), 0 bugs; recomendados A1 teste da ordemFixa do O9 e da SerieMensal, A2 teste da barra de Saiu no O7 (vão ao L4b, mesmo agente). L1 a L4a aprovados nos três portões; DECISÃO DO TIME: sobem juntos agora (o L4a já mostra as tabelas novas no Operacional), o resto do L4 segue em lotes seguintes. Commit dos pareceres, MR e lote pedidos ao assistente.
- 2026-11-26 16:47: P-114-P1 = 1a do dono: o seletor substitui o Expandir nas 7 tabelas; entra nos lotes L4 de cada painel (Bloqueados e O2 do Operacional num L4a2).
- 2026-11-26 22:00: brief selado docs/briefs/114-tabelas-modernas-react-frontend-10.md b322d923605724b8a5b5172e7f5beb33f6f96763bce20ae5a9accfe04af32493
- 2026-11-26 22:01: Lote do front das tabelas (L1 sobre a develop 0ac6217) vermelho: dez-maiores.test.tsx (CA-35) e sem-projeto-fixo.test.tsx (K-341) com mais de uma região role=status; e2e IF-C-sustentacao 13 e 14 é carga conhecida. Volta E2.19 ao react-frontend.
