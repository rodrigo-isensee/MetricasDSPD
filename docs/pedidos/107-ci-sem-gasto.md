# Pedido 107: CI que gasta pouco e nada que custe dinheiro

- **Modo:** implementar
- **Objetivo:** ordens 1, 2 e 4 do dono de 17/11 à noite (registradas no pedido 105): nada que custe dinheiro; sem envio de branch nem CI até a cota grátis voltar; CI que gasta pouco para entrar quando a cota voltar, com a estimativa de minutos por dia antes e depois; merge só com o CI do PR terminado e verde.
- **Clareza:** 4 confirmado; 3 técnico; 0 suposição; 1 pergunta
- **Depende de:** pedido 106 (nenhum agente fora da proteção), para o trabalho local nas cópias.

## Escopo
- E1. Suíte pesada só no PR e no envio para develop, homolog e main, nunca em branch de trabalho · `confirmado`
- E2. Mudança só de documento pula os jobs pesados · `confirmado`
- E3. Rodada repetida da mesma branch é cancelada · `confirmado`
- E4. O e2e roda também depois do merge na develop, ou ao menos um teste rápido dele · `confirmado`
- E5. Estimativa de minutos por dia antes e depois (base: medição de 17/11 em docs/devops/105-k405-diagnostico.md, seção 6) · `técnico`
- E6. Os recomendados dos portões do CI econômico (A1 falha aberta no passo p, A2 base do push na develop, A3 praticas §10) · `técnico`
- E7. K-405 reduzido: só o passo "Medir o runner" e o maxWorkers por ambiente, sem separar o web, para não aumentar minutos · `técnico`

## Etapas
- E1.1 (devops-engineer): completar a ci/105-ci-economia (já aprovada nos 4 portões no 06aecfda) com E3, E4 e E6 e a estimativa E5, só localmente (sem push até a cota voltar).
- E1.2 (tech-lead) ∥ E1.3 (qa-engineer) ∥ E1.4 (devops-engineer) ∥ E1.5 (security-engineer): revalidação do delta.
- E1.6 (devops-engineer): K-405 reduzido (E7) sobre a ci/105-k405-diagnostico, só localmente.
- E1.7 (tech-lead) ∥ E1.8 (devops-engineer): revalidação do K-405 reduzido.
- E1.9 (assistente do app, quando a cota voltar): o CI econômico entra primeiro, com o rótulo afrouxa-regra do dono.
- E1.10 (devops-engineer): cartão do A2 da segurança: homolog-aprovada do hotfix exige o job build em sucesso (tools/homolog/src/aprovacao.ts:145).

## Fora do escopo
- Pagar, regularizar a cobrança ou subir o limite de gasto do GitHub (decisão do dono: "voce nao deve fazer nada que gasta dinheiro") · `confirmado`
- Opção C (prova local no lugar do CI): anulada pela ordem 4 · `confirmado`

## Suposições

## Perguntas na fila
- PERGUNTA (depois do E1.1): desligar a rodada noturna do homolog (cerca de 55 min por dia)?

## Decisões do usuário (registro literal)
- decisões: no pedido 105 (DECISÃO DO DONO de 2026-11-17 19:47, "voce nao deve fazer nada que gasta dinheiro..."; ORDEM DO DONO de 2026-11-17 20:25; DECISÃO de 20:26, "isso").

## Histórico
- 2026-11-17 20:40: pedido aberto pela divisão do pedido 105 (ordem 6 do dono). Branches já existentes: ci/105-ci-economia (7e404e5f, 4 portões aprovados), ci/105-k405-diagnostico (#549, segurado).
