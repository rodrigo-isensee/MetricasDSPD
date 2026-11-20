---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k440-recomendados-k436
commit: f7f6531bb4f59609e6ed4aae268a58ce6ef66bf8
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - K-440, recomendados do K-436 no front (E2.637)

Head `f7f6531` (1 commit, 4 arquivos: `Chips.tsx`, `CartaoMetrica.tsx`, `recolhidos.test.tsx`, `sustentacao-no-operacional.spec.ts`). Obrigações: A1 e A2 da revisão de UX do K-436, mais o endurecimento dos testes do K-436 (CA-18, CA-19, CA-20). Sem PR: a suíte inteira fica para o CI do PR. Sem `pronto`. Medições feitas num spec temporário (`e2e/tests/zz-qa-k440-temp.spec.ts`), apagado no fim; a árvore do front ficou sem alteração minha (`git diff --stat` vazio após o mutante).

## Execução (de dentro de `e2e/`, chromium)
- `playwright test tests/sustentacao-no-operacional.spec.ts tests/recolher-097-qa.spec.ts --project=chromium`: 51 passam (40 + 11), 2,8 min.
- `vitest run src/components/ui/recolhidos.test.tsx -t "também mostra a fonte"` no head: 4 passam.

## Medida 1: chip da fonte a 320 px (A1)
Viewport 320 x 700, visão Sustentação (14 cartões com chip, incluindo PV1, o texto mais longo).
- Rolagem horizontal: nenhuma (`scrollWidth` 320 = `clientWidth` 320; `body` 320).
- Todo chip fica dentro da largura do pai (`dentro: true`).
- Chips curtos ("Fonte: Acelerato"): 133 x 26 px, 1 linha, raio 8px.
- PV1 "Fonte: Pesquisa de percepção (não é Acelerato)": 254 px (= largura do pai), 46 px de altura, 2 linhas, `border-radius` calculado 8px (não 9999px). `rounded-lg` prevalece sobre o `rounded-full` da base no CSS gerado, o que fecha a ressalva do achado A1 da UX. Quebra sem deformar.

## Medida 2: contraste durante a atualização (A2)
Atualização real: filtro Período trocado na visão Semanal (cadência diária/semanal e Resumo atualizam os cartões BusinessMap com `keepPreviousData`; a Sustentação não reage ao Período, então não serve). Para o estado durar, toda mensagem ao Worker do mock foi atrasada 6 s por `addInitScript` (só no spec temporário; o app e o timer de 150 ms ficam intactos). 9 cartões observados em `data-estado="atualizando"`, amostrados no instante e 300 ms depois (esmaecimento ativo).
- Opacidade efetiva dos selos (cadeia de ancestrais): 1 em todas as amostras. Nenhum `.opacity-80` dentro de `selos-*`; os 2 elementos esmaecidos de cada cartão são do corpo (opacidade 0,8014).
- Cálculo de contraste (WCAG, cor computada do texto contra o primeiro fundo opaco do ancestral) em todos os itens dos selos (fonte, base, janela, calibração): mínimo 6,83:1, limite 4,5:1. Exemplo: `rgb(74,83,101)` sobre `rgb(238,241,246)`.
- axe (tags WCAG 2.2 AA) limitado a `selos-O3` com o cartão em "atualizando" e 300 ms de esmaecimento: 0 violações.
- axe no cartão O3 inteiro em "atualizando" com esmaecimento: 1 violação séria, `color-contrast`, 10 nós, todos no corpo esmaecido (contadores `.text-atencao` das abas "Defeito em produção" e "Dívida técnica" e o link `ajuda#percentis`). Em estado "ok" o mesmo cartão tem 0 violações. Fora do diff do K-440 (o `opacity-80` do corpo não mudou), mas é violação séria em estado transitório; vira o achado A1 abaixo.

## Mutante: a asserção nova de `recolhidos.test.tsx`
Mutante: `CartaoMetrica.tsx:184` `const recolhido = false && recolhivel && recolher.recolhido` (o cartão guardado como recolhido abre).
- Com a asserção `aria-expanded === 'false'` (head): os 4 casos do `it.each` caem (carregando, erro, vazio, sem-dado-real), obtido `aria-expanded="true"` contra o esperado `"false"`.
- Sem a asserção (linha removida, mesmo mutante): os 4 casos passam (`4 passed | 43 skipped`). Sem ela, um cartão aberto passaria, porque o selo da fonte também existe no cartão aberto; a asserção é o que prende o "recolhido" do nome do teste. Arquivos restaurados do backup; `git diff --stat` vazio.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-19 fonte fora do rodapé nas 3 visões (A1 do K-436) | `sustentacao-no-operacional.spec.ts` CA-4, `toHaveCount(0)` no `footer` de cada `metrica-<id>` | rodapé vazio de fonte; BM x Acelerato | ok |
| CA-18 recolhido, 4 estados sem dado, mostra a fonte e só ela | `recolhidos.test.tsx` `it.each` com `aria-expanded=false` | recolhido de verdade (mutante derruba); estados sem dado | ok |
| A1 chip a 320 px quebra sem deformar, sem rolagem horizontal | medida temporária (sem teste permanente) | largura mínima; texto mais longo (PV1) | ok (ver A2 abaixo) |
| A2/CA-20 fonte e selos com 4,5:1 enquanto atualiza | medida temporária (opacidade 1, 6,83:1, axe nos selos 0) | estado transitório "atualizando" | ok |
| CA-18 no navegador, recolhido de origem e CA-18 a CA-20 do K-436 | `recolher-097-qa.spec.ts` (11) e `sustentacao-no-operacional.spec.ts` (40) | recolhido x aberto; ordem do selo | ok |

Vermelho antes do verde: o único teste novo é a asserção do `recolhidos.test.tsx` (mutante acima prova que ele cai sem a implementação "recolhido") e a asserção `toHaveCount(0)` do CA-4, que já valia como regressão do K-436 sem mudança de produção neste commit; `forge-testes --vermelho` não se aplica a projeto (a forma da stack é o mutante manual acima).

## Achados
- A1 (recomendado) web/src/components/ui/CartaoMetrica.tsx:417 · O corpo esmaecido (opacity-80) em "atualizando" dá `color-contrast` sério no axe (10 nós: contadores `text-atencao` das abas e link `ajuda#percentis`); fora do diff, vira cartão.
- A2 (recomendado) web/src/components/ui/Chips.tsx:15 · A quebra de linha do chip a 320 px e o raio `rounded-lg` só têm medida manual, sem teste permanente; um spec de 320 px com PV1 guardaria a regressão.
