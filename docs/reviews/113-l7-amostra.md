---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k592-l7-amostra
commit: 1f85438e64e8119fb29e7e298ac5cc3104f5ce00
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: delta do L7 depois do merge da develop do front (E18.291)

Branch `feature/113-k592-l7-amostra` do repositório do front, head `80e0c8bb7a663e455e438d7cb658d8346b276ed0`, merge de `3447054e` (L7) com `7fe00473` (develop do front, igual a `gitlab-front/develop`). O `Revisar-sha` do brief (`1f85438e`) é o carimbo do repositório do back; o head revisado aqui é `80e0c8bb`.

## O que foi lido

Só `git show --remerge-diff HEAD`: 3 arquivos de teste, +8 −4, sem código de produção. Não há marcador de conflito no remerge-diff: o git juntou sozinho e o merge acrescenta só a adaptação das expectativas ao texto novo da develop.

- `histograma-o3.test.tsx:143` e `histograma-o3-qa.test.tsx:93`: `'3 de 20'` e `'0 de 20'` viram `'Amostra pequena: 3 itens'` e `'Amostra pequena: 0 itens'`. É o texto que `AmostraInsuficiente.tsx:52,65` monta agora (`Amostra pequena: <n> item|itens`); a develop tirou o "de 20" da interface (o `SeloAmostraPequena` diz por quê). A asserção ficou mais estrita: `'3 de 20'` casava com "13 de 20"; `'Amostra pequena: 3 itens'` não casa com "30 itens" nem "13 itens".
- `intensivo-sistemico.spec.ts:233,267` (SIS-CONS-03): a regex passa a ler `Amostra pequena: <n> item|itens (no maior segmento: <rótulo>)`, o formato de `VisaoGeralPage.tsx:238-241`; o grupo 2 (segmento) continua alimentando a troca de aba. A comparação com o cartão de destino segue pelo número, agora com o texto completo e o plural igual ao do componente (`n === 1`). Quando a Visão geral mostra só "Amostra pequena" sem número, nem `ok` nem `ins` casam e o teste falha, como antes. Conferi a regex com 3 entradas (1 item sem segmento, 1.234 itens com segmento, sem número): capturas `["1",null]`, `["1.234","Requisição"]` e `null`.

Nenhuma asserção ficou mais frouxa. A develop está inteira no head (`git merge-base --is-ancestor gitlab-front/develop HEAD`), e o remerge-diff não tira nenhuma linha que vem dela.

## Testes

- `vitest run --maxWorkers=1` nos dois arquivos do O3: 2 arquivos, 18 testes, verdes.
- O e2e SIS-CONS-03 não rodou aqui; a regex foi conferida contra o componente e as entradas acima.
- Sem mutantes: o delta não mexe em guarda de controle, só em expectativas de teste.
- ci: lote do assistente (o projeto não tem pipeline no MR, precedente P-110-42).
