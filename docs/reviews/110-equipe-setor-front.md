---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-equipe-nome-front
commit: d03d20b02c58a7b094efa535ba7084afa5861947
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: cascata setor para equipe no front (E2.316; delta E2.326)

Intervalo `385b533..dc6dd4ff` do repositório do front (1 commit, `dc6dd4f` `fix(filtros): equipes só do setor escolhido (urgente do dono)`, 4 arquivos, +139 −4). Lido com `git diff`, só leitura. Código fora de teste: 35 linhas em `cascataSetor.ts` e cerca de 40 em `BarraFiltros.tsx`, dentro do teto H1, um comportamento.

Ferramentas: sem `pnpm` nesta revisão (restrição do brief); o teste novo não foi rodado aqui. O front não tem CI com jobs: não há CI de head para citar (pendência já registrada no `110-front-raiz.md`).

## O que conferi

- **`cascataSetor.ts`, `equipesDoSetor`.** Sem setor escolhido ou sem `setorId` em nenhuma equipe (resposta antiga, contrato 0.2.0), devolve a lista inteira; com setor, só as equipes cujo `setorId` está entre os setores escolhidos; equipe sem `setorId` sai quando há setor. Correto e coberto em `cascataSetor.test.ts`.
- **`equipesForaDoSetor`.** Seleção menos as permitidas; sem a relação, não tira nada. Correto e coberto.
- **`BarraFiltros.tsx`.** A lista de Equipe e a contagem de equipes somadas usam o mesmo filtro, só no BusinessMap; `remover` e `limpar` zeram o anúncio. Sustentação não é tocada.
- **Regras invioláveis.** Nada de cálculo, pessoa, credencial nem mistura BM x AC; a filtragem é de opções de filtro, não de métrica.
- **Testes.** `setor.test.tsx` cobre a lista restrita e a cascata com anúncio, pela interface.

## Delta E2.326 (voltas E2.317 e E2.322)

Delta lido: `forge-check parecer delta docs/reviews/110-equipe-setor-front.md` (rc=0), intervalo `dc6dd4ff..b4b95fa5`, 7 arquivos no domínio: `pnpm-lock.yaml`, `web/package.json`, `BarraFiltros.tsx`, `cascataSetor.ts`, `useFiltros.ts` e os testes `cascataSetor.test.ts` e `setor.test.tsx`. Commits `5ecf0ce`, `66e2720`, `b4b95fa`. Código fora de teste do delta: cerca de 45 linhas, dentro do teto H1.

- **A1, resolvido.** `web/package.json` fixa 0.3.0 em `contratos`, `metricas` e `mock`; o lock acompanha no mesmo commit (`66e2720`), especificador e versão 0.3.0 nos três (o lock anterior ainda dizia 0.1.0). O `node_modules` da worktree tem `contratos` 0.3.0 com `equipes[].setorId` opcional no esquema.
- **A2, resolvido.** `cascataSetor.ts:8` deriva `OpcaoEquipe` de `OpcoesFiltroDto` do contrato; `setorDe` sem cast; o `as unknown as` saiu de `setor.test.tsx`. A equipe `setorId: null` do teste virou campo ausente, que é o que o contrato admite (opcional, sem nulo). Ver A6.
- **A3, resolvido.** A cascata virou `comCascata` (`useFiltros.ts:112`), aplicada na leitura (`:223`, que alimenta a normalização da URL com `replace`, logo cobre link e memória restaurada), em `lerAgora` (`:359`) e em `aplicar` (`:371`), por onde passam `definir`, `remover` e `limpar`. A barra só anuncia (`definirComAviso`). Testes novos: chip de um de dois setores removido e link com equipe de outro setor (URL corrigida, sem chip).
- **A4, resolvido.** `opcoesEquipe` no lugar do nome sombreado.
- **A5, resolvido no comportamento.** Teste em Sustentação com opções que trazem `setorId` e troca de prioridade: a equipe fica e nada é anunciado. A Sustentação não tem filtro de setor, então a guarda de domínio (`useFiltros.ts:116`) é redundante com a de setor vazio e o teste não a distingue; fica como defesa.
- **Regras invioláveis.** Sem cálculo, sem pessoa, sem mistura BM x AC (a cascata só age em `businessmap`).

