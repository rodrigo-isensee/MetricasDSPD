---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k537-k539-selo-preferencias
commit: 7d8de36dc4a605a7fd600820534dea0a8f101aac
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: K-537, selo Atualizando sobre a borda do cartão, sem vaga (E1.248, revalidação; classe N)

Branch `fix/112-k537-k539-selo-preferencias` do repositório do front, head `7d8de36d`. Revalidação só do delta `3ac327a9..7d8de36d` (o head aprovado na E1.229); o `Revisar-sha` do brief, `9a442e4f`, é do repositório do back, e o campo `commit` acima traz o head revisado aqui. Delta: `CartaoMetrica.tsx` (18 inserções, 17 remoções; 28 linhas de código fora comentários), `componentes.test.tsx` e `e2e/tests/atualizando-contraste-k450.spec.ts`. Dentro do teto H1. Sem PR: a suíte inteira, e2e incluso, fica para o CI do PR; este parecer não afirma CI verde.

## Delta lido

- Volta da UX (E1.237) e do bug do QA K537-1 (a vaga fixa abria linha extra nos botões): o selo sai do grupo de ações e passa a filho direto do cartão, `absolute top-0 right-4` (`right-3` no compacto) com `-translate-y-1/2`, `z-10`, `pointer-events-none`, `bg-superficie`; o cartão ganha `relative`. A vaga de 6,25 rem foi removida. Fora do fluxo, o selo não muda a altura de nenhuma linha do cabeçalho: a causa do salto e a da linha extra somem juntas.
- Metade do selo (11 px) entra no cartão, abaixo do padding (16 px; 12 px no compacto), e não alcança o cabeçalho; a outra metade fica no `gap-4` (16 px) entre cartões. Nenhum ancestral do cartão tem `overflow` que corte o selo; a barra de filtros fixa (`z-20`) e o cabeçalho do app (`z-40`) ficam por cima ao rolar.
- `aria-hidden` mantido, o anúncio segue no `aria-live` do painel; recolhido, o selo some (`!recolhido`). Comentário do componente atualizado (fecha o A1 anterior).
- Regras invioláveis e ADRs: mudança só de apresentação, sem cálculo, dado ou fonte.

## Testes (cópia por `git archive 7d8de36d`, `--cache=false`, 2 workers; e2e com 1 worker)

- Unitários: `componentes.test.tsx` 64 de 64. Novos: "sem o selo não sobra vaga ao lado do Recolher" e "recolhido, o selo Atualizando some" (A1 do QA); o teste K-450 passa a afirmar o selo como filho do cartão, posicionado sobre a borda.
- E2e `atualizando-contraste-k450.spec.ts`, projeto chromium: 19 de 19 verdes. O bloco novo mede, nos quatro painéis a 1280, 375 e 320 px, a altura do `header` antes e durante, a não sobreposição do selo com código, título e botões, o centro do selo na borda (até 1 px) e o selo dentro da largura do cartão. `seloCobreCabecalho` devolve `true` quando não acha o cartão ou o selo, então a falta do elemento reprova.

## Mutantes refeitos (revisor, cópia limpa por `git archive` a cada mutante)

- M1 selo sem `-translate-y-1/2` (desce para dentro do cartão, sobre o cabeçalho) · espera: falha no e2e · obtido: 15 de 19 falharam (`selo cobre o cabeçalho` em O3, E1, S2, T2, O9; `selo de metrica-O3 na borda`); só os 4 casos antigos do K-450/K-497 passaram.
- M2 sem a guarda `!recolhido` · espera: falha no unitário · obtido: 1 falhou ("K-537: recolhido, o selo Atualizando some").

Com o selo fora do fluxo, o A3 anterior (320 px e zoom não distinguiam a vaga) perde o objeto: os casos estreitos agora reprovam o mutante M1.

## Achados

- A1 (recomendado) e2e/tests/atualizando-contraste-k450.spec.ts:84 · segue do parecer anterior (era A2): o caso "zoom 200%" usa viewport de 320 px com `zoom: 2`, 160 px de layout, não a janela de 640 px que o nome e o comentário da linha 77 anunciam. Trocar `largura` para 640 ou corrigir o rótulo.
