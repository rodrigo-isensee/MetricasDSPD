---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k490-o14-textos-front
commit: f6135dc7452ad597b39c0c7fcabae6568686cdb6
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-490 no front, textos do O14 e largura dos rótulos (E4.65)

Intervalo `7cbff856..f6135dc7` do repositório do front (2 commits: `a5972d6` `fix(web): textos do O14 iguais aos do back e largura dos rótulos medida (K-490)` e `f6135dc` `fix(web): rotulos-o14 sem snapshot de servidor (cobertura 100%)`; 6 arquivos, +164 −10). Lido com `git diff`. O `Revisar-sha` do brief (`63304172`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front.

Ferramentas: sem PR aberto para a branch; a suíte inteira fica para o CI do PR, e este parecer não afirma CI verde. Pronto, cobertura completa do web e e2e não rodados (restrição do brief: ficam para o lote). Rodados aqui: `npx vitest run src/features/complementares/o14-textos-largura.test.tsx src/features/complementares/ramos.test.tsx`, 2 arquivos, 45 de 45 verdes. Tamanho: cerca de 35 linhas de código fora testes, dentro do teto H1; um comportamento (o O14 do front igual ao do back), com a largura responsiva como parte do mesmo cartão.

## O que conferi

- **Paridade com o back (referência `k488-o14-textos`, `3f72f248`).** Aviso de sem origem (`web/src/features/complementares/fluxo.tsx:421`): mesma frase do back (`fluxo.tsx:411` de lá), com singular e plural; o front usa o `plural()` do projeto, o back um ternário, mesmo texto. Notas (`notas.ts:95-100`): `oQueE`, `comoSeCalcula` (só entregues), `comoLer` e `meta` idênticos, com `N_ORIGENS` vindo de `ORIGENS_DEMANDA_CAMPO49` do contrato, sem número fixo. Catálogo (`catalogo-metricas.ts:420,424`): pergunta e meta idênticas.
- **Cuidado da nota.** Única diferença de texto: o front diz "Demanda entregue ou criada no período sem origem informada"; o back ainda diz "Demanda sem origem informada". É a recomendação A4 da UX (E4.56, histórico 05:51 e 05:55: pelo `o14.ts`, `semCampo` conta entregues ou criados), mandada ao K-490 para os dois webs; o front está certo e o back ficou para trás (A1).
- **Hook `useLarguraRotuloO14` (`rotulos-o14.ts`).** Sem efeito colateral: `useSyncExternalStore` com assinatura que só registra e remove o ouvinte `change` no mesmo `MediaQueryList`; o snapshot é um booleano (estável, sem laço de renderização). Sem `getServerSnapshot`: o web é SPA sem renderização no servidor, então não há risco. A remoção do ouvinte no desmonte está testada (`ouvintes` volta a 0). Breakpoint `max-width: 639px` corresponde a "abaixo de 640 px".
- **Testes.** Novo `o14-textos-largura.test.tsx`: aviso no singular, no plural e ausente com 0; notas e catálogo por igualdade exata; hook nas duas larguras e na mudança de tamanho com `matchMedia` falso (stub limpo no `afterEach`). Determinísticos. O `ramos.test.tsx` só acompanhou o texto novo.
- **Regras invioláveis.** Só texto e layout; "nunca por pessoa" mantido nos três lugares; nada mistura fontes nem calcula fora da biblioteca.

## Achados

- A1 (recomendado) /home/rodrigoisensee/MetricasDSPD-wt/k488-o14-textos/web/src/features/complementares/notas.ts:100 · o cuidado do O14 no web do back ainda diz "Demanda sem origem informada"; o A4 da UX (E4.56) pedia "entregue ou criada no período" nos dois webs. Cartão no back para a paridade; o front já está certo.
- A2 (recomendado) web/src/features/complementares/rotulos-o14.ts:11 · `corteDoRotulo` copia a fórmula `largura / 6.5` de `components/charts/Barras.tsx:224`; se o Barras mudar, o teste de medida segue verde com o corte real diferente. Exportar a função do Barras e usá-la nos dois lugares.
