---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-resumo-linguagem-simples
commit: 388ac1b257cf594cb40793199cf37cef72f8240c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# Parecer de QA - resumo em linguagem simples e Sustentação para todos os times (E2.379)

Especificação: `docs/ux/110-resumo-linguagem-simples.md` (CA-1 a CA-16), `docs/ux/110-revisao-resumo.md`. Worktree `front-resumo`, head 388ac1b2. Sem PR e sem check-run `bateria`: a suíte inteira e o e2e ficam para o CI do PR (restrição do brief). Os vitest rodaram de dentro de `web/` (`TZ=UTC pnpm exec vitest run src/<arquivo>`), um arquivo por vez.

## Execução (todos rc=0)
| Arquivo | Testes |
|---|---|
| `features/operacional/resumo/linguagem-simples.test.tsx` | 11 passaram |
| `features/operacional/resumo/modelo.test.ts` | 16 passaram |
| `features/operacional/resumo/resumo.test.tsx` | 26 passaram |
| `features/operacional/resumo/componentes.test.tsx` | 34 passaram |
| `features/sustentacao/sustentacao.test.tsx` | 25 passaram |
| `features/sustentacao/ramos.test.tsx` | 11 passaram |
| `components/ui/TermoDica.test.tsx` | 10 passaram |

O brief diz só "ramos.test.tsx": rodei também os outros cinco (operacional 16, tático 22, complementares 36, estratégico 6, visão geral 6), todos verdes.

## Mutantes (mutação temporária no worktree, restaurada por `cp` do backup; `git diff --quiet -- web` e `git status` conferidos limpos de código ao fim)
| Mutante | Resultado | Quem matou |
|---|---|---|
| (a) `modelo.ts` S1 m=1 k=0: "a metade dos chamados não passou do prazo" vira "passou do prazo" | morto | `linguagem-simples.test.tsx` > "prioridade única avaliada: S1 e S2 dizem 'não passou'..." (`modelo.test.ts` não o pega: 16 verdes) |
| (b) `NumeroChave.tsx:37`: o prefixo "Bom:/Atenção:" deixa de ser retirado no período de ajuste | morto | `linguagem-simples.test.tsx` > "em período de ajuste a leitura não leva 'Bom:' nem 'Atenção:'" (esperado 'Em nenhuma das 2...', obtido 'Bom: em nenhuma das 2...'). `componentes.test.tsx` não o pega (34 verdes) |
| (c) `termos.ts` `NOMES_PRIORIDADE.P1` vira 'P1' (sem "Crítico") | morto | `linguagem-simples.test.tsx` > "decisão do dono: as prioridades urgentes aparecem com o nome do processo de incidente" |
| (d1) "mediana zero" numa frase nova do resumo (`modelo.ts:215`, meta do cartão de itens antigos) | morto | varredura CA-1/CA-14 e CA-1/CA-5 (2 testes caem) |
| (d2) "S1" solto na meta do cartão de volume (`modelo.ts:332`) | morto | varredura CA-1/CA-14 |
| (d3) "mediana" na leitura do S1 com k>0 | morto | varredura CA-1/CA-14, CA-3 e o teste do período de ajuste |

## Teclado e leitor de tela das dicas (por teste)
- `linguagem-simples.test.tsx` CA-5/CA-11: gatilho "O que é Período de ajuste?" com nome acessível, foco por teclado, Enter abre o texto de `termos.ts`, Esc fecha, foco volta ao gatilho.
- `TermoDica.test.tsx` A2/CA-8: só com teclado, Enter abre a dica; A6: com a dica aberta o gatilho é descrito pelo texto (`aria-describedby`); CA-1/CA-8: Esc fecha e mantém o foco.
- Espaço (CA-11 cita Enter e Espaço) não tem teste próprio: o botão nativo cobre, não vale achado.
- CA-13 (nome do link é o texto novo, sem código): `componentes.test.tsx:58`.
- CA-16 (360 px e contraste com axe) é e2e; não rodei (fora da permissão do brief). `e2e/tests/sustentacao-no-operacional.spec.ts:292` (CA-19, axe por visão) é a evidência no CI.

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-1 | `linguagem-simples` varredura (2 testes) | jargão e código na superfície | passou, mutantes d1-d3 mortos |
| CA-2 | `linguagem-simples` (leitura > 20 caracteres por cartão) | n/a | passou |
| CA-3 | `linguagem-simples` CA-3 e "prioridade única" | k=0, k>0, m=1 | passou, mutante (a) morto |
| CA-4 | `linguagem-simples` CA-4 | janela vinda do parâmetro | passou |
| CA-5 | `linguagem-simples` (2 testes) | período de ajuste sem veredito | passou, mutante (b) morto |
| CA-6 | `componentes.test.tsx:55` | n/a | passou |
| CA-7 | `linguagem-simples` CA-7 | abaixo de 20 itens | passou |
| CA-8, CA-13 | `componentes.test.tsx:58` | n/a | passou |
| CA-9, CA-10, CA-15 | `resumo.test.tsx`, `componentes.test.tsx`, `modelo.test.ts` | singular/plural, fonte única | passou (não mutei) |
| CA-11 | `linguagem-simples`, `TermoDica` | teclado, Esc, foco | passou |
| CA-12 | `linguagem-simples` CA-12 | texto à mão em componente | passou |
| CA-14 | `linguagem-simples` varredura | pessoa e ranking | passou |
| CA-16 | e2e (CI) | 360 px, contraste | não executado aqui |

Decisão do dono (nome do processo de incidente nas prioridades): coberta, mutante (c) morto.

## Provas
- Vermelho antes do verde: os mutantes acima são a prova de que os testes novos caem sem a regra; `forge-testes --vermelho` não foi rodado (o repositório é o do projeto, não o Forge).
- Suíte inteira e e2e: ficam para o CI do PR (sem PR ainda).
