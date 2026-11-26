---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o1-sem-limite
commit: 28debbd6
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: K-622, O1 no front sem limite definido (E3.28 e revalidação E3.31; classe N)

Branch `fix/113-o1-sem-limite` do repositório do front. O `Revisar-sha` do brief, `8e92fa74`, é do repositório do back (espelho para o selo); o campo `commit` acima traz o head revisado aqui. Sem PR: a suíte inteira fica para o CI do PR; este parecer cita o PQ do autor e não afirma CI verde.

## Rodada anterior (head 243e9fc6, reprovado)

Diff `4bcb89d..243e9fc6`: `CartaoO1.tsx` (+41 −26) e `diaria.test.tsx` (+20 −1), dentro do teto H1. Sem limite (`h.limite > 0` falso, para limite 0 ou ausente), o cartão mostra a frase `o1-sem-limite` e somem "Dias dentro do limite", "Dias acima do limite", a série Limite e a faixa "WIP acima do limite". O critério `h.limite > 0` (e não `statusMeta`) está certo, porque `sem-referencia` também sai com amostra abaixo de 20 (P-K592-2). O front não calcula nada: só escolhe o que mostrar de campos da API. As regras invioláveis ficam intactas.

- A1 (era bloqueante), `CartaoO1.tsx:42`: "...do recorte, 0 deles bloqueados." ligava "deles" às equipes.
- A2 (era bloqueante), `diaria.test.tsx:135`: nenhum teste provava que a série Limite saía do gráfico (o mutante M1 sobrevivia).
- A3 (era recomendado), `CartaoO1.tsx:28`: o comentário dizia "sempre mostra o tempo acima do limite".

## Revalidação (E3.31), delta `243e9fc6..28debbd6`

Li só a saída de `forge-check parecer delta docs/reviews/k622-o1-sem-limite.md`: intervalo `243e9fc6..28debbd6`, dois arquivos no domínio, `CartaoO1.tsx` (+7 −4) e `diaria.test.tsx` (+38 −3). Um commit, `28debbd` `fix(web): O1 sem limite sem o limite somado e com a frase de leitura clara (113 K-622, volta)`.

- A1 resolvido. A frase de leitura sem limite agora é "Hoje há 5 itens em progresso, 0 deles bloqueados. Sem limite definido para todas as equipes do recorte." (`CartaoO1.tsx:45`). O "deles" volta a se referir aos itens. Com bloqueados nulo, a frase fica "..., bloqueados: sem dado real. Sem limite ...", também correta. Teste em `diaria.test.tsx:153`.
- A2 resolvido. Sem limite, o teste afirma que não há "Limite" nem "WIP acima do limite" no cartão (`diaria.test.tsx:158-159`). Com limite, afirma que os dois existem e que `o1-sem-limite` some (`:170-172`). O mutante M1 agora morre.
- A3 resolvido (`CartaoO1.tsx:28`).
- QA A1, limite somado: "Limite somado de N equipes" só aparece com limite (`CartaoO1.tsx:102`, `temLimite &&`). O teste com 48 equipes e limite 0 afirma que a frase não aparece (`diaria.test.tsx:180`).
- QA A1, uma equipe: com `porColuna` (o critério do contrato para filtro de uma equipe, o mesmo do comentário da linha 28), a frase passa a ser "Sem limite definido para esta equipe" (`CartaoO1.tsx:40-42`). O teste afirma a frase e a ausência de "todas as equipes" (`diaria.test.tsx:201`).
- QA A2, leitor de tela: a frase saiu do `textoCompleto` do número grande (`CartaoO1.tsx:65`). Ela fica no resumo e no parágrafo visível, como o QA pediu. O teste afirma que o número grande não a repete (`diaria.test.tsx:156`). Ver A4.
- QA A3: coberto pelas asserções do A2 acima (série e faixa ausentes sem limite, frase ausente com limite).
- Nenhuma asserção do teste anterior ficou mais fraca. A única asserção trocada (o número grande com a frase) foi invertida de propósito, pelo QA A2.

## Testes (cópia por `git archive 28debbd6` em pasta de `mktemp -d`, node_modules por link de `front-113-l4`, lockfile igual; 1 worker)

- `diaria.test.tsx`: 17 de 17 verdes.

## Mutantes (revisor, mesma cópia, rodando `diaria.test.tsx`)

- M1 série, valores e faixa do Limite sempre presentes (`temLimite` → `true` em CartaoO1.tsx:141, :145 e :157) · espera: falha · obtido: morto (1 falhou).
- M2 limite somado sem `temLimite &&` (CartaoO1.tsx:102) · espera: falha · obtido: morto (1 falhou).
- M3 frase sempre do recorte (`d?.porColuna` → `false`, CartaoO1.tsx:40) · espera: falha · obtido: morto (1 falhou).
- M4 parágrafo `o1-sem-limite` sempre visível (`!temLimite` → `true`, CartaoO1.tsx:67) · espera: falha · obtido: morto (1 falhou).
- M5 frase de volta ao `textoCompleto` do número grande (CartaoO1.tsx:65) · espera: falha · obtido: morto (1 falhou).
- M6 frase fora do resumo de leitura (CartaoO1.tsx:45) · espera: falha · obtido: morto (1 falhou).

## Achados

- A4 (recomendado) web/src/features/operacional/components/CartaoO1.tsx:69 · sem limite, a frase aparece duas vezes na tela e no leitor de tela: na leitura (`leitura-O1`, que também é o `aria-describedby` do gráfico) e no parágrafo `o1-sem-limite`. Pedir ao UX que escolha um só lugar.

## Parecer

Aprovado no head `28debbd6`. O A1, o A2 e o A3 foram resolvidos no delta, e os três achados do QA que entraram estão cobertos por teste. O A4 vira cartão depois do merge.