## Delta E2.334 (cobertura E2.333)

Delta lido: `forge-check parecer delta docs/reviews/110-equipe-setor-front.md` (rc=0), intervalo `b4b95fa5..d03d20b0` (`b8cd8ea` só trouxe os pareceres), 2 arquivos no domínio: `BarraFiltros.tsx` (+9 −4) e `setor.test.tsx` (+14). Commit `d03d20b`.

- **Ramos mortos: confirmado.** `f.equipe` vem de `lerFluxo` (`codec.ts:109`), que passa por `lerLista` com `idsDe(opcoes, 'equipes')`: com opções carregadas, id fora delas vai para `invalidos` e não entra na seleção (`codec.ts:41-43`). O `?? id` só valia sem opções, e aí `o?.dominio` não é `businessmap` e `fora` é vazio. O `?? []` saiu junto: `o.equipes` só é lido sob a guarda de domínio, que estreita o tipo.
- **Comportamento.** Mesmos nomes, mesmo singular e plural, Sustentação sem anúncio. Uma diferença observável: a ordem do anúncio passou a seguir a ordem das opções, não a da seleção na URL (A8). Sem efeito em regra inviolável.
- **Teste novo.** `setor.test.tsx:339`: duas equipes saem e o texto usa "saíram" e "pertencem"; cobre o ramo plural de `BarraFiltros.tsx:203`. Não rodado aqui (sem `pnpm` pelo brief).

## Achados

- A1 (bloqueante) web/package.json:24 · resolvido em 66e2720: 0.3.0 fixado nos três pacotes e lock regenerado no mesmo commit.
- A2 (bloqueante) web/src/features/filtros/cascataSetor.ts:8 · resolvido em b4b95fa: tipo derivado de `OpcoesFiltroDto`, sem cast, sem `as unknown as` no teste.
- A3 (bloqueante) web/src/features/filtros/useFiltros.ts:112 · resolvido em 5ecf0ce: `comCascata` na leitura, em `lerAgora` e em `aplicar`; testes de chip removido e de link.
- A4 (recomendado) web/src/features/filtros/BarraFiltros.tsx:218 · resolvido em 5ecf0ce (`opcoesEquipe`).
- A5 (recomendado) web/src/features/filtros/setor.test.tsx:358 · resolvido em 5ecf0ce: teste em Sustentação; a guarda de domínio é redundante ali (sem setor) e não é distinguível por teste.
- A6 (recomendado) web/src/features/filtros/cascataSetor.ts:8 · no contrato 0.3.0, `OpcoesFiltroFluxo.equipes` é `OpcaoFiltro[]` sem `setorId` e `OpcoesFiltroDto` tem o campo; o front lê por compatibilidade estrutural. Alinhar a interface ao esquema na próxima versão do contrato.
- A7 (recomendado) web/src/features/filtros/BarraFiltros.tsx:232 · remover o chip de um setor tira a equipe dele em silêncio (`envolver` zera o anúncio); só `definir` anuncia quem saiu. Levar à revisão de UX se o aviso vale também no chip.
- A8 (recomendado) web/src/features/filtros/BarraFiltros.tsx:224 · o anúncio segue a ordem das opções, não a da seleção; o teste do plural usa as duas na mesma ordem e não distingue. Se a ordem importa, mapear `fora` pelos nomes das opções e testar com a URL fora de ordem.

## Pendente

- `pendente:` o teste novo e a suíte do front não rodaram nesta revisão (sem `pnpm` pelo brief); o `pnpm run pronto` do front verde no head `d03d20b0` é PQ do autor, conferido pelo Jarvis antes do merge.
- `pendente:` CI do repositório do front, já registrado no `110-front-raiz.md`.
