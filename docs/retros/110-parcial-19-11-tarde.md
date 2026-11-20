---
contrato: 0
---
# Retro parcial do pedido 110, tarde e noite de 19/11 (E2.404, agile-coach)

Janela: `## Histórico` dos pedidos 110 e 098, de 2026-11-19 14:39 (reinício da sessão) a 21:24, mais a retro `docs/retros/110-parcial-19-11-manha.md`. Não fecha o pedido; nenhuma proposta aberta aqui. Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado. Amostra abaixo de 20: valores individuais, sem percentis. Melhorias de fábrica ficam registradas aqui como candidatas para cartão no Forge (o Forge não foi editado).

## 1. O que entregou
- Publicado na homologação (`medido`): front das equipes com filtros Setor e Equipe consertados (15:37, pipeline 192319); rótulos do Acelerato (15:40, pipeline 192321); lote 1 do back, com nomes no Apontamento e lote 5 (19:08, pipeline 192423); termos autoexplicativos (20:47, pipeline 192432). 4 publicações em 6 h.
- Pedido 098 (Acelerato): `ref-sync` com 2026-11-20 e coleta 10 rodaram na homologação (16:18: 6343 chamados, 1197 novos, `foraDoRecorte` 0); vocabulário com review, segurança e QA aprovados às 18:09 (1 volta: contagem 169 vs 164, 18:03 a 18:09).
- Aprovado e ainda sem publicar às 21:24 (`medido`): Visão geral real (back e front), O22, lote 3 do back (QA 18:02), resumo em linguagem simples (QA 19:56), Expandir (QA 20:27), times ativos (20:37), E8 A1 (review 21:22), O14 por Origem da demanda (em andamento). Fila de pronto, não de entrega: nenhum vai ao dono antes da publicação.
- Retrabalho (`medido`, amostra de 9 pais que chegaram ao review): 7 devolvidos em review, QA ou UX (Visão geral, termos, O22, lote 3, E8 A1, resumo, vocabulário; times ativos também no review, 20:25). Defeitos de produto reais: A1 da Visão geral (S1 com escala presumida), A1 do E8 (equipe descartada a cada resposta), A1 do vocabulário (PADRÃO como NORMAL vs decisão). Os demais, de teste fraco (mutante sobrevive) ou referência velha (hash do mock). Taxa não calculada: amostra pequena e parcial.

## 2. O que atrasou e por quê
- **Carga da máquina e testes por tempo** (o maior): `pronto` do web caiu por espera assíncrona em 16:36, 17:25, 17:33, 17:48, 18:02 (4 vezes, cada vez num teste diferente), 21:08 e 21:11. Todos passaram isolados. Causa: dois `pronto` e testes de agentes concorrentes (load 9 a 14 às 16:36). Ações já tomadas: espera de 15 s (18:25), o assistente nunca roda dois `pronto` juntos (21:12). Estimativa: de 7 a 8 reexecuções do `pronto` por carga, cada uma 10 a 20 min de relógio (`estimado` pelos intervalos das linhas fila; sem `forge-check metricas` rodado: `não medido`).
- **Cobertura de ramos de 1 a 4 ramos** derrubou o `pronto` 5 vezes (15:00, 18:13, 18:25, 19:54, e o orçamento do pacote em 19:21): cada uma abriu uma etapa só de teste.
- **VPN e rede**: push rc 143 do pre-push (17:52, repetido às 17:56 com isenção); `ac:apoio-colunas` com falha de rede pelo driver (19:38); `forge/upgrade-0.47.9` barrada pelo pre-push (prettier acusa 2399 arquivos, 20:46; parada para o tech-lead). Sem medida de espera por VPN: `não medido`.
- **Worktrees com git só leitura no sandbox**: merge da develop barrado em `.git/worktrees` (16:31) e commit dos pareceres sempre pelo assistente (fila); cada etapa de agente termina com 1 pedido de fila a mais. Mesma raiz das M12 a M14 da manhã (reincidente).
- **Briefs com branch-carimbo**: o brief de hoje pede revisar `docs/110-bl6-docs`, mas o checkout está em `docs/jarvis-2026-10-23`; `forge-check proximo` voltou a apontar E1.1 e "branch não verificável" (reincidente, M14 e observação da manhã).
- **Tela feita no repositório errado** (15:49): a Visão geral (E2.332, E2.337, E2.339, E2.346) foi implementada no `web/` do back; o porte ao front (`fix/110-visao-geral-front`) só começa depois da 0.4.0 (20:49). 4 etapas refeitas, `estimado`.
- **Pronto recontado várias vezes**: o mesmo conjunto passou por `pronto` na etapa, no lote e no merge (termos: 15:41, 16:12, 17:25, 18:25, 19:21, 19:43); "typecheck sem `-p`" derrubou o pre-push (15:34). Efeito: o dono vê poucas publicações apesar de muitos aprovados.
- Colisões de migração e hash do mock: 0043 reservada à 098-b1 (20:25); hash do mock mudou três vezes por branches diferentes (17:40, 21:24).

