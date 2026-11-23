---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-textos-demais
commit: 4c87276e92c883d88bea3089d5124a3f0d1125fc
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - textos para leigos dos outros painéis (K-586, E8.4)

Head real `4c87276` (1 commit sobre `7eadd32`: `notas.ts` de Tático, Estratégico, Sustentação, Espera invisível, Complementares e Operacional, mais `notas-leigos.test.ts`). O carimbo `ce224f1` do brief é do back; revisado o head real. Sem PR: a suíte inteira fica para o CI.

## Execução

- `vitest run --maxWorkers=2` em `features/{tatico,estrategico,sustentacao,espera-invisivel,complementares,operacional,exportar}` e `content` (carga 2,3 na partida): 53 arquivos, 879 testes, todos passam.
- `sustentacao/ramos.test.tsx` e `complementares/t15-tamanho-sprints.test.tsx`: existem, passam e não têm alteração na árvore (`git status` limpo em `web/src`); a última mudança de cada um é anterior a este commit (`003c6b1` e `33b3ddb`). O ajuste que o autor disse ter feito não existe no commit nem pendente, e não era necessário: ambos passam como estão.
- Vermelho antes do verde: `notas-leigos.test.ts` copiado sobre o `HEAD~1` (git archive em pasta própria, vitest 1 worker): 5 de 5 testes falham (Meta/Cuidados com sigla solta, valor das metas, nomes do dia a dia, aviso P1 a P5, primeira pessoa). Passam no head.
- Meta (decisão 13a): diff das linhas `meta:` mostra só troca de sigla por nome do dia a dia; valores iguais (85% por prioridade, −25% ao ano, 20% no semestre, 15 minutos; "mediana" virou "tempo típico (P50)", mesma grandeza). Teste fixa os 4 valores.
- Exemplo: nenhum "Exemplo" nas notas de Tático, Estratégico e Sustentação (teste afirma). As ocorrências de "por exemplo" em Operacional, Complementares e Espera invisível são ilustrações; a de Operacional `notas.ts:43` ("se o prazo seguro (P85) é de 9 dias úteis") é número ilustrativo explícito, já aceito no parecer do Operacional, fora do escopo deste diff.
- Mutação: não aplicável (conteúdo textual, sem regra de código).

## Critério -> teste -> resultado

| Obrigação                                                           | Teste                                                   | Fronteira protegida    | Resultado |
| ------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------- | --------- |
| Cartão com Como ler e Como é calculado                              | testes de estrutura de `notas` e suíte dos 8 diretórios | campo vazio            | ok (879)  |
| P50, P85, P95 com nome do dia a dia em Meta e Cuidados              | `notas-leigos.test.ts` (varre 6 painéis)                | sigla solta            | ok        |
| Nomes do dia a dia em T7, S1, S10                                   | `notas-leigos.test.ts`                                  | n/a                    | ok        |
| P1 a P5 avisados como prioridade (S1, S2, S3, S4, S9, S10)          | `notas-leigos.test.ts`                                  | prioridade x percentil | ok        |
| Sem Exemplo com número inventado (Tático, Estratégico, Sustentação) | `notas-leigos.test.ts`                                  | n/a                    | ok        |
| Meta com o mesmo valor (13a)                                        | `notas-leigos.test.ts` + diff                           | valor da meta          | ok        |
| Sem dado de pessoa / primeira pessoa                                | `notas-leigos.test.ts`                                  | termo proibido         | ok        |
| Lista de fontes de `termos.test.ts` inclui espera-invisivel         | `termos.test.ts`                                        | n/a                    | ok        |

## Achados

- A1 (recomendado) web/src/features/complementares/notas.ts:59 · O6 `oQueE` ainda diz "a razão entre o P85 e o P50" sem nome do dia a dia; o teste só varre Meta e Cuidados, então não pega. Trocar por "prazo seguro (P85) e tempo típico (P50)".
- A2 (recomendado) web/src/features/complementares/notas.ts:69 · O8 `oQueE` diz "passam do P85 anterior" com sigla solta; usar "prazo seguro (P85)".
- A3 (recomendado) web/src/features/operacional/notas.ts:85 · O10 `comoLer` diz "a idade do P85" sem nome do dia a dia (a linha vizinha já usa "idade típica (P50: ...)"); as linhas 25 e 45 listam "P50, P85 e P95" só como remissão à legenda. Ajustar e ampliar o teste da 13a para `oQueE`, `comoSeCalcula` e `comoLer`.
