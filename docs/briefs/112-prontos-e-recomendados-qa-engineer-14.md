Agente destino: forge:qa-engineer
Pedido: 112-prontos-e-recomendados
Tipo: qa
Branch: fix/112-k477-k481-toque-cobertura   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: qa   Cobre: E2.30
Revisar-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2

## Objetivo
K-477 e K-481: QA do botão com toque e da cobertura.

## Entregar
- "E2.30 (qa-engineer): QA do K-477 e K-481." (E2.30)
- (E2.30, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k477 (repositório do front, branch fix/112-k477-k481-toque-cobertura, head e0936768 (outro repositório), base develop do front fa17a6a6 (outro repositório), já no remoto do front): K-477: o CT-17 de e2e/tests/apontamento-qa.spec.ts (com hasTouch) passa a trazer registroIncompleto e mede o botão Ver quais cards do aviso (44 px só com ponteiro de toque, regra F9a); saíram as classes [@media(any-pointer:coarse)]:min-h-11 e min-w-11 do botão Mostrar em web/src/components/ui/MarcadorOculto.tsx (a classe alvo já dá os 44 px); preferencias.test.tsx (CA-9 do K-446) passou a afirmar alvo. K-481: web/vite.config.ts com o reporter text e skipFull na cobertura, limite de 100% igual. QA: rode só o spec e2e/tests/apontamento-qa.spec.ts com o playwright direto (sem o suite-unica, sem o pronto), na sua porta (E2E_PORTA 4396, E2E_SEM_ALT=1), uma vez, e confira o CT-17 verde e a medida do botão; prove o K-481 numa cópia temporária: um arquivo abaixo de 100% aparece listado pelo reporter text na primeira rodada; rode o vitest de src/components e src/features/preferencias com 2 workers. Grave o parecer na worktree do front, em docs/qa/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.30` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8 · outras delegações
- E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k477/web/vite.config.ts` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
