---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-marco-zero-criterio
commit: 78fee612ba16b392389ab2245db3a6694f39f69c
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: marco zero da T2.6 (pedido 110, E2.113)

Review independente: esta instância não escreveu a mudança. Lido: `git diff origin/develop...78fee612`, só leitura, na worktree `110-marco-zero`. São 10 arquivos (+98/−39) em três commits: `d3078c44` feat, `ecddb0c4` merge da develop e `78fee612` docs. As referências são a P-110-29 = A (DECISÃO DO DONO de 2026-11-18 16:50, `docs/pedidos/110-ship-to-production.md:199`), a T2.6 e as regras invioláveis do `CLAUDE.md`.

## Parecer
**Aprovado.** A mudança implementa a P-110-29 = A no único ponto onde as marcações nascem. Ela não apaga nenhum registro e não cria cálculo fora da biblioteca.

- **Ponto único:** `MARCO_ZERO_CRITERIO = '2026-11-19'` está em `packages/metricas/src/core/criterios.ts:461`. O filtro `v.data.slice(0, 10) >= marco` fica em `marcacoesNoPeriodo` (`:482`), e `criteriosDe` repassa o `marco` (`:491-501`). O `git grep` mostra que só três lugares de produção chamam `criteriosDe`: `businessmap/comum.ts:104` (BM e apontamento, que passa por ele), `acelerato/comum.ts:53` (AC) e `pesquisa/pv1.ts:122` (pesquisa). Nenhum deles passa `marco`, então todos usam o padrão. O `criteriosDe` de `web/src/features/exportar/modelo.ts:475` é outra função: ele monta o texto das notas da exportação com a lista inteira de versões, sem filtro de data. É ali que o registro continua aparecendo, como manda a decisão.
- **Regra da decisão:** antes do marco não marca; no marco e depois marca (`>=`). A comparação usa o mesmo prefixo `AAAA-MM-DD` que o `diaDeIso` usa (`core/calendario.ts:110`), então a fronteira do dia é coerente. O filtro só remove itens da saída. `VERSOES_DA_BIBLIOTECA`, `ref_versao_criterio` e a lista recebida não mudam, e o teste novo confere isso (`criterios.marco-zero.test.ts:38`). Histórico preservado.
- **Teste novo** (`packages/metricas/src/core/criterios.marco-zero.test.ts`): roda sobre o módulo real (`vi.importActual`). Cobre a constante, a versão anterior (`2026-11-18`), a versão no marco e depois dele, série e janela vazias e a mistura em ordem de data. Os mutantes das duas guardas morrem na leitura: tirar o filtro reprova "versão anterior ao marco não marca", e trocar `>=` por `>` reprova "versão no marco e depois do marco marca". Não rodei a suíte por restrição do brief (sem pnpm). O PQ do autor diz `pronto` rc 0 no `78fee612`.
- **Setup `testes-marco-zero.setup.ts`:** ligado em `vitest.config.ts:9`, ele troca o padrão por `0000-01-01` só nos testes de `packages/metricas`. Quem passa `marco` explicitamente é respeitado (`a[3] ?? SEM_MARCO`). Ele não esconde nenhum caso real de produção, por dois motivos. Primeiro, os testes do `server`, que não carregam esse setup, exercitam o caminho real (padrão `2026-11-19`) pela API: TENDENCIA_FLUXO e TENDENCIA_SUST passam por `comum.ts`, e O1, O2, O5, O19 e BLOQUEADOS passam por `marcacoesNoPeriodo`. Segundo, os testes legados do pacote provam a mecânica de cruzar a data, de métrica afetada e de herança da tendência, e essa mecânica não muda. O custo é o A1 abaixo: o padrão do pacote fica invisível para qualquer teste futuro dentro de `packages/metricas`.
- **Os 4 testes do server:** `corte-serie-o1-075.test.ts:17-27`, `painel-real-f6.test.ts:641-647`, `tendencia-fluxo-real-l5.test.ts:116-119` e `tendencia-sust-real-l7.test.ts:76-79`. Eles passaram a esperar a ausência da marca, e é isso que a decisão manda para versões de 2026-11-01 e da virada das tendências, todas anteriores ao marco. O `corte-serie` ainda confere que o registro continua em `VERSOES_DA_BIBLIOTECA`. Perda: o `afeta` das versões reais deixou de ser provado (A2).
- **Contratos regenerados** (`78fee612`): em `PV1.md` e `TENDENCIA_SUST.md`, a mudança fica só dentro das marcas de gerado e na data de revisão. As versões só apareciam no **exemplo** JSON. Na origin/develop, o `git grep` de `pesquisa-q-v2` e de `criterio-2026-06-01` em `docs/contratos` só acha essas linhas do exemplo, e as versões fictícias do mock (`packages/mock/src/criterios.ts`, `pesquisa.ts:181`) são anteriores ao marco. As páginas, portanto, não perderam nenhum registro. O que sumiu foi a marcação no exemplo, como esperado. No sistema, o registro segue visível no catálogo (`web/src/features/dados/MudancasCriterio.tsx`, por `useCriterios`, sem filtro de data), nas notas da exportação e no cabeçalho `X-Versao-Criterio`. Nada disso foi tocado (diff sem `server/src` nem `web/src`).
- **Versão do pacote:** a mudança não pede versão nova agora. Os três pacotes ainda estão `private: true`, `0.1.0` (`packages/metricas/package.json:3-4`), e a publicação da ADR 0034 não começou: a prova do item 9 está pendente. Quando ela começar, a ADR 0034 item 4 já cobre o caso: toda mudança de `metricas` sobe a versão dos três, e esta vai junto na primeira versão publicada.
- **Tamanho e commits:** cerca de 36 linhas de código fora testes e docs, um comportamento só, dentro do H1. As mensagens seguem Conventional Commits em português, e a regeneração dos docs ficou num commit à parte.
- **Ferramenta:** `forge-check docs`, citado nas provas do relatório. A suíte completa fica com o CI do PR, e ainda não há PR.

## Achados
- A1 (recomendado) packages/metricas/src/testes-marco-zero.setup.ts:11 · o mock global troca o padrão do marco em todo teste do pacote; um teste futuro que queira provar o caminho de produção dentro de `packages/metricas` vê `0000-01-01` sem aviso. Alternativa mais estreita: legados passam `marco` explícito, ou o setup vira opt-in por arquivo.
- A2 (recomendado) server/tests/painel-real-f6.test.ts:647 · com o marco, a asserção do O3 (e a do período antes da data em `corte-serie-o1-075.test.ts:29`) passa no vazio, e o `afeta` real das versões de bloqueio deixa de ser provado; passar `marco: '0000-01-01'` explícito numa asserção devolve a prova da métrica afetada.
- A3 (recomendado) packages/mock/src/criterios.ts:8 · as versões fictícias são todas anteriores ao marco: o modo mock e os e2e nele não mostram mais marca de critério (spec de UX 7.5, item 6); a renderização fica só com fixture nos testes da web. UX e QA decidem se vale uma versão fictícia nova.
