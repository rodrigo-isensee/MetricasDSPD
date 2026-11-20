# Estado do trabalho: pausa pedida pelo dono (2026-11-20, manhã)

O dono pediu: "pare o trabalho e salve o status". Nenhum agente do time está rodando. O assistente do app recebeu a ordem de pausa (fila890): ele termina o passo em curso e não começa nada novo.

## Back (repositório principal, develop)
- Na develop, sem promoção:
  - lote 3 (!79);
  - CA-52 da ficha da T14 (!82);
  - K-435 com o K-442, proposta de e2e noturno do front (!81, develop 3ae3599e4).
- Liberado e ainda sem confirmação de merge: lote K-432 (com o K-088, head 4cc7318f) mais o K-431 (head c69734d2). Pronto rc 0, branches do server 100%, pg 377/377, delta do review aprovado (E2.572). O merge está na fila888; confirmar com o assistente se mesclou antes da pausa.
- Falta para a 0.4.0:
  - o merge acima;
  - o K-433 (fix/110-k433-sobras-coleta, aprovado);
  - pedir a 0.4.0 ao tech-lead (contratos 0.4.0 num commit só, depois promoção para homolog e PR de release para a main, que é do dono).
- Depois da 0.4.0:
  - B1 do pedido 098, nomes dos times: MR !80 aberto, aprovado (E1.41 a E1.43, QA E1.42), merge no primeiro lote depois da 0.4.0;
  - K-146, passo 1.

## Front (repositório do front)
- Publicado na homologação: lote A, com K-127, K-177 (!35), K-434 (!36) e a barra sem fixação (!37). Pipeline 192450, bundle index-3GdATsj0.js.
- Lote B (resumo-2 em cc8e0f1, F1a em a596cd53, F7a em 67a1aa48): testes de cobertura e typecheck corrigidos (E2.576, E2.577). Falta o push do cc8e0f1 e refazer o lote (fila889).
- Fila depois do lote B, todos aprovados e esperando a vez:
  - lote C: e2e vermelho (fix/110-e2e-develop-vermelho) com o K-438 (fix/110-k438-sis-cons-04, d74a49a9);
  - F6a;
  - K-436 (feature/ux-fonte-no-cabecalho, 72e93b98).

## Esperando o dono
- K-211, V2: medida fria da TENDENCIA_FLUXO contra 300 ms, logo depois da coleta diária de 2026-11-21 às 06:00. O dono confirma o fim da coleta pelo pod, sem abrir a tela; o assistente roda o perf-api A1 isolada. A V1 já foi cumprida: carga inicial com sucesso desde 2025-11-18, base real.
- K-435: o dono leva ao DevOps da Unifique o texto da seção 6 de docs/devops/110-k435-e2e-ci.md (opção B, decisão do dono das 07:44).
- Opcional: remover .githooks/pre-push.local (git rm .githooks/pre-push.local).

## Quadro
- Conciliação E2.573: 110 cartões entregues foram para Pronto, com a evidência na Obs. e no histórico.
- Fora de Pronto ficam 97: A até a 0.4.0 (16), B depois da 0.4.0 (30), C fatias do K-074 (16) e D outros pedidos (53, dos quais 16 são ação do dono e 27 são sugestões à fábrica).
- Cartões novos de hoje:
  - K-439: teste estático de deploy/sql por migração;
  - K-440: recomendados do K-436;
  - K-441: mutante T9 do K-438;
  - K-442: feito, na develop com o !81; falta movê-lo para Pronto.

## Para retomar
1. Ler a resposta do assistente à fila890.
2. Seguir a fila do back até a 0.4.0 e a fila do front pela ordem acima.
3. Última etapa do pedido 110: E2.577. A retrospectiva final do pedido 110 fica para o fim.
