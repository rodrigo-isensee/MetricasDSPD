Agente destino: forge:qa-engineer
Pedido: 112-prontos-e-recomendados
Tipo: qa
Branch: fix/112-k484-checar-pacotes-faixas   Base: develop   Base-sha: d4339d3879967616f57ad3b22652ae4868c4fe20
Etapa: qa   Cobre: E1.38
Revisar-sha: d4339d3879967616f57ad3b22652ae4868c4fe20

## Objetivo
K-484: QA das faixas do checar-pacotes e do eslint nos scripts.

## Entregar
- "E1.38 (qa-engineer): QA do K-484." (E1.38)
- (E1.38, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k484 (repositório do front, branch fix/112-k484-checar-pacotes-faixas, head 410b59a (outro repositório), base develop do front 941afa6e (outro repositório), já no remoto do front): o K-484 fez os recomendados A1, A2 e A4 do review do K-479: no scripts/checar-pacotes.mjs a faixa parcial sem operador (0.4, 1) vale como 0.4.x e 1.x.x, ^0 vai até menos de 1.0.0 e o pré-release segue a ordem do semver e só atende com faixa de pré-release na mesma tupla; 27 casos novos em scripts/checar-pacotes.test.mjs (46 no total); o eslint.config.js trocou o ignore de **/scripts por web/scripts e e2e/scripts e ganhou um bloco para scripts/**/*.mjs (node, recomendado). QA: rode node --test scripts/checar-pacotes.test.mjs; numa cópia temporária, prove os três casos do review (0.4 com 0.4.0, ^0 com 0.4.0, ^1.0.0-rc.1 com 1.0.0-rc.2) passando e um caso que deve bloquear em cada forma bloqueando; mate pelo menos um mutante no comparador; rode node scripts/checar-pacotes.mjs na worktree (rc 0) e o eslint do repositório. Sem o pronto e sem e2e (a fila do assistente usa a máquina); node --test scripts/checar-pacotes.test.mjs e a leitura bastam. Rode o forge-check docs dentro da worktree do front, não no repositório do Jarvis. Grave o parecer na worktree do front, em docs/qa/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.38` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E2.1, E2.2, E2.3 · outras delegações
- E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k484/scripts/checar-pacotes.mjs` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
