Agente destino: forge:tech-lead
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: feature/098-a2-recorte-todos-os-times   Base: develop   Base-sha: d6b64938bd2c9b52e734432ce198a1215f6154f4
Etapa: review   Cobre: E1.20
Revisar-sha: da131a4392a5b3037b0d1da6a20eab75009891f3

## Objetivo
Review do lote A2 do 098: recorte do Acelerato com as organizações 3 e 13 e 20 equipes.

## Entregar
- "E1.20 (tech-lead): review do A2." (E1.20)
- (E1.20, E2) (E1) nada aqui. (E2) (E1.20) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-a2, revise d6b64938..da131a43 (git diff, só leitura) contra o plano /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/features/098-plano.md (lote A2), a decisão 6 do 098 e as decisões P-110-40 (sem REMOVER EQUIPE e 00. Geral) do pedido 110: acelerato-dominio.json, a marca 098:recorte-todos-os-times nas métricas de sustentação, apoio-l9c sem número fixo (o desvio de ler o JSON em vez do ref_dominio: decida), BusinessMap e Acelerato sem mistura, carga incremental sem sobrescrever histórico, nada de pessoa fora da allow-list. Diga o passo de operação depois do merge (ac:ref-sync e coleta ac --reconhecer-mudanca). Grave docs/reviews/098-a2-recorte.md na worktree com o commit da131a43 e rode forge-check docs (cole o rc). (E3) e (E4) ficam fora. Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.20` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.21, E1.22 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/098-a2-recorte-todos-os-times` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
