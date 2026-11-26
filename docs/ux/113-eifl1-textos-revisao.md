---
pedido: 113-como-ler-para-leigos
---

# Revisão de UX: textos novos do EI-FL1 (E18.82, revalidada em E18.90)

Revisão inicial em 2026-11-25 (base `8e92fa74`). Revalidação em 2026-11-25, só leitura, no head `931dda52` da worktree `front-113-eifl1` (branch `feature/113-eifl1-textos`): `web/src/features/espera-invisivel/notas.ts` e `components/CartaoEI.tsx`. Tudo é `lido` (pelo código); nada `medido`: sem terminal, o QA mede leitor de tela, contraste e `@axe`. Não rodei comando algum e não afirmo CI verde.

Limite que continua: a Parte 1 de `docs/ux/113-ei-fl1-e-cfd.md` não está nesta worktree; a conferência literal contra ela fica com o Jarvis ou o QA (`git show`).

## Veredito da revalidação

Os seis achados (A1 a A6) foram corrigidos no código. Sem achado aberto. Um leigo entende o cartão do FL1 sozinho: sabe de quando a quando cada relógio corre, vê o exemplo com unidade, e o selo de 50% vem com a explicação ao lado. FL2, FL3 e SUST seguem intactos.

## Revalidação item a item (lido)

- A1 resolvido: `notas.ts:22` e `CartaoEI.tsx:160` explicam a coluna de compromisso ("aquela em que o time se compromete a fazer a demanda"), com o caso de quadro sem essa coluna.
- A2 resolvido: `notas.ts:22` termina com "Com menos de 20 demandas entregues no tipo, nenhuma das duas visões é publicada."
- A3 resolvido: `CartaoEI.tsx:160` usa `fmtDiasUteis` (unidade em todos os números) e "de cada 100 dias úteis da demanda".
- A4 resolvido: `CartaoEI.tsx:156` escolhe "foram" quando o valor arredondado é maior que 1 e "foi" nos demais (inclui "menos de 1 foi"). O teste `espera-invisivel.test.tsx` não foi relido nesta rodada; o QA confere que cobre as duas formas.
- A5 resolvido: `CartaoEI.tsx:246` rotula "Espera invisível: parte do tempo total da demanda", igual ao texto para leitor de tela (`:249`).
- A6 resolvido: `notas.ts:24` traz "Acima de 50%, mais da metade do tempo foi espera antes de o time assumir" e "Exemplo (números de ilustração)"; a frase-resumo mantém "a conversa é sobre fila, não sobre produtividade da equipe", coerente com a regra de não avaliar pessoas.

## Pendências

- Conferência literal com a Parte 1 da especificação (Limite acima).
- QA mede o que aqui é `lido`: contraste do selo, leitor de tela e `@axe`; confere o teste da concordância.
