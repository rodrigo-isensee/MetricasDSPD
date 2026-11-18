# Pedido 110: ship-to-production do claude-dev

- **Modo:** investigar
- **Objetivo:** rodar a triagem (nível 1) da skill ship-to-production do plugin claude-dev do time DevOps da Unifique sobre o MetricasDSPD e mostrar ao dono o que falta para homologação e produção no Kubernetes.
- **Clareza:** 1 confirmado; 0 técnico; 0 suposição; 0 perguntas
- **Depende de:** nada.

## Escopo
- E1. Triagem nível 1 da skill /home/rodrigoisensee/claude-dev/packages/claude-dev/skills/ship-to-production/SKILL.md, só leitura, com a tabela das 9 dimensões e a pergunta do GATE ao dono · `confirmado`

- E2. Plano de tudo o que falta e execução do que é do time (ordem do dono, 18/11) · `confirmado`

## Etapas
- E1.1 (devops-engineer): triagem nível 1, só leitura, em docs/devops/110-ship-to-production-triagem.md.
- E2.1 (devops-engineer): plano completo das 9 dimensões em docs/devops/110-plano.md: nível 2 de cada uma, o que muda, quem faz (time, dono ou DevOps da Unifique), ordem, custo e o que conflita com ADR e decisões já registradas.

## Fora do escopo
- Níveis 2, 3 e 4 (explicação, mudança de código e ficha) até o dono escolher a dimensão.
- Copiar a skill para o projeto (R-COPIA) e abrir chamado no Acelerato.

## Suposições

## Perguntas na fila

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-18 09:47): triagem nível 1 da skill, só leitura; os níveis seguintes só com a escolha do dono → "execute o ship to production do claude dev"
ORDEM DO DONO (2026-11-18 09:51): plano das 9 dimensões da triagem; executar o que é do time; listar ao dono o que depende dele ou de outras equipes → "Gere em um plano com tudo que precisa ser feito, faca o que voce consegue e o que nao me avisa."
ORDEM DO DONO (2026-11-18 09:54): conectar o repositório ao GitLab (GitDev), atualizar com o que entrou no GitHub depois da migração e seguir o plano do ship-to-production → "eu migrei para o git lab e o proejto esta no link, me aju de a conectar la e atualizar o projeto e fazer as mudancas | https://gitdev02.redeunifique.com.br/protheus/metricas-dspd"
PERGUNTA AO DONO (2026-11-18 09:56): plano docs/devops/110-plano.md, lista B → "P-110-1: o runtime de homologação e produção passa a ser o Kubernetes do DevOps da Unifique (A: sim, a VM, o Compose de produção e o K-340 se encerram, e o time escreve a ADR nova) ou fica a VM (B: o chamado volta do DevOps)? Recomendação: A."
DECISÃO DO DONO (2026-11-18 09:56): gitdev02 protheus/metricas-dspd recebe o back-end; um segundo projeto no GitDev recebe o front-end (link a caminho) → "esse que te passei vai ser de back end, vou te passar um para front porque o padrao pede separado" · atributos: confere=seguro; forge=0.47.4

## Histórico
- 2026-11-18 09:47: brief selado docs/briefs/110-ship-to-production-devops-engineer-1.md a33b625d3635cdc1699b4d806d6fffa44ccc8a31ffca558f36a1b856049572dc
- 2026-11-18 09:51: brief selado docs/briefs/110-ship-to-production-devops-engineer-2.md cf0699b0ddaf034b45a5ebf6f2850b8b7b108c55f4932377b77be25842482b35
