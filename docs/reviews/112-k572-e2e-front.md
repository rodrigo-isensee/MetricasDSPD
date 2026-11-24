---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k572-e2e-front
commit: 2bb681356e50ae2152717eb3aae85924ee79f9f2
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-22
---

# Review: K-572, 9 e2e desatualizados e o segmento único na Visão geral (E1.497)

Branch `fix/112-k572-e2e-front` do repositório do front, head `2bb68135`, um commit sobre a develop do front (`1083f0a`). O `Revisar-sha` do brief, `fec623bb`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: 5 specs de e2e, `web/src/features/visao-geral/textos.ts` (+2 linhas de código) e `visao-geral.test.tsx`. Dentro do teto H1. Sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## Conferência de cada teste contra a especificação vigente

- `b12-fluxo.spec.ts:454` EST-02: `0 de 20` passa a `\d+ de 20`. A Q-5 (decisão do dono de 2026-11-20 10:13, pedido 111) junta todos os projetos num segmento só, e a base do mock passou de 0 a 3. O propósito do EST-02 (amostra insuficiente oculta percentis, sem selo provisória, mostra a base) continua afirmado, mas o número ficou frouxo: o mock é determinístico (`CONFIG_PADRAO`: semente 20261009, `hoje` 2026-10-09; o build padrão do e2e não troca a semente) e dá exatamente 3 (sonda S1). Ver A1.
- `espera-invisivel-nos-paineis.spec.ts:93` `hasTouch` a 375 px: segue `MOB-CA-1` e `MOB-CA-2` (`docs/ux/compatibilidade-mobile-tablet/02-propostas.md:195-196`): 44 px com ponteiro de toque, 24 px sem. A asserção de altura não mudou; muda só a emulação, que passa a casar com o critério por ponteiro (o `.alvo` usa `any-pointer: coarse`). Não afrouxa.
- `integracao-real.spec.ts:108` CT-31: troca o texto visível pelo botão com nome acessível "Dados fictícios". Segue a proposta do cabeçalho compacto (`02-propostas.md:92`: selo curto "Fictícios", texto completo no `aria-label`) e o componente (`AvisoDadosFicticios.tsx`, `aria-label="Dados fictícios"`). Não afrouxa: o papel e o nome são mais específicos que o texto.
- `intensivo-sistemico.spec.ts:665` SIS-ROB-03: mínimo de 6 para 5 destinos. Segue o menu-alvo de 5 destinos (`01-diagnostico.md:10`). O teste percorre os destinos achados; o mínimo só evita o laço vazio.
- `operacional-lote3.spec.ts:76` e `:168` (L3-01b, L3-07): expandem o O2 antes de procurar o bloco O23 e o erro. Segue a P-110-41 (decisão do dono de 2026-11-19 09:15: gráficos grandes abrem recolhidos). No L3-07 a expansão torna a ausência do `o23-parados` significativa (recolhido ela era verdadeira de graça). O erro visível com o cartão recolhido (M1, CA-31) segue coberto no unitário `recolhidos.test.tsx:242`.
- `textos.ts:137-144` `resumirEspera`: com um segmento só, o rótulo não é citado. Segue a Q-5 e o K-469 (EI-FL3 sem aba por tipo). O teste novo cobre os dois ramos (escolhido e maior insuficiente); o caso de mais de um segmento continua coberto pelos testes do mesmo `describe`.

Regras invioláveis: só apresentação e teste; sem cálculo, fonte ou dado de pessoa.

## Execução (cópia por `git archive 2bb68135` em pasta de `mktemp -d`, carga de 1 min abaixo de 4 ao começar)

- Unitário `visao-geral.test.tsx`, vitest 2 workers, `--cache=false`: 13 de 13.
- E2e dos 5 arquivos, chromium, 1 worker, `E2E_SEM_ALT=1`, filtro `EST-02|px|CT-31|SIS-ROB|L3-01b|L3-07`: 49 de 49 verdes (3,8 min).

## Achados

- A1 (recomendado) e2e/tests/b12-fluxo.spec.ts:454 · `\d+` aceita o `0 de 20` de antes da Q-5: se o E1 voltar a separar por tipo, o EST-02 segue verde. O mock é determinístico e dá 3; fixar `/\b3 de 20 projetos mínimos/` com um comentário citando a Q-5, ou ao menos `[1-9]\d*`. Não bloqueia: o propósito declarado do EST-02 (estado insuficiente e base visível) continua afirmado.

## Sondas

- S1 · EST-02 com a asserção `/\b3 de 20 projetos mínimos/` na cópia · espera: verde se o mock é determinístico · obtido: 1 de 1 verde.
- S2 · mutante `segmentos.length >= 1` em `textos.ts:138` na cópia · espera: o teste novo falha · obtido: 1 falhou ("segmento único com rótulo ... não é citado": recebido `{ rotulo: 'Todos os projetos', n: 3 }`), 12 passaram.

## Parecer

Aprovado. Cada um dos 8 testes atualizados segue a especificação vigente que cita (MOB-CA-1/2, MOB-CA-9 e a proposta do cabeçalho compacto, menu-alvo de 5 destinos, P-110-41, Q-5), e a correção da tela tem teste que mata o mutante da guarda. O A1 vira cartão depois do merge.

- suíte: rc=0 módulos=visao-geral.test.tsx (13), e2e dos 5 arquivos do diff (49)
