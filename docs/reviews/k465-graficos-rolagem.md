---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k465-graficos-recomendados
commit: 9c43a9c74f45a8c39e14126567352ac6a682bcff
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-465 no front, rolagem interna acima de 720 px e provas dos gráficos com muitas categorias (E4.96)

Intervalo `3073f70..9c43a9c` do repositório do front (1 commit: `9c43a9c` `feat(graficos): rolagem interna acima de 720 px e provas em navegador dos gráficos com muitas categorias (K-465)`; 9 arquivos, +385 −13). Lido com `git diff`. O `Revisar-sha` do brief (`fece0281`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front.

Ferramentas: sem PR aberto para a branch; a suíte inteira, e2e incluso, fica para o CI do PR, e este parecer não afirma CI verde (o e2e novo não foi rodado aqui). Pronto e pg não rodados (restrição do brief). Rodado aqui:

- `TZ=UTC npx vitest run src/components/charts --maxWorkers=2`: 87 de 87 verdes.
- `TZ=UTC npx vitest run src/features/apontamento --maxWorkers=2`: 284 de 284 verdes (cartões que usam o `Barras` com altura explícita).
- `pnpm run build` rc=0; `pnpm run size`: F6 193,17 KB (< 200) ok; F8a 127,33 KB (< 130) ok; F8b 8,56 KB (< 10) ok; F8 total informativo 135,89 KB; F11 132,77 KB ok.
- `e2e: pnpm run test:guardas`: 11 de 11 verdes (inclui `tamanho-bundle.test.mjs`).
- `forge-check docs` na worktree: rc=0 (aviso "base ilegível; estrito só no forge-check pr").

Tamanho: cerca de 55 linhas de código fora testes e documentação (`Barras.tsx`, `GraficoBase.tsx`, `agruparMaiores.ts`), dentro do teto H1; um comportamento (rolagem do domínio fechado), mais as provas.

## O que conferi

- **Altura sem mudança abaixo do limiar.** `Barras.tsx:212` troca `alturaAutomatica(n, teto)` por `Math.min(alturaCompleta(n), plano ? 480 : Infinity)`: no agrupado e no fechado até 720 px o valor é o mesmo de antes; só o fechado acima de 720 passa a ter altura inteira e `rolar` (`Barras.tsx:218`) verdadeiro. Altura informada nunca rola.
- **A rolagem não muda outros cartões.** O `CartaoDistribuicao` do apontamento passa `altura` explícita quando não agrupa (`CartaoDistribuicao.tsx:80`), logo `rolar` é falso. Os demais `Barras` horizontais sem `altura` e sem `agrupar` (T1, T2, T3, E1, E2, O1, qualidade, fluxo) só rolam acima de 21 linhas, onde antes o rótulo era pulado: é o CA-9, não efeito colateral.
- **Acessibilidade da região.** `GraficoBase.tsx` dá à área com rolagem `role="region"`, `aria-label` com o número de categorias e `tabIndex=0`; `aria-hidden` do gráfico denso fica no desenho interno, sem esconder a região.
- **Semente do e2e local.** `graficos-muitas-categorias-s12.spec.ts` troca o `Worker` só na página do teste por `addInitScript` e soma sistemas só na resposta do `S12`; nenhum arquivo do mock nem hash da base está no diff. Se a semente não pegar, o teste falha (espera 11 rótulos e `Outros (N sistemas)`), não passa em falso.
- **Guardas F8a e F8b.** `tamanho-bundle.test.mjs` roda o script real sobre um dist falso com bytes aleatórios; cobre teto de cada parte, soma de chunks da parte e chunk ausente (reprova com zero). Ligado em `test:guardas`.
- **ADR 0003.** Linha de 2026-11-21 na tabela Leituras da emenda, com veredito "manter" e o início da contagem do critério de reversão.
- **Mutantes** (cópia por `git archive` do head em pasta temporária, `--cache=false`, 2 workers). Canário sem mutação: 27 de 27 verdes nos dois arquivos de teste e 6 de 6 no teste do gate.
  - M1, `Barras.tsx:218` sem `alturaInformada === undefined &&`: falha "altura explícita manda e nunca rola, mesmo acima de 720 px (CA-17)".
  - M2, `Barras.tsx:218` com limiar 2000 no lugar de `ALTURA_MAXIMA_FECHADO`: falham "com 30 linhas a área visível fica em 720 px..." e "no limite: 21 linhas (728 px) rolam...".
  - M3, `Barras.tsx:281` com `'0'` no lugar de `'—'`: falha "a tabela equivalente mostra a categoria sem valor com travessão, nunca com 0".
  - M4, `tamanho-bundle.mjs:29` com `F8a: 135`: 1 de 6 falha no teste do gate.
- **Regras invioláveis.** Só layout e medição; nada calcula métrica, mistura fontes nem expõe pessoa.

## Achados

- A1 (recomendado) web/src/features/apontamento/components/CartaoDistribuicao.tsx:80 · `alturaAutomatica(n, Number.POSITIVE_INFINITY)` agora repete `alturaCompleta(n)` (agruparMaiores.ts:31); trocar e, sem outro uso do parâmetro `teto`, simplificar `alturaAutomatica` (agruparMaiores.ts:24).
