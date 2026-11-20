---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k177-t14-leitura
commit: f26e4a9c42b8f76d33ea79a8d80681915a032d3b
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA do K-177 na tela da T14 (E2.470)

Head testado: `535756ff` (`fix/110-k177-t14-leitura`), worktree `front-k177`. Escopo: `taticas.tsx`, `notas.ts`, `taticas.test.tsx`. O check-run `bateria` do CI do PR não existia neste momento, então a suíte inteira não é citada; aqui só os cenários abaixo, rodados localmente.

## Critério -> teste -> resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| K-177 M-2: leitura com oculto diz que o total é dos projetos com outros times exibidos | `taticas.test.tsx` "K-130: linha oculta mostra só Meu time..." | recorte misto (visível + oculto) | passa; cai sob o mutante M1 |
| K-177 B-1: linha oculta se anuncia, sem % nem fração (CA-45) | mesmo teste + e2e `K177-AXE` (`t14-fatia-aviso-*`) | linha oculta sem dado de outros times | passa |
| K-177 B-2: todos ocultos não vira "vazio", sem total e sem aviso de total | `taticas.test.tsx` "K-177 B-2: todos os projetos ocultos..." | todos ocultos (limite) | passa; cai sob M2 e M3 |
| Nota da T14 sem texto simulado | `notas-sem-simulado.test.ts` (2 testes) | n/a | passa |
| B-3: axe AA na T14 com projeto oculto | `e2e/tests/t14-oculto-axe-k177.spec.ts` | 1280 e 375 px, 2 equipes com oculto | 4 de 4 passam; zero violações crítica ou séria no cartão e na página |

## Execução (um arquivo de cada vez)
- `vitest run src/features/complementares/taticas.test.tsx`: 39 passam.
- `vitest run src/features/complementares/notas-sem-simulado.test.ts`: 2 passam.
- `playwright test tests/t14-oculto-axe-k177.spec.ts --project=chromium`: 4 passam (47,6 s).

## Mutantes (arquivo restaurado com `git show HEAD:<arquivo> > <arquivo>` após cada um; `git status` limpo no fim)
| Id | Mutação em `taticas.tsx` | Esperado | Obtido |
|---|---|---|---|
| M1 | `const temOculto = false` (a leitura volta a ignorar ocultos no escopo do total) | um teste cai | morreu: "K-130: linha oculta mostra só..." (1 falha, 38 passam) |
| M2 | `const todosOcultos = false` (todos ocultos volta a "vazio") | um teste cai | morreu: "K-177 B-2..." (1 falha, 38 passam) |
| M3 | `leituraT14` com todos ocultos devolve `false` (sem frase) | um teste cai | morreu: "K-177 B-2..." (1 falha, 38 passam) |

`forge-testes --vermelho` não se aplica (repositório de produto, não o Forge); a prova de que os testes novos falham sem a implementação é a dos mutantes acima.

## Dado do mock para o B-3
O mock embutido tem projeto oculto na T14 para `equipe=plataforma-5g` e `equipe=fluig` (sondado: 2 linhas ocultas em cada; `erp-protheus` e `portal` não têm). O caso de todos ocultos não existe no mock, então o axe nesse estado não foi medido; fica coberto só pelo teste de componente (B-2). Não forjei resposta de rede para ele.

## Achados
- A2 (recomendado) e2e/tests/t14-oculto-axe-k177.spec.ts:1 · Axe com todos os projetos ocultos não coberto por falta de dado no mock; cobrir quando o mock ganhar a equipe.

## Parecer
Aprovado. Nenhum bug aberto. O spec novo em `e2e/tests/` está sem commit (o brief proíbe commit).

## Delta E2.475 (535756ff -> f26e4a9c: textos da T14 e concordância, UX A1 a A6)
Escopo do delta: `taticas.tsx`, `notas.ts`, `taticas.test.tsx`, spec axe. O A1 anterior (texto travado no e2e) foi resolvido: o spec já usa "(restante do projeto não exibido)". O A2 segue em aberto.

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| A1 do review: concordância "Uma outra está em outro time." e sem frase quando sobram 0 | `taticas.test.tsx` "A1 do review..." | singular (n-k = 1) e zero | passa; cai sob o mutante M4 |
| A5/A6: legenda da tabela sem jargão; sem barra, sem legenda e selo curto | `taticas.test.tsx` "todos ocultos" | todos ocultos | passa |
| Textos novos da linha oculta e da leitura (A2 a A4) | `taticas.test.tsx` (T14, 2 testes) | recorte misto | passa |
| B-3 axe com texto novo | `t14-oculto-axe-k177.spec.ts` | 1280 e 375 px | 4 de 4 passam |

Execução (um de cada vez, head f26e4a9c): `taticas.test.tsx` 40 passam; `notas-sem-simulado.test.ts` 2 passam; `playwright test tests/t14-oculto-axe-k177.spec.ts --project=chromium` 4 passam (26,0 s).

Mutante (restaurado com `git show HEAD:<arquivo> > <arquivo>`; `git status` de `web/` limpo no fim):
| Id | Mutação em `taticas.tsx` | Esperado | Obtido |
|---|---|---|---|
| M4 | ramo `outras === 1` volta a ' As outras 1 estão em outros times.' | um teste cai | morreu: "A1 do review..." (1 falha, 39 passam) |

Nota: uma primeira tentativa de M4 trocou também o ramo plural (204 virou 1) e derrubou 3 testes; foi descartada por ser larga demais, e o M4 acima é o preciso.

Parecer do delta: aprovado no head f26e4a9c. Nenhum bug aberto.
