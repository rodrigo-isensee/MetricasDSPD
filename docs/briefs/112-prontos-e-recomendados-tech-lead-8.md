Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: fix/112-k174-lote2   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: review   Cobre: E1.17
Revisar-sha: 436c4313666b9e9ea39e47c8a28a58ba6a3c0260

## Objetivo
Review do lote 2 do K-174 e decisão se ele entra.

## Entregar
- "E1.17 (tech-lead): review do lote 2 do K-174 e decisão se ele entra." (E1.17)
- (E1.17, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k174-lote2 (repositório do back, branch fix/112-k174-lote2, head 436c4313), revise o commit contra o lote 2 do plano aprovado do K-174 (docs/architecture/112-k174-docs-contratos-carga.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/arq-112): caminho rápido em horasUteisEntre com as condições, os limites de 8,64e15 e 1440, a guarda combinarParcelas contra BigInt, igualdade bit a bit (Object.is) com o laço antigo, S1 a S5, sorteios extremos, 9 de 9 mutantes caindo (inclusive o da condição 1, que o plano dava como equivalente: corrija a nota no seu parecer), cobertura de 100%, a biblioteca T2.5 como único caminho. Decida e registre: o autor não mediu ganho no gerarBaseMock (mediana parecida, ruído maior) e o ganho esperado está nas métricas de idade (M0c, que o QA mede em paralelo); se a complexidade nova na biblioteca de tempo não se paga, o lote 2 não entra e o K-174 fecha pelo lote 1 (diga o critério). Parecer em docs/reviews/112-k174-lote2.md, dentro dessa worktree, com o head no campo commit. Git só leitura, sem pnpm que escreva, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.17` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.18, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k174-lote2/packages/metricas/src/core/calendario.ts` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
