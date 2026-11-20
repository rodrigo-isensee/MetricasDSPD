Agente destino: forge:tech-lead
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: fix/110-k431-worklog-teto   Base: develop   Base-sha: 1276366fa4bbf1dcc924d6116313f5a92324c515
Etapa: review   Cobre: E3.4
Revisar-sha: 4d78cedd4493e3ab515166e2aac4b1807d25295d

## Objetivo
Review da correção do CA-20 e do CT-51.

## Entregar
- "E3.4 (tech-lead): review da correção do CA-20 e do CT-51." (E3.4)
- (E3.4, E3) (E1) nada aqui. (E2) nada aqui. (E3) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-ca20 (branch fix/ca20-alvo-sem-toque do front; o selo é só carimbo), revise só o último commit (git show HEAD): o CA-20 de e2e/tests/sustentacao-no-operacional.spec.ts vira dois testes (sem rolagem horizontal; alvos a 375 px com 44 px com toque e 24 px sem toque, conferindo any-pointer coarse e lista não vazia) e o CT-51 de sustentacao-no-operacional-qa.spec.ts segue a mesma regra. Confira que a regra é a que a F9b pôs no web (44 px só com toque) e que nenhum teste ficou mais frouxo do que a regra. Grave o parecer com Write em docs/reviews/111-ca20-alvo-sem-toque.md na worktree do front, com o head no campo commit. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E3.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E3.4 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:17): Q-7 (E3): a ficha de resultado de cada iniciativa fica em campos novos no card de projeto do BusinessMap (não em arquivo no repositório nem em tela própria); criar os campos no quadro é do dono ou de quem administra o BusinessMap, e a coleta passa a lê-los depois → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:34): Q-15 (E3, L13): o universo do E3 é todos os projetos; a métrica mostra a fração com Ganho previsto preenchido (sai o filtro de tipo Iniciativa de e3.ts:14) → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E3.1, E3.2, E3.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-ca20/docs/reviews/111-ca20-alvo-sem-toque.md` · o parecer existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
