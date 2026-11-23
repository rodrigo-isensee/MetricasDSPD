---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-s3-frase
commit: aeaa41f8a68b25a5e5a416dd21cd357c55e31c93
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-596, frase do S3 com o mesmo recorte das barras (E14.2)

Branch `fix/113-s3-frase` do repositório do front, head `aeaa41f8`, um commit sobre `3724f51`. O `Revisar-sha` do brief, `ce224f15`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `CartaoS3.tsx` (3 inserções, 1 remoção; 4 linhas de código) e `sustentacao/ramos.test.tsx` (teste novo). Dentro do teto H1. Sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## Lido

- Os números saem só do DTO `resultadoS3`: `nasBarras` soma `porPrioridade[].n` do último mês fechado, `foraDaEscala = max(0, total - nasBarras)`; a porcentagem continua `p1p2Pct` do back. O contrato (`@metricas-dspd/contratos` 0.5.0) restringe `porPrioridade[].prioridade` a P1 a P5, então a diferença é exatamente o que não está nas barras.
- Nenhuma regra muda: escolha do último mês fechado, aviso de menos de 20 chamados, `p1p2Pct` e barras ficam iguais; só a frase ganha os dois complementos, ambos atrás de `foraDaEscala > 0`.
- Com as barras somando o total, os dois complementos viram `''` e a frase é a antiga, caractere a caractere (confirmado pela sonda abaixo).
- Regras invioláveis: sem pessoa, sem mistura de fontes, sem cálculo próprio de percentil ou tempo.

## Testes (cópia por `git archive aeaa41f8` em pasta de `mktemp -d`, `--cache=false`, 2 workers, carga de 1 min abaixo de 4)

- `ramos.test.tsx -t S3`: 3 de 3 verdes, o novo incluso (175 chamados, 125 nas barras, 50 fora, "11% em P1 e P2 (sobre o total de 175)").

## Sondas e mutantes (revisor, só na cópia)

- S1 · barras somam o total (125 de 125, `p1p2Pct` 15,2) · espera: `Em <mês> entraram 125 chamados, com 15% em P1 e P2.` · obtido: igual, teste-sonda verde.
- M1 primeira guarda `foraDaEscala > 0` → `>= 0` · suíte do S3: 3 de 3 verdes (sobrevive) · com a sonda S1: falha ("(125 em P1 a P5, que são as barras, e 0 sem prioridade de P1 a P5)").
- M2 segunda guarda `foraDaEscala > 0` → `true` · suíte do S3: 3 de 3 verdes (sobrevive) · com a sonda S1: falha ("(sobre o total de 125)").
- M3 `foraDaEscala` sem a subtração (vira o total) · morto pelo teste novo.

## Achados

- A1 (recomendado) web/src/features/sustentacao/ramos.test.tsx:138 · falta o caso do ramo falso das duas guardas (barras somam o total, frase antiga): M1 e M2 sobrevivem à suíte. O código está certo (sonda S1), por isso não bloqueia; o teste da sonda S1, com a frase inteira ancorada, mata os dois.
- A2 (recomendado) web/src/features/sustentacao/ramos.test.tsx:155 · `i >= 0 ? [...][k]! : 0` é sempre verdadeiro; o `i` e o ramo `: 0` sobram. Simplificar para `[10, 9, 60, 30, 16][k]!`.
