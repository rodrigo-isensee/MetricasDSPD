---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k651-apontamento-dia-rolagem
commit: ec3bc3812e72e25288824c9e635ac30e1d4278d0
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Code review: K-651 (dia a dia com 10 linhas e rolagem) e K-655 (estado vazio na largura da seção) (E18.370)

Branch `fix/113-k651-apontamento-dia-rolagem` do repositório do front, head `d2633d93`, dois commits sobre a `develop` do front (`039a6ac2`): `249f5d54` (K-651) e `d2633d93` (K-655). Código: `RegiaoRolavel.tsx`, `TabelaDados.tsx`, `CartaoDiario.tsx`, `EstadoVazio.tsx` (cerca de 25 linhas), mais dois arquivos de teste novos ou ampliados e a nota de UX `docs/ux/113-k651-diario-rolagem.md`. Dentro do teto H1, um comportamento por commit. Sem pipeline e sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## Lido

- K-651: `linhasVisiveis` é opcional em `TabelaDados` e `RegiaoRolavel`; sem ela, o limiar continua `LINHAS_TABELA_LONGA` e a classe `max-h-[min(28rem,70vh)]` do K-625 (`RegiaoRolavel.tsx:35`). Só o `CartaoDiario` passa a opção (`CartaoDiario.tsx:248`), então nenhuma outra tabela muda. Com 10 linhas ou menos não há rolagem vertical (`TabelaDados.tsx:64`); acima disso, `max-height` inline e `overflow-y-auto`. Cabeçalho fixo, primeira coluna fixa, `role="region"`, `tabindex="0"` e rótulo mantidos. Todas as linhas seguem no DOM.
- Altura em linhas: a soma no comentário de `alturaParaLinhas` está errada na legenda. A `caption` usa `text-xs` e `py-2` (`TabelaDados.tsx:82`); no tema do Tailwind 4, `text-xs` tem 1 rem de altura de linha (`node_modules/tailwindcss/theme.css:347-348`, `--text-xs--line-height: calc(1 / 0.75)`), logo a legenda tem 1 + 1 = 2 rem, e não 1,5 rem. Cabeçalho (`text-sm` 1,25 rem + `py-2` = 2,25 rem) e linhas (2,25 rem + 1 px de `border-t`) batem. A região fica 0,5 rem (8 px) mais baixa que legenda + cabeçalho + 10 linhas: na abertura, a 10.ª linha aparece cortada em cerca de 8 de 37 px (A1). A quebra de texto em linha longa é limite aceito e documentado na nota de UX.
- K-655: `col-span-full` no contêiner do `EstadoVazio`, como pede a spec (`docs/ux/113-k600-modos.md`, seção Estado vazio). Os dois usos: dentro da `Secao` (`ApontamentoPage.tsx:172`, grade `lg:grid-cols-12`, onde a classe corrige o defeito) e dentro de um `div` em bloco no `CartaoMetrica.tsx:430`, onde a classe não tem efeito. Sem mudança na `Secao` nem nos outros cartões. O CA-17 (largura renderizada igual à da seção) não se mede no jsdom; fica com o QA.
- Regras invioláveis: nenhum cálculo no front, sem pessoa nova exposta (a tabela já listava pessoa por dia no Apontamento), sem mistura de fontes.
- Documentação: TSDoc nos dois componentes e nota de UX; a nota repete a fórmula com 3,75 rem (`docs/ux/113-k651-diario-rolagem.md:9`) e muda junto com A1.

## Ferramentas

- `vitest run --maxWorkers=1` na worktree, nos três arquivos de teste tocados (`estado-vazio-largura`, `grade-sem-vazios`, `apontamento`): 70 de 70 verdes.
- Cópia por `git archive d2633d93` no scratchpad: `eslint` e `prettier --check` nos 7 arquivos do diff, rc=0.

## Mutantes (revisor, só na cópia)

- M1 `EstadoVazio.tsx:21` sem `col-span-full`: morto (`estado-vazio-largura.test.tsx`).
- M2 `TabelaDados.tsx:64` `(linhasVisiveis ?? LINHAS_TABELA_LONGA)` → `LINHAS_TABELA_LONGA`: sobrevive (todo teste usa `linhasVisiveis={10}`, igual ao padrão) (A2).
- M3 `TabelaDados.tsx:64` limiar menos 1 (10 linhas rolam): morto.
- M4 `CartaoDiario.tsx:232` 10 → 11: morto (`apontamento.test.tsx`, CA-6).
- M5 `RegiaoRolavel.tsx:29` sem `vertical &&`: morto (10 linhas sem `max-height`).

## Revalidação (E18.377)

Delta lido: `forge-check parecer delta` de `d2633d93` a `ec3bc381`; código em `f19ca9a8` (`RegiaoRolavel.tsx`, `grade-sem-vazios.test.tsx`, nota de UX); `ec3bc381` só traz os pareceres de QA, UX e este. Nada fora do delta foi relido.

- A1 resolvido: `alturaParaLinhas` usa `calc(4.25rem + n * (2.25rem + 1px))` (`RegiaoRolavel.tsx:7`), com o comentário corrigido (legenda 2 rem). O teste de 10 linhas espera `calc(10px + 26.75rem)` (`grade-sem-vazios.test.tsx:50`), e a nota de UX traz a fórmula nova e o limite de cerca de 640 px de largura, abaixo do qual a legenda quebra (`docs/ux/113-k651-diario-rolagem.md:9-10`): limite aceito e documentado.
- A2 resolvido: caso novo com `linhasVisiveis={5}` (6 linhas rolam, 5 não; `grade-sem-vazios.test.tsx:57`). O mutante M2 (`TabelaDados.tsx:64`, `linhasVisiveis ?? LINHAS_TABELA_LONGA` trocado por `LINHAS_TABELA_LONGA`), aplicado numa cópia por `git archive ec3bc381`, agora morre: 1 falha, 7 verdes.
- Ferramentas no delta: `vitest run --maxWorkers=1 src/components/ui/grade-sem-vazios.test.tsx`: 8 de 8 verdes; `eslint` e `prettier --check` nos três arquivos do delta: rc=0.
- Fora do código: a revisão de UX (`docs/ux/revisoes/113-k651-k655-diario-e-vazio.md`) foi feita no head `d2633d93` e ainda cita a legenda com 1,5 rem; atualizá-la cabe à UX, não a este parecer.
- CI: sem PR, sem CI; a suíte inteira fica para o CI do PR. Este parecer não afirma CI verde.

Veredito: aprovado no head `ec3bc381`.

## Achados da 1.ª rodada (resolvidos na volta)

- (resolvido) A1 (bloqueante) web/src/components/ui/RegiaoRolavel.tsx:7 · A legenda tem 2 rem (text-xs com 1 rem de linha + py-2; TabelaDados.tsx:82, theme.css:348), não 1,5: a região fica 8 px curta e a 10.ª linha abre cortada, contra a ordem do dono de 10 linhas. Troque 3.75rem por 4.25rem, ajuste o comentário, o teste e a nota de UX.
- (resolvido) A2 (recomendado) web/src/components/ui/grade-sem-vazios.test.tsx:40 · O mutante M2 sobrevive: nenhum teste usa linhasVisiveis diferente de 10. Um caso com linhasVisiveis={5} e 6 linhas, esperando rolagem e data-linhas-visiveis="5", mata o mutante.
