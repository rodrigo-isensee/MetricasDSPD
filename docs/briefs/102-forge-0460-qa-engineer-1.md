Agente destino: forge:qa-engineer
Pedido: 102-forge-0460
Tipo: qa
Branch: forge/upgrade-0.46.0   Base: develop   Base-sha: 7b2702025bd020b28624c1d77434a089f9f85afa
Etapa: qa   Cobre: E1.3
Revisar-sha: f4f9c72f62f0e826ab9648679ed20e028d25ebf0

## Objetivo
PR 374 (pedido 102, branch forge/upgrade-0.46.0, head 7921bd0e): o registro da versão do Forge do projeto passa de 0.45.5 a 0.46.0, mais o parecer de review aprovado (docs/reviews/102-forge-0460.md); o assistente do app trouxe a develop (PRs 370, 371 e 373) por gh pr update-branch. O dono pediu o QA com pnpm run pronto (decisão gravada no pedido).

## Entregar
- "E1.3 (qa-engineer): QA (`pnpm run pronto`), depois que o QA do D3b terminar (memória da estação)." (E1.3)
- (E1.3) Na worktree /tmp/claude-1000/wt-102-qa (destacada em 7921bd0e, criada nesta sessão, sem node_modules): pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store; depois pnpm run pronto da raiz, sozinho na estação (nenhuma outra suíte ao mesmo tempo), e cite o resumo. Confira que o diff contra a develop é só o arquivo da versão e o parecer de review (git diff --stat origin/develop). Espere o CI do PR 374 fechar no head (laço da skill esperar-estado, em segundo plano) e só aprove com ele todo verde. Parecer em docs/qa/102-forge-0460.md, por Edit ou Write. Antes de commitar: git fetch origin e git merge --ff-only origin/forge/upgrade-0.46.0. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/forge/upgrade-0.46.0, sem force; o push precisa do host github.com.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até d91e82078a96ace5bb43e5416840de367ac310987056240ca8337a806b790bc3 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.3 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-13 09:42): confirma o recibo do pedido 102 como descrito (pedido 102; envio da branch forge/upgrade-0.46.0; review do tech-lead e QA com pnpm run pronto; PR e merge na develop pelo tech-lead depois de tudo verde; PR 370 e D3b recebem a 0.46.0 ao trazer a develop; nada na main), repassado pelo assistente do app → "e isso" · atributos: confere=seguro; forge=0.46.0
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assistente do app, a pedido do Jarvis): enviar a branch `forge/upgrade-0.46.0` (worktree /home/rodrigoisensee/MetricasDSPD-forge046, head f4f9c72f)." · etapa de outra delegação; continua no pedido
- "E1.2 (tech-lead): review." · etapa de outra delegação; continua no pedido
- "E1.4 (tech-lead): PR para a develop e merge depois de review, QA e CI verdes." · etapa de outra delegação; continua no pedido
- "E1.5 (agile-coach): retrospectiva curta." · etapa de outra delegação; continua no pedido
- "E1.6 (tech-lead): trazer a develop (com os PRs 370, 371 e 373) para a branch forge/upgrade-0.46.0 por merge, antes do QA, para o pronto rodar uma vez só no head final." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/forge/upgrade-0.46.0` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
