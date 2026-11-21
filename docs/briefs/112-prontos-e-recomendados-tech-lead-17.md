Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: fix/112-k479-pronto-versao-pacotes-front   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: review   Cobre: E1.27
Revisar-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2

## Objetivo
K-479 no front: Review da checagem de pacotes defasados no pronto.

## Entregar
- "E1.27 (tech-lead): review do K-479 no front." (E1.27)
- (E1.27, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k479 (repositório do front, branch fix/112-k479-pronto-versao-pacotes-front, head 199cb587 (outro repositório), base develop do front fa17a6a6 (outro repositório), já no remoto do front): o K-479 pôs no início do pnpm run pronto da raiz o scripts/checar-pacotes.mjs, que confere se a versão instalada de cada @metricas-dspd/* atende à faixa declarada (exata, ^ e ~; workspace:, link:, >=, || e tag não bloqueiam) e para com a mensagem e o pnpm install; teste scripts/checar-pacotes.test.mjs (node --test, 18 casos) em test:pacotes, que não entrou no pronto; scripts/ entrou no format. O incidente da F5 foi aqui: web declarava 0.4.0 e tinha 0.3.0 instalado. A versão anterior, no back, foi reprovada no review E1.21 (A1). Classe C (sensível da catraca e package.json). Review do tech-lead: o caso da F5 agora é pego; o comparador de ^ ~ e exata (0.x, 0.0.x, pré-release) sem bloqueio em falso; se o teste deveria rodar em algum lugar automático (test:pacotes fora do pronto e da CI fica sem guarda) e o que recomendar; o eslint ignora scripts/. Bloqueante só o que impede o merge. Não rode o pronto inteiro nem e2e (a fila do assistente usa a máquina); o teste do script e a leitura bastam. Grave o parecer na worktree do front, em docs/reviews/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.27` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.28, E1.29, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12 · outras delegações
- E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k479/scripts/checar-pacotes.mjs` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
