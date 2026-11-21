Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: docs/112-k174-k274-arquitetura   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: review   Cobre: E1.10
Revisar-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d

## Objetivo
Delta do review do plano do K-174 e review do discovery do K-274.

## Entregar
- "E1.10 (tech-lead): delta do review do plano do K-174 e review do discovery do K-274." (E1.10)
- (E1.10, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/arq-112 (repositório do back, branch docs/112-k174-k274-arquitetura, sem commit ainda): (1) releia no plano docs/architecture/112-k174-docs-contratos-carga.md só o trecho do lote 2 que o arquiteto reescreveu pelo seu A1 (Number.isSafeInteger, limites de 8,64e15 e 1440, guarda final da soma, sorteios extremos, tabela de mutantes com dois equivalentes e a função interna pura combinarParcelas testada contra BigInt, que é desenho novo) e as linhas perto de 133 e 135, que ficaram citando os mutantes antigos e cinco condições (diga se isso bloqueia); atualize o parecer docs/reviews/112-k174-plano.md com Edit; (2) revise o discovery docs/architecture/112-k274-todos-os-times.md: a 0045 já na develop e na homolog, os 47 nomes provisórios saindo com uma projeção depois dela, os lotes T0 a T2, B0, B2 (renumeração), B3, C1, C2 e A3, os riscos (pessoa, fontes separadas, nada escrito no Acelerato) e as perguntas ao dono; parecer em docs/reviews/112-k274-discovery.md. Os dois pareceres dentro dessa worktree, com o campo commit igual ao head da branch. Git só leitura, sem pnpm que escreva, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.10` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/arq-112/docs/architecture/112-k274-todos-os-times.md` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
