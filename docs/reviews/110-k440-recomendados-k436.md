---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k440-recomendados-k436
commit: f7f6531bb4f59609e6ed4aae268a58ce6ef66bf8
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-440 do front, recomendados do K-436 (E2.636)

Intervalo `72e93b98...HEAD` do repositório do front, base `72e93b98` (K-436 aprovado), head `f7f6531` (1 commit, `fix(web): recomendados do K-436 (K-440)`, 4 arquivos, +8 −2). Lido só com `git diff`, `git log`, `git show` e `grep`; nenhum `pnpm` rodado. Referências: parecer `docs/reviews/110-k436-fonte-cabecalho.md` (A1, A2) e o parecer de UX do K-436 (A1, A2).

Ferramentas citadas, sem refazer: o repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar; a suíte do item (vitest e o spec e2e) fica com a prova do autor e com o QA.

## O que conferi

- **A1 do review K-436 (unitário recolhido).** `recolhidos.test.tsx:133` afirma `aria-expanded="false"` em `recolher-O3` antes de olhar o chip: o it.each agora falha se a memória não recolher o cartão. Atende ao achado (equivalente ao resumo sugerido).
- **A2 do review K-436 (e2e).** `sustentacao-no-operacional.spec.ts:129-132` afirma `toHaveCount(0)` da fonte esperada dentro do `footer` de `metrica-<id>`; o comentário do bloco passa a ser verdade. O teste fica vermelho se o `ChipFonte` voltar ao rodapé (o `getByText` acharia o texto lá).
- **A1 do UX (chip em 320 px).** `Chips.tsx:15` soma `max-w-full rounded-lg` à `base`, que já tem `rounded-full`, sem `tailwind-merge`. Conferi qual vence no CSS gerado do Tailwind 4: em `web/dist/assets/*.css` a regra `.rounded-lg{` (offset 12381) vem depois de `.rounded-full{` (offset 12340), então `rounded-lg` prevalece por ordem de cascata. A ordem é a do compilador (não a da classe no `className`) e é estável; fica como recomendado só o reforço estrutural (A1 abaixo).
- **A2 do UX (esmaecimento).** `CartaoMetrica.tsx:294-301` tira `esmaece` da linha de selos inteira; `leitura` (`:417`) e o corpo (`:436`) seguem esmaecendo, e o `aria-busy` do grupo (`:229`) continua anunciando a atualização.

## Efeito colateral (base, janela, calibração, origem e selos extras sem esmaecer)

Aceitável; não peço restringir ao chip da fonte. Motivos:
1. O argumento do UX A2 (texto `text-texto-2` em `text-sm` a 80% pode cair abaixo de 4,5:1) vale igual para todos os chips da linha, que usam a mesma `base`; restringir à fonte deixaria os demais com o mesmo risco de contraste.
2. Os selos são metadados do cartão, não o valor: o que fica desatualizado durante a atualização é o número e o gráfico, que continuam esmaecidos. O `n` da `BadgeBase` descreve o dado que está na tela, então não fica incoerente com ele.
3. O sinal de "atualizando" não depende da opacidade: há `aria-busy` e `data-estado="atualizando"`, e o esmaecimento é só reforço visual após 150 ms.
4. Mais simples: uma classe a menos, sem um caso especial por chip.

Regras invioláveis: nada por pessoa ou comparação entre times; nenhuma fonte misturada; nenhum cálculo tocado.

## Achados

- A1 (recomendado) web/src/components/ui/Chips.tsx:15 · `rounded-full` (base) e `rounded-lg` coexistem e o resultado depende da ordem das utilidades no CSS do Tailwind (hoje `rounded-lg` vence). Mais robusto: tirar o raio da `base` e aplicá-lo em cada chip, como o UX sugeriu.
