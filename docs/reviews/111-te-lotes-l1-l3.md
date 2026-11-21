---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: feature/110-te-lotes
commit: 24999aa7ad475aae479b41b93844067d4f2ba0f3
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: lotes L1 a L3 do plano das táticas e estratégicas (E1.5)

Escopo: `git diff d6c1f11f..35defd4c` (3 commits: a915d695 L1 e L2, a6e31c42 L3, 35defd4c lint), conferido contra o plano `docs/architecture/110-plano-taticas-estrategicas.md` (seção 1, L1 a L3 da seção 2, seção 5) e as decisões Q-5 (pedido 111) e D-T7 (pedido 110). Revisão só por leitura: o brief proíbe pnpm, então nenhum teste rodou aqui. Ainda não há PR nem CI (`gh pr list --head feature/110-te-lotes` vazio).

## O que está certo
- **Versões de critério (T2.6):** três constantes novas em `packages/metricas/src/core/criterios.ts` (`t7-dado-real` afeta `T7` e `EI_FL2`; `e5-dado-real` afeta `E5`; `e1-e9-segmento-unico` afeta `E1`, `E9` e `EI_FL3`), com data 2026-11-20, depois do marco zero, e registradas em `VERSOES_DA_BIBLIOTECA`. Os ids e o `afeta` são os do plano, e `criterios.te-lotes.test.ts` os fixa.
- **Q-5:** E1 (`e1.ts`), E9 (`e9.ts`) e EI_FL3 (`ei.ts`) caem para um segmento só, `todos` / "Todos os projetos", sem o filtro de tipo. Percentil e P85 continuam saindo pela biblioteca (`estatistica`, `percentisDe`, `amostraBM`, `estatisticaEspera`, `publicavel`), com o mínimo de 20.
- **Testes que caem se a regra regredir:** E1 com 12 + 8 = 20 publica e 12 + 7 não publica, e os 19 pontos saem mesmo assim (`fixtures.cobertura.test.ts`). E9 tem a mesma fronteira (`e9.test.ts`). EI_FL3 com 12 Iniciativa + 12 Melhoria dá um segmento com n = 24 (`businessmap.test.ts`). Se o filtro de tipo voltar, os três caem.
- **Mapa real:** `origem.ts` recebe T7, EI_FL2, E5, E1, E9 e EI_FL3 com o comentário do pedido e da decisão. Os testes de origem (contratos, server F6 e QA F6) acompanham a mudança.
- **Visão geral:** `esperaInvisivel` passa a `FL1, FL2, FL3, SUST` e `semDadoReal` fica só com `estrategico` (`visaoGeral.test.ts`, `painel-real-f6.test.ts`). É o efeito esperado de EI_FL2 e EI_FL3 reais.
- **Regras invioláveis:** só BusinessMap, sem tocar o Acelerato. O E9 expõe código e título do card de projeto, que não são dado de pessoa. Não há dado de pessoa novo, e cada métrica fica numa granularidade só: T7, E5 e EI_FL2 em frente; E1, E9 e EI_FL3 em projeto.

## Delta da volta (E1.10, commit 7d7100c4)
Revisado só `git show 7d7100c4` (21 arquivos), contra os achados da rodada anterior (head 35defd4c) e os textos da UX em `docs/ux/111-te-l3-textos.md`. Leitura só; sem pnpm.
- A1 resolvido: as fotografias de E1, E9 e das quatro EI_* foram refeitas (`const` 'todos', `referenciaP85` única e obrigatória no E9, 'todos' no enum das EI_*), batem com `tambem.ts:265-267` e `e9.ts:55-57`, e as páginas `docs/contratos/metricas/` acompanham. A quebra está registrada em `docs/api/metricas.md` (Q-5, mudança incompatível aceita); `aceitas.json` volta vazio, como manda o aceite de uso único. O docs:check verde fica com o PQ do autor e o CI do PR.
- A2 resolvido: `CartaoEI.tsx:160-162` trata 'todos' como segmento único (sem abas, sem prefixo nem sufixo de tipo); a SUST segue com Prioridade. O teste `espera-invisivel.test.tsx:72-84` cobre a ausência de tablist e de "Todos os projetos" no título e na leitura.
- A3 resolvido: `CartaoE1.tsx` perdeu o `SeletorLocal` e o `useParametroLocal('e1')` (link antigo com `?e1=` é ignorado); leitura e descrição da dispersão com o texto da UX. O teste `estrategico.test.tsx:46-68` (fixture em :46, caso em :51) injeta o contrato novo e prova zero abas e a leitura sem "projetos de Todos os projetos".
- A4 resolvido: notas do E1, do E9 e do EI do FL3 iguais, palavra por palavra, às seções 1, 3 e 4 do texto da UX.
- A5 resolvido: `docs/api/metricas.md:158` e `:179` e `regras.ts:794` descrevem a referência única.
- A6 segue pendente para o merge: as três versões continuam com `data: '2026-11-20'` (`criterios.ts:431`, `:443`, `:455`). Só vale como está se o merge na `develop` sair em 2026-11-20; em outro dia, data e id mudam antes de integrar.

## Achados
- A6 (recomendado) packages/metricas/src/core/criterios.ts:431 · Segue pendente: as três versões (:431, :443, :455) estão em 2026-11-20. Se o merge na develop sair noutro dia, ajuste data e id antes de integrar (a marca no gráfico depende disso, T2.6).
- A7 (recomendado) web/src/features/espera-invisivel/components/CartaoEI.tsx:172 · Sem prefixo de segmento, a leitura ok do FL3 começa em minúscula ("o cliente espera…"); a UX pede "O cliente espera…". O FL2 já tinha o mesmo defeito. Capitalize quando `nome` for vazio.
- A8 (recomendado) packages/contratos/src/metricas.ts:270 · O comentário ainda diz que o EI-FL3 tem o tipo de projeto como dimensão (abas), o que contradiz a Q-5. Atualize o comentário no próximo toque.

## Ferramentas
Nenhuma rodou: o brief proíbe pnpm. O A1 vem da leitura de `tools/docs-contratos/src/fotografias.ts:95-106` (mudar `const` ou acrescentar valor a enum conta como INCOMPATÍVEL) somada às fotografias que não mudaram no diff. O A2 vem de `CartaoEI.tsx:160` (`segmentado = !!d?.segmentoPor`) e do mock do web, que resolve `@metricas-dspd/metricas` pelo código-fonte (`workspace:*`, `exports ./src/index.ts`). Na volta, o autor confirma os dois com `pnpm run pronto`, que inclui o docs:check e a suíte do web.

## Pendências fora deste review
- QA (E1.6) e a conferência de amostra só leitura na base atual, que o plano exige antes do merge de lote que entra no mapa real.
