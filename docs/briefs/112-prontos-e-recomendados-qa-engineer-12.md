Agente destino: forge:qa-engineer
Pedido: 112-prontos-e-recomendados
Tipo: qa
Branch: fix/112-k482-natureza-projeto   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: qa   Cobre: E1.26
Revisar-sha: 2cd0229bbc75d921863eb5862c4d0a36c9a3a071

## Objetivo
K-482: QA da retirada de naturezaProjeto.

## Entregar
- "E1.26 (qa-engineer): QA do K-482." (E1.26)
- (E1.26, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza (branch fix/112-k482-natureza-projeto, head 2cd0229bbc75d921863eb5862c4d0a36c9a3a071, base origin/develop 0278ca862a6c64bba6dcf0eefdae38e188153ec2): o K-482 tirou naturezaProjeto do tipo ExtensaoBM, do gerador do mock (complementares.ts e o teste) e do mapa do server. O review E2.25 liberou regravar o hash das extensões do mock com 4 condições: (a) os dois hashes da base do mock seguem iguais; (b) teste, tipo e mapa no mesmo commit; (c) contratos da API sem mudança; (d) mensagem do commit com hash velho, novo e motivo. A develop já tem o O14 (MR !110); diga se o diff conflita com ele. QA: rode o vitest de packages/mock (paridade incluída) e de packages/metricas com 2 workers e confirme os dois hashes da base iguais e o das extensões novo; confira que nenhuma tela ou rota de métricas usava o campo (grep no server e nos contratos). Não rode o pronto nem e2e (a fila do assistente usa a máquina). Grave o parecer na worktree, em docs/qa/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.26` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15 · outras delegações
- E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza/packages/mock/src/complementares.ts` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
