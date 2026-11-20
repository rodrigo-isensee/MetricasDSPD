---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl2-a11y-filtros
commit: 1f04f68cedebae485c587f115259019693ae1503
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: lote 2 do backlog no front, acessibilidade dos filtros e do Resumo (E2.412, deltas E2.430 e E2.437)

Primeira rodada (E2.412, 2026-11-19): intervalo `gitlab-front/develop...b3a7a9eb` (base `9167e639`), commit `b769ae0` (K-300) e o merge `b3a7a9e`, aprovado com A1 recomendado (o `empty:hidden` da região do K-300). O selo do repositório principal (`fix/110-k342-setores-fechados`, `e7944a8d`) é só carimbo; o `commit` acima é o head do front revisado.

## Delta desta rodada (E2.437)

Lido só pela saída de `forge-check parecer delta docs/reviews/110-bl2-a11y-filtros.md`: intervalo `fb5a5b49..1f04f68c`, commit `1f04f68` (regiões vivas sempre na árvore); no domínio, `FiltroEquipeBloco.tsx` e `resumo/equipe.test.tsx`. Ferramentas: nada rodado (sem `pnpm`, por ordem do brief); sem PR aberto, a suíte fica para o CI do PR. Tamanho (H1): 11 linhas no componente, um comportamento só.

- **A1 da rodada E2.430 (bloqueante), resolvido.** A região do aviso consolidado (`FiltroEquipeBloco.tsx:94-98`) troca `empty:hidden` por `empty:sr-only`: vazia, fica recortada e absoluta, nunca `display:none`, e segue na árvore de acessibilidade; já existe antes do aviso, que entra nela como conteúdo novo e é anunciado. Absoluta quando vazia, sai do fluxo do contêiner `flex-col gap-2` e não abre espaço.
- **A3 da rodada E2.430, resolvido.** A região do K-300 (`:88`) tem a mesma troca.
- **A2 da rodada E2.430, resolvido.** O teste pega a região pelo `data-testid` novo com 0 equipes (vazia), afirma o mesmo nó com 1 e com 2 equipes (o do aviso, via `closest`) e, em cada passo, `role="status"`, `toBeVisible` e a classe sem `hidden` nem `invisible` (a expressão casa também com o prefixo `empty:`, então voltar ao `empty:hidden` falha o teste). Montar a região junto com o aviso quebra o `toBe(regiaoInicial)`.

## Delta E2.430 (reprovado em `fb5a5b49`)

Lido só pela saída de `forge-check parecer delta docs/reviews/110-bl2-a11y-filtros.md`: intervalo `b3a7a9eb..fb5a5b49`, commits `4b50b0d` (UX A1 a A6) e `fb5a5b4` (Setor igual ao Equipe); no domínio, `FiltroMulti.tsx`, `FiltroEquipeBloco.tsx`, `FiltroSetorBloco.tsx` e os testes `filtros-componentes.test.tsx`, `filtros/setor.test.tsx`, `resumo/equipe.test.tsx`, `resumo/setor.test.tsx`. Referência: os achados A1 a A6 de `docs/ux/110-bl2-a11y-filtros-revisao.md`.

Ferramentas: nada rodado (sem `pnpm`, por ordem do brief); sem PR aberto, não há CI do head para citar. Tamanho (H1): `git diff --numstat b3a7a9eb..fb5a5b49`, fora testes, 22 linhas adicionadas e 20 removidas em três componentes, um comportamento só (textos do leitor de tela). Dentro do teto.

## O que conferi

- **A1 e A2 (Tentar de novo).** O `aria-label` saiu; o nome acessível é o texto visível fixo "Tentar carregar {tentarDe} de novo" (ou "Tentar de novo"), e o "Tentando de novo..." fica só no `role="status"` `<id>-tentando`, já montado antes do botão sempre que há `aoTentar`. Dito uma vez só. O teste troca a asserção do texto do botão pela da região e acrescenta `not.toHaveTextContent('Tentando')`, `aria-disabled` e foco seguem afirmados: nada enfraquecido.
- **A3 (texto fora da busca).** Concordância de número e de gênero mantida pelo `sufixo`; os dois testes (texto visível e região viva) acompanham.
- **A4 e o Setor (WCAG 2.5.3).** "Limpar equipes" está contido, como prefixo, em "Limpar equipes selecionadas em Fluxo/Sustentação"; "Limpar setores" em "Limpar setores selecionados em Fluxo". O Setor ficou igual ao Equipe. Os testes trocam o nome e o texto visível juntos.
- **A5 ("N opções").** Sem `aria-hidden`; o teste afirma visível e sem ancestral `aria-hidden`.
- **K-300 com a contagem só das regiões não vazias.** Ainda prova o "sem anúncio duplo": uma segunda região com o mesmo texto de carregando ou de vazio conta e falha o `toHaveLength(1)`, e `status[0]` precisa conter o botão. A estabilidade do nó (a regressão de voltar a montar e desmontar a região) segue provada pelo bloco "região viva estável do filtro Equipe (K-300)" de `equipe.test.tsx`, fora do delta e sem mudança, que afirma o mesmo `regiao-equipe-fluxo` do carregando ao vazio. O filtro só exclui a região vazia do aviso consolidado, que não fala.
- **A6 (aviso de consolidado).** A região `role="status"` foi posta em volta do aviso, mas com `empty:hidden`. Achados daquela rodada, todos resolvidos em `1f04f68` (ver acima): A1 bloqueante (`FiltroEquipeBloco.tsx:94`, região do A6 em `display:none` com 0 ou 1 equipe, fora da árvore de acessibilidade), A2 recomendado (`equipe.test.tsx:173`, o `closest` passava com a região montada junto com o aviso) e A3 recomendado (`FiltroEquipeBloco.tsx:88`, `empty:hidden` na região do K-300).
- **Regras invioláveis.** Só texto e atributos de acessibilidade; nenhum cálculo, base, percentil ou mínimo de 20 muda; nada mistura fontes; nenhum dado de pessoa.

## Achados

- A1 (recomendado) web/src/features/operacional/resumo/FiltroEquipeBloco.tsx:88 · Voltar a região do K-300 a `empty:hidden` não quebra teste: o bloco "região viva estável do filtro Equipe (K-300)" de `equipe.test.tsx:350` não confere a classe. Aplicar o mesmo `semOcultar` a `regiao-equipe-fluxo` no caso de opções carregadas (região vazia).
