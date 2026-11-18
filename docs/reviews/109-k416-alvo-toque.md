---
tipo: review
contrato: 1
pedido: 109-pendencias-de-dado
branch: docs/jarvis-2026-10-23
commit: acb62951646cfebc2243c8429e1f6582bc9d1175
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review: K-416, alvo de toque do índice de seções do Apontamento (E1.6)

Diff sem commit na worktree `/home/rodrigoisensee/MetricasDSPD-092`, sobre o HEAD `acb62951` (a develop em que o CT-65 escuro falha, segundo o cartão). Lido só com `git diff`, sem rodar nada. Dois arquivos, +14 -1:
- `web/src/features/operacional/IndiceDeSecoes.tsx`: o `<a>` do índice ganha `justify-center px-1 py-1`, mais um comentário de duas linhas.
- `web/src/features/operacional/indice.test.tsx`: teste novo que afirma as classes `alvo`, `inline-flex`, `px-1` e `py-1` em cada âncora.

Teto H1: 7 linhas de código; um comportamento só. Cumpre.

## A correção resolve ou é palpite?
É palpite. Nada no diff nem no cartão mostra a medida do axe: qual nó falhou e o "smallest space" que o `target-size` mediu. Sem isso, não dá para dizer se 4 px a mais por lado bastam.

Leitura do alvo e do teste que falha:
- `.alvo` (`web/src/styles/tokens.css:134`) já dá `min-height`/`min-width` de 1,5 rem (24 px) a 1280 px. Como o link é `inline-flex`, a caixa já tem no mínimo 24 px. Com `py-1`, a altura vai a uns 28 px (20 px de `text-sm` mais 8 px). O tema não muda nenhuma dessas medidas.
- O teste que falha (`e2e/tests/apontamento-qa.spec.ts:798-811`, "tema escuro, com todas as tabelas abertas e a legenda da finalidade expandida") não difere dos testes que passam pelo tema. Ele difere pela rolagem: clica em "Saiba mais" e em todos os "Ver como tabela" de baixo para cima, e o axe roda na posição de rolagem em que o último clique deixou a página. A 1280 px, o cabeçalho é `md:sticky md:top-0 z-40` (`web/src/app/AppShell.tsx:101`), e o índice fica logo abaixo do cabeçalho do painel (`web/src/features/apontamento/ApontamentoPage.tsx:150`). A causa provável é o cabeçalho fixo cobrindo em parte os links `#secao-*`: o axe mede só a área não coberta. Isso é coerente com o histórico do K-416 (falha também na develop, sem commit culpado) e com a CA-B do pedido 048, que tratou o alvo de toque em todas as posições de rolagem sob cabeçalho fixo. Não está provado.
- Se a causa for essa, `py-1` só passa quando a parte coberta tem até 4 px. Com mais que isso, o CT-65 continua vermelho. O comentário do código atribui a falha ao "axe do tema escuro" e à "medida exata de 24 px", o que a leitura não sustenta.

## O que o CI deve conferir
1. No CI do PR, o job e2e roda `apontamento-qa.spec.ts` com o teste da linha 798 sem retry que mascare. O teste precisa sair verde, e o axe não pode trazer nenhum nó `target-size` em `a[href^="#secao-"]`. O CI do push na develop pula o e2e (pedido 099, 2026-11-12), então só o CI do PR prova.
2. Se falhar, o `trace.zip` do artefato `e2e-relatorio-*` mostra a medida no instante do axe: a mensagem "smallest space is W x H" e a borda inferior do `header` contra o topo do `nav[aria-label="Ir para"]`. Essa medida decide a correção.
3. Os outros testes CT-65 do mesmo bloco (linhas 719-796, claro e escuro, 1280 e 375 px) seguem verdes. A 375 px, o `py-1` soma ao alvo de 44 px e muda a quebra do índice.

## Checklist de leitura
- Regras invioláveis do `CLAUDE.md`: não alcançadas (só apresentação). Segurança: sem efeito.
- Acessibilidade: o `px-1` aumenta a área clicável sem tirar o sublinhado, e o foco visível (`tokens.css:128`) continua igual. O conteúdo não muda.
- Teste: o teste novo afirma classes, não o comportamento. O jsdom não faz layout, então o teste fica verde mesmo que o alvo continue coberto. Ele serve de trava contra tirar o respiro, mas não prova o K-416. Só o e2e prova.

## Achados
- A1 (bloqueante) web/src/features/operacional/IndiceDeSecoes.tsx:29 · requisito com gatilho: o K-416 pede o CT-65 escuro verde (e2e/tests/apontamento-qa.spec.ts:798), e a correção foi escolhida sem a medida do axe. A causa provável é o cabeçalho sticky (web/src/app/AppShell.tsx:101) cobrindo os links, e o py-1 só resolve se a parte coberta tiver até 4 px. Para aprovar, é preciso o teste da linha 798 verde no CI do PR ou o "smallest space" do trace que mostre a folga suficiente.
- A2 (recomendado) web/src/features/operacional/IndiceDeSecoes.tsx:24 · o comentário atribui a falha ao tema escuro e à medida exata de 24 px, sem prova. Ou ele passa a descrever a causa medida, ou sai.
- A3 (recomendado) web/src/features/operacional/indice.test.tsx:25 · o teste lê classes e não prova o alvo de toque: o jsdom não faz layout. Basta como trava do respiro; a prova do K-416 é o e2e da linha 798.
