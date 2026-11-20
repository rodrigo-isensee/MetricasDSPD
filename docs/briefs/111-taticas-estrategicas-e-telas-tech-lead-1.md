Agente destino: forge:tech-lead
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: fix/110-k431-worklog-teto   Base: develop   Base-sha: 1276366fa4bbf1dcc924d6116313f5a92324c515
Etapa: review   Cobre: E2.2
Revisar-sha: 4d78cedd4493e3ab515166e2aac4b1807d25295d

## Objetivo
Review da K-445 (F2b).

## Entregar
- "E2.2 (tech-lead): review da K-445 (F2b)." (E2.2)
- (E2.2, E2) (E1) nada aqui. (E3) nada aqui. (E2) Revise a branch feature/ux-marcadores-ocultas do front, head 2d890f8 (outro repositório), na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f2b (o selo é só carimbo). Ela sai da F5 (2d5ad93 (outro repositório)): revise só git diff da F5 até HEAD (git só leitura) contra o item U2 da linha F2 de /home/rodrigoisensee/MetricasDSPD-wt/k443-isencao-link/docs/ux/110-k074-k075-fatias.md (Marcadores de métricas ocultas: mostrar / esconder; padrão mostrar; com esconder somem os marcadores e a linha do topo segue com a contagem). Confira a chave própria no localStorage, valor ausente ou inválido = mostrar, testes que caem se a regra regredir e o teto de 150 linhas de código. Grave o parecer com Write em docs/reviews/110-k445-marcadores-ocultas.md na worktree do front, com o head no campo commit. Sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até a399d2c22b82efd94187d053af78269a166d94987e075e0dd45536700f4467a7 (27 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E2.2 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.3, E2.4 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f2b/docs/reviews/110-k445-marcadores-ocultas.md` · o parecer existe na worktree do front
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
