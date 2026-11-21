Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: review
Branch: fix/112-k482-natureza-projeto   Base: develop   Base-sha: 8de0e42b591a46cf7b3215c18bbfffd761028565
Etapa: review   Cobre: E1.40
Revisar-sha: a2cefba3f5367657863a40a01b4512c0f3328df0

## Objetivo
K-482: Delta do review depois do merge da develop e do hash do web.

## Entregar
- "E1.40 (tech-lead): delta do review do K-482." (E1.40)
- (E1.40, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza (branch fix/112-k482-natureza-projeto): revalidação só do delta entre 2cd0229bbc75d921863eb5862c4d0a36c9a3a071, que o seu papel aprovou, e o head a2cefba3: o merge da develop atual (674c7301, sem conflito, traz o L6) e o commit que troca só o hash das extensões em web/src/data/mock/nucleoMock.paridade.test.ts (antigo para o novo, com comentário; base e Acelerato iguais), que derrubou o pronto do web no lote. Confira que as 4 condições do review E2.25 seguem valendo com a develop nova e que nenhum outro hash mudou. Para o commit novo, leia o git diff entre o merge e o head. Diga também se o comentário antigo com o hash velho em e2e/tests-api/tatico-011-lote2.spec.ts:11 entra agora ou vira cartão. Regrave o seu parecer na worktree com a ferramenta Write (a versão atual ficou sem registro de autoria), acrescentando uma seção de revalidação com o head novo (e o commit do frontmatter), sem reescrever o resto; sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. Sem o pronto, sem pg e sem e2e.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.40` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- revalidação (H3, R-REVIEW): leia só o parecer delta do seu parecer do K-482, rodando o forge-check parecer delta dentro da worktree k482-natureza; fora do domínio do parecer nada se relê

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.41 · outras delegações
- E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza/web/src/data/mock/nucleoMock.paridade.test.ts` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
