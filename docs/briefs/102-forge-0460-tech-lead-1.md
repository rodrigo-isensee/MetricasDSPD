Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: forge/upgrade-0.46.0   Base: develop   Base-sha: 7b2702025bd020b28624c1d77434a089f9f85afa
Etapa: review   Cobre: E1.2
Revisar-sha: f4f9c72f62f0e826ab9648679ed20e028d25ebf0

## Objetivo
Levar o registro da versão do Forge do projeto de 0.45.5 para 0.46.0 na develop, como no pedido 088 (0.45.5, PR 296). A branch forge/upgrade-0.46.0 já está no GitHub em f4f9c72f, com um commit de uma linha gravado pelo forge atualizar, sobre a develop 7b270202. As ferramentas e o time já rodam na 0.46.0.

## Entregar
- "E1.2 (tech-lead): review." (E1.2)
- (E1.2) Na worktree /home/rodrigoisensee/MetricasDSPD-forge046 (branch forge/upgrade-0.46.0, head f4f9c72f): review do diff contra a develop e do que a 0.46.0 muda para o projeto (notas da versão do Forge, regras novas como a E8, hooks e checks que passam a valer no CI ou no pre-push); diga se algo do projeto precisa de ajuste antes do merge (vira cartão, não entra nesta branch). Parecer em docs/reviews/102-forge-0460.md, commit e push na mesma branch: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/forge/upgrade-0.46.0, sem force; o push precisa do host github.com liberado e o commit pode precisar rodar fora do sandbox (índice da worktree só leitura). Não abra o PR ainda: ele vem depois do QA.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até d91e82078a96ace5bb43e5416840de367ac310987056240ca8337a806b790bc3 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.2 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-13 09:42): confirma o recibo do pedido 102 como descrito (pedido 102; envio da branch forge/upgrade-0.46.0; review do tech-lead e QA com pnpm run pronto; PR e merge na develop pelo tech-lead depois de tudo verde; PR 370 e D3b recebem a 0.46.0 ao trazer a develop; nada na main), repassado pelo assistente do app → "e isso" · atributos: confere=seguro; forge=0.46.0
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assistente do app, a pedido do Jarvis): enviar a branch `forge/upgrade-0.46.0` (worktree /home/rodrigoisensee/MetricasDSPD-forge046, head f4f9c72f)." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA (`pnpm run pronto`), depois que o QA do D3b terminar (memória da estação)." · etapa de outra delegação; continua no pedido
- "E1.4 (tech-lead): PR para a develop e merge depois de review, QA e CI verdes." · etapa de outra delegação; continua no pedido
- "E1.5 (agile-coach): retrospectiva curta." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/forge/upgrade-0.46.0` igual ao head local
- PQ-2 (arquivo): `test -e docs/reviews/102-forge-0460.md` · parecer na worktree

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
