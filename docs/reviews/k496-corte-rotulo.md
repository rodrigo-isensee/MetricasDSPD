---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k496-corte-rotulo
commit: baf480e2645b410a9d15b3552bfdfa1d20903a11
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-496 no front, corte do rótulo vem do Barras (E4.79)

Intervalo `dfcc8cd..baf480e` do repositório do front (1 commit: `baf480e` `fix(graficos): corte do rótulo do O14 vem do Barras e o cartão passa a largura ao gráfico (K-496)`; 3 arquivos, +32 −6). Lido com `git diff`. O `Revisar-sha` do brief (`3fee6b94`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front. Fecha o A2 do review do K-490 (`k490-o14-textos-front.md`).

Ferramentas: sem PR aberto para a branch; a suíte inteira fica para o CI do PR, e este parecer não afirma CI verde. Pronto e pg não rodados (restrição do brief). Rodado aqui: `TZ=UTC npx vitest run src/components/charts src/features/complementares --maxWorkers=2`, 20 arquivos, 456 de 456 verdes. `forge-check docs` na worktree: rc=0 (aviso "base ilegível; estrito só no forge-check pr"). Tamanho: 4 linhas de código fora testes, dentro do teto H1; um comportamento.

## O que conferi

- **Resultado do corte não mudou.** `corteDoRotulo` em `web/src/components/charts/Barras.tsx:87` é `Math.floor(largura / 6.5)`, idêntica à cópia removida de `rotulos-o14.ts` e à expressão inline que o `tickFormatter` usava; o `YAxis` (`Barras.tsx:227`) chama `truncar(v, corteDoRotulo(larguraRotulos))`, mesmo valor. Sem outro uso da fórmula em `web/src` (grep por `corteDoRotulo` e `6.5`).
- **Nada além do previsto no Barras.** O diff do arquivo é só o export novo e a troca no `tickFormatter`. O truncamento do Barras segue coberto por `graficos-composicao.test.tsx:203` (`larguraRotulos={80}`, espera `…`).
- **Teste novo (`o14-textos-largura.test.tsx:109`).** O `vi.mock` envolve o `Barras` real e registra `larguraRotulos`; o teste afirma ao menos uma renderização e o conjunto exato `{220}` ou `{140}` conforme o `matchMedia` falso; `cleanup()` entre as voltas. Determinístico.
- **Mutantes (cópia por `git archive` do head em pasta temporária, `--cache=false`, 2 workers).** Canário sem mutação: 9 de 9 verdes. Mutante A, `fluxo.tsx:411` com `larguraRotulos={220}` fixo: falha "o cartão passa ao gráfico a largura do hook, estreita ou não". Mutante B, divisor `6.5` → `7` em `Barras.tsx:87`: falha "medida: a origem mais longa é cortada pela largura/6,5 ...". Os dois testes matam o mutante descrito.
- **Regras invioláveis.** Só layout de rótulo; nada calcula métrica, mistura fontes nem expõe pessoa.
