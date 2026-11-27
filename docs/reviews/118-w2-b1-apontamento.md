---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/118-w2-b1-apontamento
commit: 82e692c8c21cfa5f4e63b479066a80cc5dcbb7c8
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Code review: W2-B1, K-759 e K-785, só testes (E6.471)

- Branch `feature/118-w2-b1-apontamento`, empilhada em `feature/113-k600-modo-back` (`3c803ad6b`). Dois commits de teste: K-759 `d5b7ca5ad` (`server/tests/criterios-apontamento.test.ts`, +13) e K-785 `91207be74` (`server/tests/apontamento-capacidade-parcial.test.ts`, +33). Nenhuma linha de produção; teto H1 não se aplica.
- Antes do review a branch juntou a develop atual (`014870351`, 8 commits, sem conflito): head revisado `82e692c8c`.

## Ferramentas

- `vitest run` dos dois arquivos no head `82e692c8c`: 2 arquivos, 11 de 11 verdes. `tsc --noEmit -p server` rc 0.
- `eslint` e `prettier` não alcançam `server/tests/` (ignore do eslint; `format:check` cobre só web, packages, tools e e2e): nada a citar.
- CI: sem MR aberto para esta branch; a suíte inteira fica no pipeline do MR, obrigatório para o merge, que vem depois do K-600 modos do back (base empilhada).

## K-759 (ordem dos ramos do CASE de `lerCriterios`)

- Sem banco, o único observável da precedência é o texto do SQL. O teste recorta só o trecho `CASE ... END AS familia`, lê a sequência das famílias dos `THEN`/`ELSE` e o par (ramo, fonte) de cada `WHEN`: depende do necessário (as palavras do próprio CASE e o nome da fonte), não de espaço, apelido nem forma do `EXISTS`. A prova de comportamento contra banco segue nos `.pg` existentes.
- Mutantes rodados aqui: M1 (ramo `setor` depois de `dicionario`) morto; M2 (`amostra-pequena` antes de `calendario`) morto.

## K-785 (`parcialAte` com coleta depois do fim do período)

- Pela entrada pública (`calcularApontamento`), com o fim do período no meio de setembro e feriado em 07/09. Afirma: coleta em 20/09 não marca `parcialAte`; coleta no próprio fim (10/09) marca; um dia depois já não marca. Fronteira do `<=` coberta dos dois lados.
- Mutantes rodados aqui: `ultimaColetaOk <= periodo.ate` para `<` morto; `parcialAte` sem o `cortado &&` morto; `limite = ultimaColetaOk ?? periodo.ate` (o limite seguiria a coleta) **vivo**, ver A1 e S1.

## Sondas

- S1 · `capacidade.ts:110` trocado por `const limite = ultimaColetaOk ?? periodo.ate`, coleta 20/09 · espera: o caso de `capacidadeSegundos` falha · obtido: 11 de 11 verdes (a última linha da pessoa é 10/09, e o intervalo de atividade já corta setembro em 10/09)

## Achados

- A1 (recomendado) server/tests/apontamento-capacidade-parcial.test.ts:25 · o comentário diz que setembro conta até 10/09 "nunca até a coleta", mas quem corta é a última linha da pessoa (10/09), não o fim do período (S1); uma linha da pessoa entre 11/09 e 20/09 fora do período, ou o comentário reescrito, fecha o buraco

## Parecer

Aprovado no head `82e692c8c`. Os dois testes provam o que os cartões pedem (precedência do CASE e marca `parcialAte`); o A1 é a afirmação extra de capacidade e vira cartão depois do merge.
