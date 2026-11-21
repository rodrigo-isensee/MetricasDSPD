Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: fix/112-k459-e2e-develop   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: review   Cobre: E2.5
Revisar-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d

## Objetivo
Review do K-459: e2e herdados da develop do front.

## Entregar
- "E2.5 (tech-lead): review do K-459." (E2.5)
- (E2.5, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k459 (repositório do front, branch fix/112-k459-e2e-develop, head 6e792e17 (outro repositório); o selo é só carimbo), revise o commit, que mexe só em testes e2e: o novo CartaoMetrica.expandir() em e2e/pages/CartaoMetrica.ts chamado antes das asserções de b12-fluxo e lacuna-de-valor LV-10, pela decisão P-110-41 (cartão grande abre recolhido; docs/ux/110-expandir-10-linhas.md); as asserções não podem ter sido afrouxadas; e hasTouch true nos blocos de 375 px de apontamento-incompleto-063 e apontamento-qa, pela regra F9a do K-074 (MOB-CA-1 e 2: 44 px com ponteiro de toque, 24 px sem). Diga se algum teste deixou de provar o que provava. Parecer em docs/reviews/112-k459.md com o head no campo commit. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E2.1, E2.2, E2.3, E2.4, E2.6 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k459/e2e/tests/apontamento-qa.spec.ts` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
