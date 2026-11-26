# Pedido 117: em Preferências, escolher quais métricas ficam exibidas e quais vão para Métricas complementares

- **Modo:** discovery, depois implementar
- **Objetivo:** na aba Preferências, além de ligar e desligar métricas (ativas), a pessoa escolhe para cada métrica ativa se ela fica exibida no painel ou vai para o bloco recolhido Métricas complementares.
- **Clareza:** 1 confirmado; 1 suposição; 0 perguntas
- **Depende de:** nada.

## Escopo
- E1. Para cada métrica ativa, escolha entre exibida no painel e em Métricas complementares, na aba Preferências · `confirmado`
- E2. Onde a escolha fica guardada (por navegador, por pessoa ou para todos) e o padrão de cada métrica · `suposição`

## Fora do escopo
- Mudar cálculo de métrica.

## Critério de pronto
- Uma métrica marcada como complementar sai do painel e aparece no bloco Métricas complementares; desmarcada, volta ao painel.

## Etapas
- E1.1 (ux-designer): discovery da escolha exibida x complementar em Preferências: o que existe hoje (métricas ativas, bloco Métricas complementares), proposta e protótipo para o dono validar; perguntas ao dono se houver.

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 11:47): Dono 26/11 ~11:50 via assistente; cartão K-665 → "preciso poder escolher na aba preferencias alem das metricas ativas quais ficam exibidas e quais vao para o escondido em metricas complementares" · cartão: E1
PERGUNTA AO DONO (2026-11-26 11:51): tipo=nenhuma-serve → "P-117-1: aprova o protótipo das Preferências e onde a escolha vale? 1a) [recomendada] [reversível] aprovo; vale por pessoa no navegador dela, como hoje; padrão de cada métrica é o de hoje e mover só muda o lugar na tela, sem mudar alerta ou meta; custo: pequeno. 1b) aprovo, mas a escolha vale para todos (o dono define e todos veem igual); custo: médio, precisa guardar no servidor. 1c) quero mudar algo no protótipo; custo: uma volta da UX."

## Histórico
- 2026-11-26 11:46: pedido aberto pela ordem do dono; cartão K-665; E1.1 (ux-designer) a disparar.
- 2026-11-26 11:48: brief selado docs/briefs/117-preferencias-exibidas-ux-designer-1.md dae33e2758910da580e5ec5d48287fffe8db1af554e22a7bd977d12c166f8164
- 2026-11-26 11:51: E1.1 entregue (docs/ux/117-preferencias-exibidas.md, CA-1 a CA-20, protótipo docs/ux/prototipos/117-preferencias/): hoje a escolha fica no navegador (localStorage, só os ocultos); proposta: em cada métrica, a caixa ligada mais o seletor Onde aparece (No painel ou Em Métricas complementares), padrão do catálogo, etiqueta Escolha sua, Restaurar padrão e Desfazer. Perguntas ao dono: validação e P1 (por pessoa ou para todos); P2 e P3 com recomendação. Ponto ao arquiteto: o núcleo é montado à mão em cada página.
