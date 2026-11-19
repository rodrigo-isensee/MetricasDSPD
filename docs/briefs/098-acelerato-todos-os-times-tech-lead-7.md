Agente destino: forge:tech-lead
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: review   Cobre: E1.32
Revisar-sha: 409cca1b047602c9e2a76ed664178d366a66ca70

## Objetivo
Review do vocabulário dos times novos do Acelerato (partes 1 e 2).

## Entregar
- "E1.32 (tech-lead): review do vocabulário dos times novos." (E1.32)
- (E1.32, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (head 409cca1b), revise git diff origin/develop...HEAD (só leitura) contra as decisões do dono de hoje no pedido 098 (P-098-3 A, V1 PADRÃO = P4, Q1 A, Q2 A, Q3 A, etapas parecidas A, regra de incidente: só organização DSPD Sustentação com subcategoria INCIDENTE) e os documentos /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/098-d3-vocabulario.md e 098-de-para-categorias-etapas.md. Confira: grafia exata (espaço final), nada inferido além do decidido, mudança de critério registrada com data (T2.6) e marcada, changelog, testes que provam cada mapa, natureza e workflow intocados, regras do CLAUDE.md. Diga também o runbook da homologação (ac:ref-sync com data, coleta ac --releitura --reconhecer-mudanca) e o efeito esperado nas contagens. Grave docs/reviews/098-vocabulario-times-novos.md na worktree com o commit 409cca1b e rode forge-check docs (cole o rc). Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. (E3) e (E4) ficam fora. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.32` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até a82b96ed17c4dc9af246f841893a2e62d303b613fdcfc21e3965e7a0fe53e4c9 (18 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032, ADR 0023
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.33, E1.34 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-vocabulario-times-novos` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
