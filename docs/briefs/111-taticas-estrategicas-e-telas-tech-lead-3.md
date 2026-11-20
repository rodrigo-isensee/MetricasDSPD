Agente destino: forge:tech-lead
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: fix/110-k447-tmp-testes   Base: develop   Base-sha: 08ec989dedf2b257bdc6c41e961158d43ae1807c
Etapa: review   Cobre: E3.2
Revisar-sha: e99e41e26d7dfa2a30ea0bbe35d91844a1ff9972

## Objetivo
Review do teste novo do K-447.

## Entregar
- "E3.2 (tech-lead): review do teste novo do K-447 (conflito aninhado)." (E3.2)
- (E3.2, E3) (E1) nada aqui. (E2) nada aqui. (E3) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k447-tmp-testes (branch fix/110-k447-tmp-testes, head e99e41e2), revise só o último commit (git show HEAD): um teste em tools/docs-contratos/src/blocos.test.ts para o throw de conflito de merge aninhado de achar() em blocos.ts. Confira que ele afirma a mensagem e a linha e que cai se o throw sair. Acrescente uma seção ao seu parecer do K-447 na pasta de reviews da worktree, com o head no campo commit, com Edit. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E3.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E3.2 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:17): Q-7 (E3): a ficha de resultado de cada iniciativa fica em campos novos no card de projeto do BusinessMap (não em arquivo no repositório nem em tela própria); criar os campos no quadro é do dono ou de quem administra o BusinessMap, e a coleta passa a lê-los depois → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:34): Q-15 (E3, L13): o universo do E3 é todos os projetos; a métrica mostra a fração com Ganho previsto preenchido (sai o filtro de tipo Iniciativa de e3.ts:14) → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E3.1 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `git -C /home/rodrigoisensee/MetricasDSPD-wt/k447-tmp-testes show --stat HEAD` · espera: contém 'blocos.test.ts'
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
