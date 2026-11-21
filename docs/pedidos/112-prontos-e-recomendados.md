# Pedido 112: cartões prontos para fazer e recomendados das revisões de 20/11

- **Modo:** implementar
- **Objetivo:** tocar, sem parar e sem depender do dono, os cartões da coluna Pronto para fazer que têm trabalho do time e os cartões de recomendados abertos pelas revisões do pedido 111 (K-465 a K-471), enquanto o dono está fora por um dia.
- **Clareza:** 1 confirmado; 1 técnico; 0 suposição; 0 perguntas
- **Depende de:** pedido 111 (K-465, K-466, K-468, K-469 e K-470 só começam depois que o item de origem entrar na develop; K-469 depois dos pacotes do L5 publicados).

DECISÃO DO DONO (2026-11-20 21:32): escopo da ausência de um dia: fazer o grupo 1 (tudo o que já está feito e na fila chega à homolog) e o grupo 3 (os 11 cartões prontos para fazer e os cartões de recomendados K-465 a K-471), sem parar; o grupo 2 (L8 a L13) espera a configuração do BusinessMap → "faca o 1 e 3, sem parar, vou ficar fora por um dia" · atributos: confere=seguro; forge=0.47.10

## Escopo
- E1. Cartões prontos com trabalho do time: K-142 (README do Chromium), K-120 (preview órfão na porta 4173), K-229 (seção Não publicado do CHANGELOG), K-175 (trava de suíte única), K-174 (timeout do teste de docs-contratos sob carga, com plano do arquiteto antes) e K-274 (todos os times no BusinessMap e no Acelerato, discovery) · `confirmado`
- E2. Recomendados das revisões de 20/11: K-465 a K-471 · `confirmado`
- E3. Fora do produto: K-187 é do Forge e segue a regra de contribuição (o projeto só sugere); K-403, K-367, K-368 e K-360 já estavam prontos sem código e foram para Pronto na triagem · `técnico`

## Etapas
- E1.1 (software-architect): K-174, plano para o custo da biblioteca de tempo e do gerarBaseMock no teste de docs-contratos, sem aumentar timeout nem retry.
- E1.2 (software-architect): K-274, discovery de todos os times no BusinessMap e no Acelerato e dos nomes reais dos 47 times Workflow.
- E1.3 (tech-lead): K-120, K-229 e K-142, conferir se a mitigação da porta basta, se a proposta do CHANGELOG ainda vale e corrigir o comando do Chromium no README.
- E1.4 (node-backend): K-175, endurecer a trava de suíte única.
- E2.1 (node-backend): K-471, GRANT por coluna em dim_card_versao para a API, com parecer de segurança.
- E2.2 (security-engineer): parecer de segurança do K-471.
- E2.3 (node-backend): K-467, motivo do S1 sem dado real em linguagem do usuário.

## Histórico
- 2026-11-20 21:36: aberto pelo Jarvis a partir da decisão do dono das 21:32. Triagem: K-403, K-367, K-368 e K-360 para Pronto (sem código); K-187 fica para a contribuição ao Forge.
