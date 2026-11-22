---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k444-links-toque
commit: e031c2bdd69404c80077b1e31a5607192b5f12dc
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: K-444, links sozinhos com 44 px no toque (E1.206)

Diff lido: `04a628e...e031c2b` (28 arquivos, +205 −20; cerca de 25 linhas de código fora testes, dentro do teto H1, um comportamento só). Sem PR para a branch: a suíte inteira, o pronto e o CI ficam para o PR; este parecer não afirma CI verde. O `Revisar-sha` do brief (`db25aa91`) é do repositório principal e não existe neste; revisei o head da branch, `e031c2b`.

Rodado: `npx vitest run --maxWorkers=2` nas pastas tocadas (`src/app`, `src/components/ui` e as 9 de `src/features`, incluindo `visao-geral`) → 80 arquivos, 1416/1416 verdes. O e2e novo rodou numa cópia por `git archive e031c2b` (build mock, porta própria, 2 workers), projetos `chromium` e `celular-chromium`: 8/8 verdes.

## O que o brief pede conferir

- **O desktop não muda:** quase. A sonda em desktop (1366x768, `any-pointer: coarse` falso) mede 24 px no link Preferências da Visão geral e no parágrafo dele (linha de texto de 20 px), e 24 px nos três links do rodapé. O `.alvo` fora do toque já impõe 24 px (tokens.css:139-142, WCAG 2.5.8); o `inline-flex` ou o item de flex o fazem valer. A linha cresce 4 px em `text-sm` e até 8 px em `text-xs` (LegendaPercentis, LegendaPrevisao, BlocoSustentacao, NotaKpisIncompleto). É o mínimo de 24 px pedido pela própria regra do projeto, não defeito; a afirmação "o desktop não muda" é que não procede (A1).
- **Link sozinho ou em frase:** certo em cada componente. Em frase (inline, marcador, sem `.alvo`): Ancora da Ajuda ("Usamos P50..."), LinkO15 ("Leia junto com <LinkO15 />."), BotaoMetricas e DialogoExportar ("... em Preferências."). Sozinhos: os do rodapé, Erros e AvisoCriterio são itens de flex (o `.alvo` basta); CartaoT1 e CartaoT4 são o único conteúdo do `<p>`; LegendaPercentis e LegendaPrevisao vêm depois de um ponto médio; BlocoSustentacao, NotaKpisIncompleto e Visão geral vêm depois de frase terminada em ponto (`inline-flex items-center` para o `min-height` valer dentro do `<p>`).
- **Link extra da VisaoGeralPage:321:** se justifica. Mesmo padrão do BlocoSustentacao e do NotaKpisIncompleto (link depois de frase fechada), e sem ele o A11Y-13 deixaria um link sozinho de 20 px na Visão geral.
- **O e2e mede o que diz:** sim, com toque emulado (`isMobile`, `hasTouch`, e confere `any-pointer: coarse`): rodapé com altura e largura de 44 px, link da 404 com 44 px, links marcados dentro de `P`, `LI` ou `DD`, `display: inline` e com texto ao redor, e nenhum link sem marcador abaixo de 44 px. A varredura cobre só `/ajuda` e a 404; os links com `inline-flex` dos painéis ficam provados só pela classe no unitário (A2).

## Mutantes (cópia por `git archive e031c2b` em pasta temporária, `--cache=false`, 1 processo; a worktree não foi tocada)

- BlocoSustentacao sem `inline-flex items-center` → cai "sem alertas: texto de vazio de cada fonte" (1 falha, 25 verdes).
- LinkO15 sem `data-link-em-frase` → caem "O13 tem link para o cartão O15 (L-1)" e "O16 tem link para o cartão O15 (L-1)" (2 falhas, 2 verdes).
- VisaoGeralPage:321 sem `inline-flex items-center` → cai "a Visão geral nunca é recortada e informa que as preferências valem para os painéis" (1 falha, 7 verdes).
- Rodapé, "Regras de uso" sem `.alvo` → cai "o rodapé tem um link para o catálogo na Ajuda" (1 falha, 5 verdes).

## Checklist (leitura)

Escopo do F9 do K-074 mais o link da Visão geral, justificado acima. Só apresentação: nenhuma regra inviolável tocada. Sem duplicação nem nome novo; o marcador `data-link-em-frase` é atributo sem valor, lido pelo e2e. O brief diz que a VisaoGeralPage:244 "ganhou teste", mas o diff não tem teste de `visao-geral` nem asserção do link de :244 em outro arquivo (A3). `forge-check docs` na worktree: rc=0 (aviso "base ilegível; estrito só no forge-check pr").

## Achados

- A1 (recomendado) web/src/styles/tokens.css:139 · Fora do toque o .alvo com inline-flex ou flex leva o link a 24 px: a linha cresce 4 px (text-sm) a 8 px (text-xs) no desktop. Correto pela WCAG 2.5.8; a UX confirma o desenho na revisão dela, e a descrição do PR não deve dizer que o desktop não muda.
- A2 (recomendado) e2e/tests/mob-links-toque-k444.spec.ts:67 · A varredura A11Y-13 roda só em /ajuda; os links inline-flex dos painéis (legendas, BlocoSustentacao, NotaKpis, T1/T4, Visão geral) não têm medida de 44 px no navegador. Estender a varredura a uma rota de painel.
- A3 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:244 · O link do item de amostra (já com .alvo) não ganhou teste, ao contrário do que o relatório do autor diz; falta uma asserção de classe como as das outras telas.
