Agente destino: forge:qa-engineer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: feature/111-te-l4   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: review   Cobre: E1.19
Revisar-sha: 8120fdbe06b590f23ea761192a98c79722553d6e

## Objetivo
QA do lote L4: T12 com a volta do compromisso para qualquer coluna anterior (Q-4).

## Entregar
- "E1.19 (qa-engineer): QA do L4 (T12, Q-4)." (E1.19)
- (E1.19, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l4 (repositório do back, branch feature/111-te-l4, head 8120fdbe, sobre o L1 a L3), teste o L4 contra a decisão do dono Q-4 de 2026-11-20 10:10 e a seção L4 do plano (/home/rodrigoisensee/MetricasDSPD-wt/plano-taticas-estrategicas/docs/architecture/110-plano-taticas-estrategicas.md): volta do compromisso para qualquer coluna de ordem menor que a menor ordem de compromisso do mesmo quadro conta; volta de trabalho para backlog não conta; descarte não conta; card que volta duas vezes conta uma; card sem área em Área não informada, por último, nunca inferido; abaixo de 20 itens não publica; versão de critério com data afetando só o T12; T12 fora do mapa real. Rode com 2 workers (--maxWorkers=2) os vitest de packages/metricas e o do server sem pg; procure caso de fronteira não coberto (duas colunas de compromisso com a mesma ordem, quadro sem coluna de compromisso). Mutante: trocar a comparação de ordem por menor ou igual derruba um teste. Parecer em docs/qa/111-te-l4.md com frontmatter (ADR-0004) e o head no campo commit. Sem commit, sem git stash, nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.19` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.19 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.20, E1.21, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20 · outras delegações
- E2.21, E2.22, E2.23, E2.24, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l4/packages/metricas/src/businessmap/t12.ts` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
