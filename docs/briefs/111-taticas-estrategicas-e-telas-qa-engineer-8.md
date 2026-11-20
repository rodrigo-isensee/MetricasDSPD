Agente destino: forge:qa-engineer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: docs/110-k211-verificacoes   Base: develop   Base-sha: b15d28f0eb1e68027377fc0f4d54b1c560ed1deb
Etapa: review   Cobre: E1.11
Revisar-sha: b15d28f0eb1e68027377fc0f4d54b1c560ed1deb

## Objetivo
Delta do QA dos lotes L1 a L3 depois da volta.

## Entregar
- "E1.11 (qa-engineer): delta do QA dos lotes L1 a L3 depois da volta." (E1.11)
- (E1.11, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-lotes (branch feature/110-te-lotes), leia o seu parecer docs/qa/111-te-lotes-l1-l3.md (commitado) e teste a volta (git show HEAD~1): telas do E1 sem seletor de tipo, EI do FL3 sem aba Tipo, notas novas e contrato fotografado. Rode o docs:check, o vitest de web/src/features/estrategico, complementares e espera-invisivel com 2 workers e, de dentro de e2e/, com 1 worker no chromium, os specs do painel estratégico e da espera invisível. Confira que um link antigo com ?e1= não quebra. Atualize o parecer com o head no campo commit, com Edit. Sem commit, nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.11 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `pnpm run docs:check` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-lotes/docs/qa/111-te-lotes-l1-l3.md` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
