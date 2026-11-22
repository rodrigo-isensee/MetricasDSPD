---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-graficos-muitas-categorias
commit: 81fa382859ad2ffa97c10a2f4bfcba3628c71372
parecer: reprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: frase do S12 com nome de sistema vazio (111, E4.3)

Intervalo `gitlab-front/develop...HEAD` (`852d3f0..81fa382`) na `fix/111-graficos-muitas-categorias` do repositório do front: 1 commit, `81fa382 fix(web): S12 nomeia o sistema na frase de leitura, ou diz que o nome falta`, 3 arquivos (`web/src/features/complementares/sustentacao.tsx` +12/-3, `leitura-s12.test.ts` +17, `ramos.test.tsx` +30). Lido só com `git show` e `grep`; nada rodado aqui (sem `pnpm`, por ordem do brief). Não há PR aberto, então não há CI do head para citar; a suíte completa, e2e incluso, fica para o CI do PR.

## O que conferi

- **Trim antes da soma.** `totaisPorSistema` (`sustentacao.tsx:347`) agora agrupa por `x.sistema.trim()`. Só junta grupos cujo nome difere por espaço nas pontas; a soma de cada `n` entra uma vez e em um grupo só, então a soma das barras é a mesma de antes. `m.total` e `d.total` não são tocados.
- **Grupo vazio não some nem é redistribuído.** O grupo de nome vazio continua no `Map`, com sua contagem, ordenado com os demais; só ganha o rótulo `Sem sistema informado` (`sustentacao.tsx:388`). Nenhum chamado muda de sistema. Não vi regra de negócio nova: normalizar espaço nas pontas do mesmo nome não decide nada sobre o dado.
- **Frase.** `leituraS12` (`sustentacao.tsx:361`) com nome vazio ou só espaços diz "O maior grupo de chamados no período não tem sistema informado no dado: n." em vez de começar em " é o sistema". Com nome, mantém o texto anterior (nome já aparado). O resto da frase (exceção de SLA) não muda.
- **Fontes e pessoas.** Só dado do Acelerato (S12); nenhuma mistura com o BusinessMap; nenhum dado de pessoa no diff.
- **Os testes caem se a regra regredir?** Mutantes lidos contra os testes do commit:
  - tirar o `trim()` de `totaisPorSistema`: `''` (100) e `'  '` (65) viram grupos separados, a frase sai com 100, e o teste de `ramos.test.tsx:301` (espera 165) cai. Coberto.
  - tirar o `trim()` ou o ramo vazio de `leituraS12`: a frase começa em `   é o sistema` e os dois testes novos de `leitura-s12.test.ts` caem. Coberto.
  - trocar `sistema || SEM_SISTEMA_S12` por `sistema`: nenhum teste cai. `grep` por `SEM_SISTEMA_S12` e por `Sem sistema informado` em `web/src` e `e2e` só acha a definição e o uso em `sustentacao.tsx`; nenhum teste afirma o rótulo da barra. Não coberto (A1).

## Achados

- A1 (bloqueante) web/src/features/complementares/sustentacao.tsx:388 · A guarda `sistema || SEM_SISTEMA_S12` não tem teste do ramo vazio: o rótulo "Sem sistema informado" pode regredir para barra sem nome e a suíte segue verde. Acrescentar ao teste de ramos.test.tsx:301 a afirmação do rótulo no gráfico.
- A2 (recomendado) web/src/features/complementares/sustentacao.tsx:357 · O JSDoc "Exceção de SLA sem dado mostra sem dado..." ficou sobre `SEM_SISTEMA_S12`, que não tem relação com ele; mover o comentário para junto de `leituraS12` ou para o trecho da exceção de SLA.
- A3 (recomendado) web/src/features/complementares/sustentacao.tsx:407 · A tabela de reincidência mostra `x.sistema` cru: com o campo disponível, o grupo sem sistema aparece com célula vazia, sem o rótulo usado no gráfico. Hoje o campo não vem da coleta; vale alinhar quando vier.
