Agente destino: forge:tech-lead
Pedido: 116-setor-no-acelerato
Tipo: review
Etapa: review   Cobre: E2.10

## Objetivo
Revalida o review do B2 do 116 pela volta.

## Entregar
- "E2.10 (tech-lead): revalida o review do B2 do 116 pela volta (b9d9a4604)." (E2.10)
- (E2.10) Seu parecer docs/reviews/116-b2-opcoes-setor.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/b2-116 (branch feature/116-b2-opcoes-setor) reprovou o 4e1f3984 (outro repositório) por A1 (equipe ligada ao setor por nome exato). Com revalida: sim, olhe só o delta 4e1f3984 (outro repositório) a b9d9a4604 (outro repositório): slug na junção com o teste da sonda S1, teste do aviso vazio (M3), caso .pg com setor_equipe real e equipe versionada (o assistente roda), textos atualizados, teste renomeado. Atualize o parecer. Vitest de tests/opcoes e tests/referencia com --maxWorkers=1; NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.10) (E1) aqui, opções. (E2) aqui, setor da equipe. (E3) aqui, cascata.

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E2.10` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até 5913fb967ba7804f0c3494a9badfc76db12fad471d0f9070e68de92be5341a39 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-116/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
