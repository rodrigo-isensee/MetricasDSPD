Agente destino: forge:ux-designer
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: fix/098-a2-rotulos-origem   Base: develop   Base-sha: 5c3135314bb867afbf72ecf1a99aaab1bb6ed683
Etapa: review   Cobre: E1.28
Revisar-sha: c3cba39dc78fb5e60b596eb5a06287df91fd1594

## Objetivo
A3 do plano 098: texto do recorte da Sustentação para todos os times do Acelerato.

## Entregar
- "E1.28 (ux-designer): A3, texto do recorte da Sustentação para todos os times." (E1.28)
- (E1.28, E2) (E1) nada aqui. (E2) Leia docs/architecture/features/098-plano.md (linha A3) e docs/architecture/098-d3-vocabulario.md (passo 3). A tela da Sustentação no front (repositório protheus/metricas-dspd-frontend, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-termos, web/src/features/sustentacao/VisaoSustentacao.tsx:64) ainda descreve o recorte como 'SSSC' das três equipes antigas. Agora entram todos os times do Acelerato das organizações 3 e 13 (decisão 6 do dono), e os chamados com prioridade, categoria ou etapa ainda não cadastradas aparecem sem prazo ou sem tipo, contados. Escreva em /home/rodrigoisensee/Metricas/MetricasDSPD/docs/ux/098-a3-texto-recorte.md o texto novo do recorte e da nota dos não cadastrados, em linguagem de gestor (o dono pediu sistema autoexplicativo e rejeitou jargão), sem listar equipes nem nomes de pessoa e sem 'SSSC' fixo, com critérios de aceite testáveis e os testes que mudam (web/src/features/operacional/visoes.test.tsx, e2e/tests/b3-sust-ei-vg.spec.ts:13). (E3) e (E4) ficam fora. Só Write, sem commit. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.28` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até 2d2a0a1fcfb4e2648f4bd9dd03547d525303811db3c8fe7f63053807193a4e88 (13 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032, ADR 0023
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-a2-rotulos-origem` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
