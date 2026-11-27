# Pedido 117: em Preferências, escolher quais métricas ficam exibidas e quais vão para Métricas complementares

- **Modo:** discovery, depois implementar
- **Objetivo:** na aba Preferências, além de ligar e desligar métricas (ativas), a pessoa escolhe para cada métrica ativa se ela fica exibida no painel ou vai para o bloco recolhido Métricas complementares.
- **Clareza:** 1 confirmado; 1 suposição; 0 perguntas

## Escopo
- E1. Para cada métrica ativa, escolha entre exibida no painel e em Métricas complementares, na aba Preferências · `confirmado`
- E2. Onde a escolha fica guardada (por navegador, por pessoa ou para todos) e o padrão de cada métrica · `suposição`

## Fora do escopo
- Mudar cálculo de métrica.

## Critério de pronto
- Uma métrica marcada como complementar sai do painel e aparece no bloco Métricas complementares; desmarcada, volta ao painel.

## Etapas
- E1.1 (ux-designer): discovery da escolha exibida x complementar em Preferências: o que existe hoje (métricas ativas, bloco Métricas complementares), proposta e protótipo para o dono validar; perguntas ao dono se houver.
- E1.2 (software-architect): desenho da marcação para todos (painel ou Métricas complementares) guardada no servidor, pela decisão P-117-1, com o ajuste mínimo da especificação de UX.
- E1.3 (security-engineer): modelo de ameaças da escrita da marcação com código de edição (S1 a S6 do desenho), antes do código da rota.
- E1.4 (tech-lead): review do desenho 117 e classe dos lotes.
- E1.5 (software-architect): volta do desenho 117 pelo review E1.4 (A1 a A6) e pela segurança E1.3 (S1 a S6 ajustados), mais a ADR nova da exceção.
- E1.6 (tech-lead): revalida o review do desenho 117 pela volta E1.5 e a ADR 0040.
- E2.1 (node-backend): lote B1 do desenho 117: contrato da marcação de exibição e lugarEfetivo.
- E2.2 (node-backend): volta do B1 do 117: lint que barrou o envio (no-unnecessary-condition em exibicao.ts:28).
- E2.3 (tech-lead): code review do B1 do 117 no head 57bafb58.
- E2.4 (qa-engineer): QA do B1 do 117 no head 57bafb58.
- E2.5 (node-backend): volta única do B1 do 117 (versão 0.8.0, changelog, testes do QA e do review).
- E2.6 (tech-lead): revalida o review do B1 do 117 pela volta E2.5 (306c095ad).
- E2.7 (qa-engineer): revalida o QA do B1 do 117 pela volta E2.5 (306c095ad).
- E2.8 (node-backend): lote B2 do desenho 117, C4 pela marcação.
- E2.9 (tech-lead): code review do B2 do 117 no head e07f5a8ad, e o PR de documentação da Emenda C4 na ADR 0003 (A17) antes do merge do B2.
- E2.10 (qa-engineer): QA do B2 do 117 no head e07f5a8ad, com a leitura de C4 refeita com a máquina ociosa.
- E2.11 (software-architect): revisa o texto da Emenda C4 na ADR 0003 escrito pelo tech-lead no E2.9 (ADR 0040, Decisão 7: o texto é do arquiteto), antes do PR de documentação.
- E2.12 (node-backend): K-701, diagnóstico de desempenho.test.ts e preparar-versao.pg que falharam sob carga num PR só de documentação.
- E2.13 (tech-lead): review do K-701.
- E2.14 (qa-engineer): QA do K-701.

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 11:47): Dono 26/11 ~11:50 via assistente; cartão K-665 → "preciso poder escolher na aba preferencias alem das metricas ativas quais ficam exibidas e quais vao para o escondido em metricas complementares" · cartão: E1
PERGUNTA AO DONO (2026-11-26 11:51): tipo=nenhuma-serve → "P-117-1: aprova o protótipo das Preferências e onde a escolha vale? 1a) [recomendada] [reversível] aprovo; vale por pessoa no navegador dela, como hoje; padrão de cada métrica é o de hoje e mover só muda o lugar na tela, sem mudar alerta ou meta; custo: pequeno. 1b) aprovo, mas a escolha vale para todos (o dono define e todos veem igual); custo: médio, precisa guardar no servidor. 1c) quero mudar algo no protótipo; custo: uma volta da UX."
DECISÃO DO DONO (2026-11-26 12:24): P-117-1, dono 26/11 via assistente 12:23: protótipo não aprovado; quer só uma marcação simples por métrica na aba Preferências: aparece no painel (padrão) ou fica escondida dentro de Métricas complementares; vale para todos (definida uma vez, guardada no servidor); sem seletor por pessoa, sem etiqueta Escolha sua → "Nao e isso, eu quero so poder marcar aparecendo padrao ou escondido dentro das complementares isso para todos." · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 12:42): P-117-4, dono 26/11 via assistente 12:41: quem tiver um código de edição muda direto na aba Preferências (exceção à ADR 0008 com proteção de segurança, requisitos S1 a S6 do desenho); com as recomendações das menores: P-117-3 = a (a marcação começa igual ao painel de hoje), P-117-2 = a (mover só muda o lugar, sem mudar alerta ou meta), Percepção de valor fora → "4b Codigo de edicao" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 14:09): recibo confirmado: "Nao e isso, eu quero so poder marcar aparecendo padrao ou escondido dentro das complementares isso para todos." (o dono reafirmou o escopo do pedido em 26/11 12:23, P-117-1) · atributos: confere=seguro; forge=0.47.18

