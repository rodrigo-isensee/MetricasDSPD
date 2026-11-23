---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-s3-frase
commit: aeaa41f8a68b25a5e5a416dd21cd357c55e31c93
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - frase do S3 com os chamados fora das barras (K-596, E14.3)

Head `aeaa41f` sobre `3724f51`: `CartaoS3.tsx` calcula `nasBarras` (soma de `porPrioridade`) e `foraDaEscala` (total menos barras, piso 0). Com `foraDaEscala > 0` a frase diz quantos ficam fora de P1 a P5 e que a proporção de P1 e P2 é sobre o total. Com 0, a frase fica igual à antiga. Sem especificação de UX com `CA-n`: as obrigações vêm do brief. Teste do autor lido depois do código. Sem PR: a suíte inteira fica para o CI do PR.

## Execução

- Carga de 1 minuto conferida antes de cada rodada (abaixo de 4 na largada). vitest com `--maxWorkers=2`.
- `sustentacao/ramos.test.tsx` e `sustentacao/sustentacao.test.tsx`: 2 arquivos, 37 testes, todos passam.

## Obrigação -> teste -> resultado

| Obrigação                                                                     | Teste                                                                                                                                      | Fronteira protegida               | Resultado                                     |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- | --------------------------------------------- |
| Barras abaixo do total: frase com os que ficam fora e proporção sobre o total | autor: `ramos.test.tsx` "frase e barras no mesmo recorte..." (175 = 125 + 50)                                                              | total maior que a soma das barras | ok (mutante M1 derruba)                       |
| Barras somam o total: frase igual à antiga                                    | QA, cópia descartável: total 125, barras 125, espera "entraram 125 chamados, com 11% em P1 e P2." sem "sem prioridade" nem "sobre o total" | soma igual ao total (fora = 0)    | ok (14 passam); não há teste do autor, ver A1 |
| Mês sem chamados                                                              | QA, cópia descartável: total 0, espera "Sem mês fechado com chamados no período."                                                          | vazio                             | ok; não há teste do autor, ver A1             |
| Último mês sem proporção (menos de 20)                                        | autor: `ramos.test.tsx` "último mês fechado sem proporção publicada"                                                                       | limite de 20 chamados             | ok                                            |

## Mutação (cópia de `git archive` do head em pasta de `mktemp -d`, fora da worktree)

- Canário: cópia com os 2 casos do QA, 14 testes passam.
- M1 `CartaoS3.tsx:20` `nasBarras` usa `ultimo.total` no lugar da soma das barras: cai "frase e barras no mesmo recorte..." (1 falha, 13 passam). Morto.

## Achados

- A1 (recomendado) web/src/features/sustentacao/ramos.test.tsx:138 · o teste do autor só cobre barras abaixo do total; "barras somam o total" (frase antiga) e "mês sem chamados" não têm teste no head. Verificados à mão na cópia e passam; vale registrar os dois no arquivo.

## Bugs

Nenhum.
