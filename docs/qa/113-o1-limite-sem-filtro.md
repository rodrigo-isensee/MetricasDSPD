---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o1-limite-sem-filtro
commit: 819949af7fccbc7f3fcc00df511ceb1e2f9918a3
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: limite do O1 sem filtro, revalidação (E3.26)

Delta fc835b17..819949af, contra o parecer anterior (aprovado em fc835b17, com o A1 recomendado) e a volta do review (A1 a A4). Regra revalidada: sem filtro, o limite é a soma dos times e só existe se todos os times do recorte têm limite (12a e 20a); com filtro, o do time; marca de critério com a data.

## Ambiente e limites

- Local, vitest com 2 workers, só `businessmap/o1*` e `core/criterios.te-lotes`: 28 de 28 no head. Nunca a suíte inteira: a prova da suíte é o check-run `bateria` do PR, ainda inexistente; nenhum `.verde` local citado.
- Mutantes numa cópia por `git archive` em pasta de `mktemp -d`; a worktree não foi tocada. Sem commit nem push.

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Review A1: marca de critério com a data (T2.6) | `criterios.te-lotes` "O1: registra a mudança..." (id, data 2026-11-24 > marco zero, `afeta` só O1, presente em `VERSOES_DA_BIBLIOTECA`) | id, data, lista | passou |
| Review A2: regra documentada | `docs/tecnica/biblioteca-de-calculo.md`, linha do O1 (limite do BusinessMap, senão 2 por pessoa; todas as equipes com limite, senão sem limite e sem aderência; critério de 2026-11-24) | n/a | conferida na leitura |
| Review A3: guarda `pessoas > 0` | `o1.h12` "time com 0 pessoas..." | 0 pessoas | passou |
| Review A4: `limites.length > 0` | agora parte de `completo` (`o1.ts:45`); mutante M6 equivalente | recorte vazio | passou |
| Sem filtro: soma só com todos os times com limite (48 times: 13, 35 por pessoa, 47 de 48) | `o1.limite-qa` (3 casos) | 13 de 48, 47 de 48, 48 de 48 | passou |
| Com filtro: limite do time; dois times, um sem limite | `o1.h12`, `o1.limite-qa` | recorte parcial | passou |
| Pessoas 0 e 1; BusinessMap 0 explícito; `pessoas_por_time` ausente; recorte vazio; base semeada | `o1.limite-qa` | 0, 1, ausente, vazio | passou |

## Mutação no delta (git archive, pasta própria)

14 mutantes (`o1.ts` e `criterios.ts`); controle verde (28/28); 13 morreram, 1 equivalente, nenhum sobrevivente real:

```
M1 LIMITE_POR_PESSOA 2->3 morreu (6)       M2 bm>=0 morreu (10)             M3 sem pessoas>0 morreu (2)
M4 pessoas>1 morreu (4)                    M5 every->some morreu (6)        M7 sem every morreu (6)
M8 soma->max morreu (4)                    M9 marca invertida morreu (14)   M10 semLimite=false morreu (8)
M11 marca afeta O2 morreu (1)              M12 marca fora de VERSOES_DA_BIBLIOTECA morreu (1)
M13 id da marca mudado morreu (1)          M14 data da marca mudada morreu (1)
M6 tirar "limites.length > 0 &&": sobreviveu · equivalente (recorte vazio: every vale verdadeiro, soma 0, semLimite igual)
```

O A3 do review (sobrevivente antes) agora morre (M3). O vermelho do código novo vem dos mutantes M11 a M14 (marca) e M3 (guarda de pessoas); o vermelho da correção em si já constava do parecer anterior (3 de 9 e 6 de 9 testes caíam no `o1.ts` da base).

## Observações (sem bloqueio)

- O A1 do parecer anterior (nenhum chamador preenche `pessoasPorTime`) segue válido e já tem dono: K-621 (view de contagem de pessoas, migração, segurança). Até lá o 2 por pessoa não age na base real e o O1 sem filtro fica `sem-referencia`; a tela com limite 0 é o K-622. Fora deste diff.
- O `changelog.d` cita a versão `criterio-2026-11-24-o1-limite-de-todos-os-times`, igual ao id no código.