## Histórico
- 2026-11-26 11:46: pedido aberto pela ordem do dono; cartão K-665; E1.1 (ux-designer) a disparar.
- 2026-11-26 11:48: brief selado docs/briefs/117-preferencias-exibidas-ux-designer-1.md dae33e2758910da580e5ec5d48287fffe8db1af554e22a7bd977d12c166f8164
- 2026-11-26 11:51: E1.1 entregue (docs/ux/117-preferencias-exibidas.md, CA-1 a CA-20, protótipo docs/ux/prototipos/117-preferencias/): hoje a escolha fica no navegador (localStorage, só os ocultos); proposta: em cada métrica, a caixa ligada mais o seletor Onde aparece (No painel ou Em Métricas complementares), padrão do catálogo, etiqueta Escolha sua, Restaurar padrão e Desfazer. Perguntas ao dono: validação e P1 (por pessoa ou para todos); P2 e P3 com recomendação. Ponto ao arquiteto: o núcleo é montado à mão em cada página.
- 2026-11-26 12:24: brief selado docs/briefs/117-preferencias-exibidas-software-architect-1.md 8b0140f705777f8ca4996a04c9daf43267abaf0e3343d495d69e76017f026367
- 2026-11-26 12:33: E1.2 desenho entregue (docs/architecture/117-preferencias-exibidas.md, proposta): ligar e desligar segue pessoal no navegador; o lugar (painel ou Métricas complementares) vira marcação para todos no servidor (tabela core.cfg_exibicao_versao só de inserção, leitura pelo dspd_api; escrita por papel próprio), lugarEfetivo no contrato, GET e PUT /exibicao, núcleo montado por registro; lotes B1 a B3b e F1 a F8; risco de desempenho C4 da ADR 0003. Spec de UX simplificada (uma caixa por métrica, CA-1 a CA-12). Ao dono: P-117-4 (quem pode mudar; B afrouxa a ADR 0008), P-117-3 e P-117-2 com recomendação. DECISÃO DO TIME: P-117-5, o protótipo antigo fica na pasta marcado como não aprovado.
- 2026-11-26 12:42: brief selado docs/briefs/117-preferencias-exibidas-security-engineer-1.md 77344dc30cbce4bc23fcc303abfe940a9f49a6169f1a0a6e4476eb33682a8650
- 2026-11-26 12:42: brief selado docs/briefs/117-preferencias-exibidas-tech-lead-1.md 7c787eb915dc3af13461bea5d62bce2d3f1b19a9b140050fe733cb3fcf53495c
- 2026-11-26 12:48: E1.3 segurança aprovada com 7 recomendados de desenho: S1 código gerado de 128 bits por ambiente e cabeçalho redigido no log; S2 as duas variáveis ou nenhuma; S3 mesma origem, testes de CORS e 415; S4 corpo acima de 16 KiB dá 413; S5 trocado por limite global (10 erros em 15 min, 429; 60 gravações por hora); S6 revisao_base única com ON CONFLICT (409); papel só insere conteudo e revisao_base, CHECK de tamanho, escrita só em HTTPS ou loopback, roteiro de rotação. Portões: B3b com CA-S1 a CA-S10 e review de segurança no head final; F8 com o código só na memória da aba (CA-S11). Cartão ao devops: CSP no nginx do web.
- 2026-11-26 12:50: brief selado docs/briefs/117-preferencias-exibidas-software-architect-2.md ac73bcc4a662016dd3d5ed14d9950b7054af77519108b76862a74c240bdce7d1
- 2026-11-26 12:50: E1.4 review do desenho reprovado até A1 a A6 (trava de gravação simultânea, painel enquanto o GET não volta, papel em migração e B3b cortado, risco C4, ADR nova no lugar da 0008, cortes F7 e F8); classes N, C para B3a e B3b, F8b com segurança. DECISÃO DO TIME sobre o A4: o limite de 300 ms fica e a CI mede com marcação real; sem afrouxar a ADR 0003, não vai ao dono. E1.5 volta do arquiteto.
- 2026-11-26 12:58: brief selado docs/briefs/117-preferencias-exibidas-tech-lead-2.md fbd84f15075075a366a39b19663329d1485fa6a4d1d4a7a1ed0b5a1bf9ce53fe
- 2026-11-26 13:05: brief selado docs/briefs/117-preferencias-exibidas-node-backend-1.md 1962585afef05d8de46d9550d75673045052a2efc43c8a45800d79da78f0fe9c
- 2026-11-26 13:05: E1.6 revalidação do desenho aprovada: A1 a A6 resolvidos, segurança no desenho (S1 a S10), ADR 0040 proposta, B1 pode começar. Recomendados A13 a A17 (B3a cortar em B3a-1 e B3a-2; B3b-2 medir o teto; PR de documentação da ADR 0040 antes do merge do B2). E2.1 B1 (node-backend) disparado.
- 2026-11-26 13:09: E2.1 B1 entregue: exibicao.ts (LUGARES, marcacaoExibicaoSchema estrito na escrita, corpo do PUT, MARCACAO_PADRAO, lerMarcacaoExibicao tolerante, lugarEfetivo único), 15 casos; contratos 465 testes; versão 0.7.0 sem mudança. fila2327: commit; review e QA no sha.
- 2026-11-26 13:12: brief selado docs/briefs/117-preferencias-exibidas-node-backend-2.md 65c9b689f1a7da2c8434eea96f38f2513b86cfa592fa1e5874ea452ce5cb8b21
- 2026-11-26 13:14: E2.2 lint do B1 corrigido (57bafb589: Object.keys(valor.lugar), sem eslint-disable, mesmo comportamento; 465 testes). fila2327b: push; review e QA do B1 no sha.
- 2026-11-26 13:26: brief selado docs/briefs/117-preferencias-exibidas-tech-lead-3.md 4b6d38eb5be833e50541860b7235bb39e9104c2913c20a39ccc565cfc9f83c59
- 2026-11-26 13:26: brief selado docs/briefs/117-preferencias-exibidas-qa-engineer-1.md 2b1a7e5a8dbd4943b6ada24ba1a47ca9b76a4e1431a5640029115d203567aa32
- 2026-11-26 13:29: E2.4 QA do B1 reprovado só por testes (código conforme): A1 percepcao na leitura não exercida, A2 lugar desconhecido com asserção fraca, A3 leitura com revisao inválida sem teste (bloqueantes); A4 recomendado. Volta única ao autor quando o review E2.3 sair.
- 2026-11-26 13:34: brief selado docs/briefs/117-preferencias-exibidas-node-backend-3.md d7ce5c32a8d4ec3898fb37f0c9c1cbf40640e248077cafbe91c7b96b81749edc
- 2026-11-26 13:35: E2.3 review do B1 reprovado: A1 a trava de versão reprova (contratos mudaram depois da 0.7.0 publicada; subir a 0.8.0 e gravar o changelog); código conforme. A2 e A3 recomendados. E2.5 volta única (node-backend) com review A1 a A3 e QA A1 a A4. Melhoria vista: a trava de versão não roda no pronto nem na CI (cartão ao devops ou contribuição).
- 2026-11-26 14:10: brief selado docs/briefs/117-preferencias-exibidas-tech-lead-6.md be8660854e1380df18b3257656845bcdd6fde82510baf5eed56e0ef1e78a111f
- 2026-11-26 14:10: brief selado docs/briefs/117-preferencias-exibidas-qa-engineer-4.md 5dd7d84da0eba248eb7ce9ef8bbfb6ec82007c66c7494dfffd3b3a9a0b3a66e7
- 2026-11-26 14:16: E2.7 QA do B1 revalidado e aprovado em 306c095ad: A1 a A4 resolvidos; mutantes M8, M9, M11, M15, M16 morrem. Parecer modificado na worktree, sem commit; aguarda a revalidação do review E2.6.
- 2026-11-26 14:24: E2.6 review do B1 revalidado e aprovado em 306c095ad (A1 a A3 fechados; condição: CI verde antes do merge). Pareceres commitados pelo assistente em 1c7f72ee; CI sem pipeline ainda; verde, entra no lote depois do integrado. Worktrees do B2 e do B3a criadas a partir do B1; disparo quando a máquina folgar.
- 2026-11-26 14:48: brief selado docs/briefs/117-preferencias-exibidas-node-backend-5.md b27b1eb2b317a9b41bf3655c0564a3ecaa502812abc9438f3f87e68a7a3baa57
- 2026-11-26 14:48: E2.8 B2 (C4 pela marcação) disparado na worktree b2-117, criada do B1 aprovado.
- 2026-11-26 14:54: brief selado docs/briefs/117-preferencias-exibidas-tech-lead-7.md 3d55479c108a7e5657806567bfbb8994544893f63c9d1b9a2d34fb9732a0b409
- 2026-11-26 14:54: brief selado docs/briefs/117-preferencias-exibidas-qa-engineer-5.md 2ac7d24850cbd1fd0c1b1c42399740f2ff6b8076303bdf6e0d63f1767cb0ccf7
- 2026-11-26 15:01: E2.10 QA do B2 (e07f5a8ad): lógica aprovada, vermelho antes do verde e 5 mutantes mortos; decisão do autor (complementar em painel nas duas cadências) aceita. Leitura de C4 pendente: máquina nunca ociosa (load 5,5 a 33); condição load abaixo de 2 e fator até 1,2, antes do merge; registro inválido de 256 ms, abaixo dos 300 ms.
- 2026-11-26 15:02: brief selado docs/briefs/117-preferencias-exibidas-software-architect-3.md 0741afdae068c2d657b75783f6fd57626ecf3c4e1a0327044631688a972b8721
- 2026-11-26 15:02: E2.9 review do B2 aprovado (e07f5a8ad): decisão do autor aceita; recomendados A1 guarda redundante, A2 onde a complementar movida aparece no Operacional vai ao F5 e à UX, A3 teste da pior caso na cadência diária. Texto da Emenda C4 escrito pelo tech-lead; revisão do arquiteto (E2.11) disparada. Condições do merge: PR da emenda e leitura de C4 válida (pedida ao assistente com a máquina ociosa). B3a-1 espera o K-621 (os dois mexem em migração, grants e deploy/sql: mesma fila).
- 2026-11-26 15:03: E2.11 arquiteto aprovou o texto da Emenda C4 na ADR 0003 com dois ajustes de clareza (percepção sem marcação; C4-aberta medida com a marcação padrão). PR de documentação separado pedido ao assistente, antes do merge do B2.
- 2026-11-26 15:42: Emenda C4 da ADR 0003 mesclada na develop (MR !258, pipeline verde, 95b19bafb). O B2 só espera a leitura de C4 com a máquina ociosa.
- 2026-11-26 17:35: Leitura de C4 do B2 com a máquina ociosa (load 0,3): fechada pior caso 160 ms (orçamento 300), aberta 173 ms (450); fator 2,00 constante nesta máquina. DECISÃO DO TIME: leitura aceita (valores bem abaixo do orçamento mesmo inflados); o B2 entra no lote depois do B1.
- 2026-11-27 03:54: brief selado docs/briefs/117-preferencias-exibidas-node-backend-6.md ce81202997d32fcef4ed90dd8d0a6afe8f1036f80d809d609e016e0ab5861233
- 2026-11-27 03:54: E2.12 disparado: K-701 (diagnóstico de desempenho.test.ts e preparar-versao.pg instáveis sob carga), node-backend, worktree k701.
- 2026-11-27 04:25: brief selado docs/briefs/117-preferencias-exibidas-tech-lead-8.md 7c28f530befe2dad30625bf014c05213fa41e10f3548d569e4ec8d22d6ac5a52
- 2026-11-27 04:25: brief selado docs/briefs/117-preferencias-exibidas-qa-engineer-6.md 30fa1bc7c6aeaaf22c8e3326a0b769ba4141541bb459937ff60bc3229d4d136c
- 2026-11-27 04:25: E2.12 entregue (K-701, feb6af2db no origin): desempenho.test.ts dividido em um it por métrica com guarda de parede de 60 s; preparar-versao.pg sem defeito (ambiente sob carga). Atenção para a retrospectiva: o autor gerou carga sintética de CPU para reproduzir, durante a noite dos lotes (parou quando o lote começou). Review E2.13 e QA E2.14.
- 2026-11-27 04:29: E2.14: QA do K-701 APROVADO (82ef9a99d local; 70 its para 70 métricas; mutante de CPU derruba só a métrica mutada). Aguarda o review E2.13.
- 2026-11-27 04:32: E2.13: review do K-701 APROVADO (e12218d3b no origin); A1 o teto de 20 s é só depois do SIGTERM, o limite real é o de 120 s do teste; A2 log de 26/11 não recuperado, preparar-versao segue a confirmar. À fila do back (k701-lote-jarvis.txt).
