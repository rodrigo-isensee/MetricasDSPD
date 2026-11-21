Agente destino: forge:qa-engineer
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: docs/112-k120-k229-k142   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: review   Cobre: E1.6
Revisar-sha: 660647bd07c15532bef3063f50f8cbc028d95ed3

## Objetivo
QA do K-120: o e2e não reaproveita preview órfão.

## Entregar
- "E1.6 (qa-engineer): QA do K-120." (E1.6)
- (E1.6, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/docs-112 (repositório do back, branch docs/112-k120-k229-k142, head 660647bd), teste o K-120: rode bash e2e/scripts/reuso-servidor.test.sh e o test:trava; confira os mutantes da guarda (só !CI; sem !CI; valor verdadeiro em vez de igual a 1) derrubando o teste; se puder sem disputar a porta com os lotes do assistente, prove em navegador que, com um preview já de pé na porta, a suíte para no início sem E2E_REUSAR e reaproveita com E2E_REUSAR=1 (use uma porta própria via E2E_PORTA); se não puder, diga. Parecer em docs/qa/112-k120.md, gravado com Write dentro dessa worktree, com frontmatter (ADR-0004) e o head no campo commit. Sem commit, sem git stash, nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `bash e2e/scripts/reuso-servidor.test.sh` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/docs-112/e2e/scripts/reuso-servidor.test.sh` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
