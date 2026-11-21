# Revisão de UX · K-466 · Recomendados da Visão geral (E2.33)

Escopo: `web/src/features/visao-geral/VisaoGeralPage.tsx` (CartaoNivel, CartaoNivelSemDado), `textos.ts` (ROTULO_LINK_NIVEL, fraseDoMotivo), `web/src/features/exportar/modelo.ts` (blocosVisaoGeral) e `desenhista.ts`. Base: head f89e037b, comparada com a revisão do K-463 (`docs/ux/111-k463-visao-geral-sem-dado-revisao.md`, A5 e A6). Leitura de código e testes (`lido`); nada medido e nenhum comando rodado. Não afirmo CI verde; cito o PQ do autor (2130 testes, cobertura 100%).

## Resolvidos do K-463

- A5 (rótulo "S1" nu) resolvido: o item mostra o nome do catálogo "Primeiro atendimento e restauração" (`VisaoGeralPage.tsx:159`) com as dicas MTTA e MTTR (`:160-161`). `lido`.
- A6 (bloco fora da lista) resolvido: o S1 é um `<li>` dentro da `<ul>` do cartão (`:157`), então leitor de tela o conta como item da lista. `lido`.
- O motivo técnico deixou de aparecer cru: `fraseDoMotivo` (`textos.ts:39`) traduz `MOTIVO_ESCALA_NAO_PROJETADA` e a mesma função serve a tela (`:60`) e a exportação (`modelo.ts:489`), então não divergem. Fora do mapa, mostra o texto do servidor, sem quebrar. `lido`.
- Rótulo do link num só lugar (`ROTULO_LINK_NIVEL`), igual no cartão com dado e no sem dado; o nome visível é o nome acessível. `lido`.
- Exportação: o bloco sem dado real sai com "Sem dado real" (negrito, âmbar, mas com texto), "Motivo: ..." e sem base, tabela nem critérios (`desenhista.ts:135-142`); BusinessMap e Acelerato seguem em seções separadas (S1 com fonte Acelerato). `lido`.

## Achados

- A1 (recomendado) web/src/features/exportar/modelo.ts:552 · O bloco do S1 na exportação sai como "S1 · Visão geral · S1", código nu, o mesmo problema que a tela corrigiu. Usar o nome do catálogo no título (ex.: "Visão geral · Primeiro atendimento e restauração (S1)"). Quem recebe o arquivo não tem as dicas de termo.
- A2 (recomendado) web/src/features/visao-geral/textos.ts:36 · A frase usa "na base", que é jargão do time, e não diz o efeito nem o que esperar. Sugestão (confirmar com o dono): "A escala de prioridade (P1 a P5) dos chamados ainda não está disponível; por isso este indicador não é calculado por prioridade." Hoje a pessoa fica sem saber se é falha ou se vai passar.
- A3 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:137 · Com o S1 sem dado e os demais indicadores bons, o selo do cartão pode dizer "Dentro da meta" (status vem do servidor), enquanto o S1 não foi avaliado. É a mesma contradição que o A1 do K-463 resolveu na faixa. Hipótese: não verifiquei como o servidor calcula `status` sem o S1. Confirmar com o arquiteto/back; se o status ignora o S1, qualificar o selo (ex.: "Dentro da meta, sem o S1") ou testar o caso.

Sem achado bloqueante.

## Observações sem achado

- O `EstadoSemDadoReal` dentro do `<li>` tem `role="status"`: leitor de tela pode anunciar o aviso ao montar, aceitável e igual ao cartão do nível. `lido`; leitor de tela sem medição, o QA mede.
- O e2e do S1 só roda com a API (`e2e/tests-api`); o ramo fica coberto no vitest (`ramos.test.tsx:212-235`). Aceito, sem mock em worker.