## 3. O que funcionou
- **Lotes de até 3** (diretriz 32, 18:04): lote 1 do back, 2 branches aprovadas, publicado em 1 rodada de pronto, pg e e2e (19:04 a 19:09); lote 2 com pg 375/375 às 21:08.
- **Trava única de pronto** (21:12): o assistente não roda 2 `pronto` juntos; a decisão sai da carga, não da burla do teste.
- **Espera de 15 s** (18:25): todos os testes de espera do web dos termos passaram; a falha seguinte foi só de ramo, não de tempo.
- Review, QA e segurança em paralelo: O22 em 6 min do portão ao veredito (16:53 a 16:58); segurança sem achado nos 3 casos (O22, vocabulário, times ativos).
- QA com mutantes pegou 5 testes fracos de código certo (Visão geral 15:47, termos 15:55, O22, E8 18:46, Expandir): defeito de teste achado antes da develop.
- Decisões do dono resolvidas em 1 ciclo (P-098-V1 PADRÃO = P4, O14 por Origem 20:45); `Melhoria vista` registrada no ato.

## 4. Ações (no máximo 3, com dono e prazo)
1. **Carga no `pronto` (projeto)**: manter a trava única e medir. Dono: Jarvis. Prazo: retro final do 110. Medida: `pronto` com rc 1 só por tempo (hoje 7 a 8 na janela, `estimado`), meta 0 depois da trava das 21:12; contar pelas linhas `fila` do Histórico.
2. **Brief de entrega traz a prova de cobertura de ramos e de formato antes do pedido de commit (projeto)**: `vitest --coverage` do pacote e `prettier --check` nos arquivos alterados no relatório do node-backend e do react-frontend. Dono: Jarvis (texto do brief) e tech-lead. Prazo: próximo brief de código. Medida: `pronto` rc 1 só por cobertura de ramos ou formato, hoje 6 na janela (cobertura 5, prettier ao menos 2 em 15:34, 21:17).
3. **Brief de código diz o repositório e a pasta (`web/` do back ou front) e o checkout com `--branch`**: antes de disparar tela, o brief cita o caminho do repositório. Dono: Jarvis. Prazo: porte da Visão geral ao front. Medida: etapas de tela refeitas por repositório errado, hoje 1 caso e 4 etapas (15:49).

## 5. Candidatas ao Forge (só registradas; cartão no Forge, sem editar)
- `forge-check proximo` seguir a etapa pedida e aceitar branch do brief mesmo com checkout diferente (reincidente: manhã e brief de agora).
- Gerador de brief de código inclui PQ de cobertura de ramos e `prettier --check`; `entrega` e PQ de push tratam sandbox sem rede e sem escrita no `.git/worktrees` (M13 e M14 da manhã, 16:31 de hoje).
- Gerador de brief calcula a fila de `pronto` e evita dois concorrentes (trava hoje manual).

## 6. Pendências do dono e dados não medidos
- Do dono: validar na homologação o que foi publicado hoje (4 itens) e a pergunta aberta de fluxo ativo no filtro de times (19:48, respondida como A às 20:08 pela levantamento E2.387).
- `não medido`: `forge-check metricas`, `voltas`, `escape resumo`, `transcricao custo`, DORA completo e clareza (tags). Lead time de mudança: do brief ao merge de 1,5 a 6 h nos casos publicados (`estimado` pelas linhas; depende da carga). Taxa de falha em produção: 0 (nada na `main` hoje, `estimado`).
