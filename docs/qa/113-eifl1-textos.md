---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-eifl1-textos
commit: 931dda52
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - textos novos do EI-FL1 (113, parte 1)

Head `7d63334` (1 commit sobre `4bcb89d`: `CartaoEI.tsx`, `notas.ts`, `catalogo-metricas.ts`, `OperacionalPage.tsx`, 2 testes). Critérios: seção 1.5 da especificação `113-ei-fl1-e-cfd` (CA-1 a CA-8). Sem PR: a suíte inteira fica para o CI; não afirmo CI verde. Execução numa cópia por `git archive` do head, com `node_modules` copiados de `front-113-amostra` (a worktree não os tem); vitest com 2 workers.

## Critério -> teste -> resultado

| CA | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-1 título e subtítulo | `espera-invisivel.test.tsx` "a pergunta do catálogo e o subtítulo..."; `semanal.test.tsx` (título da seção) | n/a | passa |
| CA-2 frase-resumo, 1 casa | `espera-invisivel.test.tsx` (regex) + `qa-fl1-frase.test.tsx` "exemplo do dono" (texto exato, 248,5 / 247,1 / 1,4) | casas decimais | autor: regex frouxa; QA: passa |
| CA-2 singular de dia útil | `qa-fl1-frase.test.tsx` D=1,0 e D=1,04 (singular), D=0 (plural) | D arredondado = 1,0 | só no teste do QA; passa. O do autor aceita `dias?` |
| CA-3 menos de 1 | `qa-fl1-frase.test.tsx` Z=0,49 e Z=0,5 | Z arredondado 0 / 1 | só no teste do QA; passa |
| CA-4 sufixo acima de 50% | `qa-fl1-frase.test.tsx` com e sem `acimaDe50` | limite do sufixo | só no teste do QA; passa |
| CA-5 rótulos dos três números | `espera-invisivel.test.tsx` (3 rótulos + texto completo do índice) | n/a | passa |
| CA-6 Como ler próprio do FL1 | `espera-invisivel.test.tsx` (20 dias úteis, 100 dias, compromisso, meta) | n/a | passa |
| CA-7 FL2/FL3/SUST iguais | `espera-invisivel.test.tsx` (FL2 pergunta, leitura, nota) + `qa-fl1-frase.test.tsx` FL2 | outro nível | passa para FL2; FL3 e SUST sem teste novo, mas o diff não tem ramo novo para eles (`nivel === 'FL1'`) |
| CA-8 valores calculados intactos | diff: só formatação; `Math.round` do índice | n/a | sem alteração de cálculo no diff |
| Leitor de tela | `textoCompleto` dos três números testado no cartão; axe não rodado aqui | n/a | texto confere com a tabela da seção 1.2; axe fica para o CI/e2e |

## Execução

- `vitest run src/features/espera-invisivel` (autor + QA): 33 testes, passam (23 do autor + 10 do QA).
- `vitest run src/features/operacional/semanal.test.tsx`: 24 passam.
- `vitest run src/content`: **1 falha**, `termos.test.ts` "CA-17: ... só os arquivos da lista fechada citam P50, P85, P95 ou percentil": `features/espera-invisivel/components/CartaoEI.tsx` agora cita "(P50)" (`leituraFL1`) e não está na lista `CITAM_O_TERMO_HOJE`. A base `4bcb89d` não citava. O autor não rodou `src/content`.

## Mutação no diff (cópia por git archive; teste do autor = `espera-invisivel.test.tsx`, 23 testes)

| Mutante | Teste do autor | Teste do QA |
|---|---|---|
| `z === 0` -> `z === 1` (menos de 1) | SOBREVIVE | mata (3 falhas) |
| `acimaDe50` -> `false` (sufixo) | SOBREVIVE | mata (1 falha) |
| `Math.round` -> `Math.floor` (Z) | SOBREVIVE | mata (2 falhas) |
| D sempre no plural (sem singular) | SOBREVIVE (regex `dias?`) | mata (2 falhas) |
| rótulo do time sem "compromisso até a entrega" | morre | n/a |
| ramo `nivel === 'FL1'` -> `false` | morre | n/a |

Os testes do QA estão em `web/src/features/espera-invisivel/qa-fl1-frase.test.tsx` (arquivo novo, sem commit); com eles, os 4 mutantes sobreviventes morrem. Os 10 testes passam no head e falham com a regra quebrada, que é o vermelho antes do verde por mutação (não rodei `--vermelho` contra a base, porque a base não tem a regra nova).

## Observações sobre a especificação

- O exemplo da seção 1.2 escreve "cerca de 1,4 dia útil", mas a regra de preenchimento diz singular só com D arredondado exatamente 1,0. O código segue a regra ("1,4 dias úteis"). A especificação se contradiz; vale a regra, e o teste do QA a fixa.
- O modelo diz "cerca de {Z} foram de espera"; o exemplo e o código dizem "foi". Com Z maior que 1 sai "cerca de 25 foi de espera", e com Z = 0 sai "cerca de menos de 1 foi" (literal do modelo). Concordância é decisão do UX, não do dev.

## Revalidação (delta 7d63334d..931dda52)

Head `931dda5`. Delta: `CartaoEI.tsx`, `notas.ts`, `termos.test.ts`, `espera-invisivel.test.tsx`, e2e (título do FL1) e `qa-fl1-frase.test.tsx` (agora no commit do autor, ajustado ao texto novo). Cópia por `git archive` do head, `node_modules` de `front-113-amostra`, vitest com 2 workers; sem PR, a suíte inteira fica para o CI (não afirmo CI verde).

- A1 resolvido: `termos.test.ts` lista `features/espera-invisivel/components/CartaoEI.tsx` em `CITAM_O_TERMO_HOJE`; `vitest run src/features/espera-invisivel src/content/termos.test.ts`: 3 arquivos, 41 testes, passam (CA-17 incluso). Crescer a lista fechada é decisão de contrato: o review/dono confirma.
- A2 resolvido: com `qa-fl1-frase.test.tsx` no head, os mutantes anteriores morrem (cópia, base verde 41/41):

| Mutante | Resultado |
|---|---|
| `z === 0` -> `z === 1` (menos de 1) | morre (3 falhas) |
| `v.acimaDe50` -> `false` (sufixo) | morre (1 falha) |
| `Math.round` -> `Math.floor` (Z) | morre (2 falhas) |
| singular de D (`v === 1` -> `false` em `fmtDiasUteis`) | morre (2 falhas) |
| concordância `z > 1` -> `z > 99` (novo no delta) | morre (2 falhas) |

- Texto novo (CA-2, CA-3, CA-4): o teste do QA fixa o texto exato do exemplo do dono ("...leva 247,1 dias úteis. A diferença, cerca de 1,4 dias úteis ... de cada 100 dias úteis da demanda, cerca de 1 foi de espera."); D sai dos números já arredondados (248,5 - 247,1 = 1,4; D=1,04 vira singular). O e2e (`TITULO_FL1`) não foi rodado aqui: fica para o CI.
- A concordância "foram"/"foi" (parte do A3) virou código e está provada pelo mutante acima; resta a divergência na especificação.

## Achados

- A3 (recomendado) docs/ux/113-ei-fl1-e-cfd.md:55 · exemplo "1,4 dia útil" da especificação contradiz a regra de singular (código e teste seguem a regra: "1,4 dias úteis"); o UX ajusta o texto, vira cartão depois do merge.
