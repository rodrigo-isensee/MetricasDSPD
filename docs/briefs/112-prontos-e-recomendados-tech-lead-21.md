Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: fix/112-k466-visao-geral-recom   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: review   Cobre: E2.31
Revisar-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2

## Objetivo
K-466: Review dos recomendados da Visão geral.

## Entregar
- "E2.31 (tech-lead): review do K-466." (E2.31)
- (E2.31, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k466 (repositório do front, branch fix/112-k466-visao-geral-recom, head f89e037b (outro repositório), base develop do front fa17a6a6 (outro repositório), já no remoto do front): o K-466 fez os recomendados do K-463 na Visão geral: o S1 sem dado real vira item da lista do cartão Sustentação com o nome do catálogo e TermoDica; o motivo MOTIVO_ESCALA_NAO_PROJETADA vira frase por fraseDoMotivo em web/src/features/visao-geral/textos.ts (fora do mapa, segue o texto do servidor), na tela e na exportação; blocosVisaoGeral em web/src/features/exportar respeita semDadoReal (aviso e motivo, sem número); testes de FL2 e SUST isolados e da faixa parcial contra sem-dado-real; rótulo do link do nível em ROTULO_LINK_NIVEL. O e2e novo ficou em e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts (só roda com E2E_API_URL e SPA em VITE_FONTE=api). Review do tech-lead: fidelidade aos recomendados do review do K-463 (docs/reviews/111-k463-visao-geral-sem-dado.md na worktree); nenhuma parte sem dado real sai com número na tela nem na exportação; a regra de não publicar estatística abaixo de 20 itens e a de não misturar BusinessMap e Acelerato seguem; se o e2e em tests-api é a saída certa ou se pede outro caminho. Sem o pronto e sem e2e (a fila do assistente usa a máquina). Bloqueante só o que impede o merge. Grave o parecer na worktree do front, em docs/reviews/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.31` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6 · outras delegações
- E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.32, E2.33 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k466/web/src/features/visao-geral/textos.ts` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
