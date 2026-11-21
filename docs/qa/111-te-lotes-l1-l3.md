---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: feature/110-te-lotes
commit: bd081297ddac0ff6d374384ecbaeca97bea5d6f7
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---
# QA: 111-te-lotes-l1-l3 (etapa E1.6)

Escopo: lotes L1 (T7 + EI_FL2), L2 (E5) e L3 (E1, E9, EI_FL3 em segmento único, Q-5) do plano 110-plano-taticas-estrategicas, head 35defd4c, diff contra d6c1f11f. Sem PR ainda: a suíte inteira fica para o CI do PR; aqui só os cenários dos lotes, rodados local.

## Critério → teste → resultado
| Critério (plano) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| L1: T7 e EI_FL2 no mapa real, versão t7-dado-real | packages/contratos/src/origem.test.ts; packages/metricas/src/core/criterios.te-lotes.test.ts (L1) | data depois do marco zero 19/11; afeta só T7 e EI_FL2 | passou |
| L2: E5 no mapa real, versão e5-dado-real | criterios.te-lotes.test.ts (L2); origem.test.ts | afeta só E5 | passou |
| L3: E1, E9, EI_FL3 reais, versão e1-e9-segmento-unico | origem.test.ts; criterios.te-lotes.test.ts (L3, ids únicos) | ids únicos na biblioteca | passou |
| Q-5: E1 com um segmento só (todos) | fixtures.cobertura.test.ts "Iniciativa e Melhoria entram juntas num segmento só (todos); 12 + 8 = 20 publica, 12 + 7 não" | mínimo 20 e 19 | passou |
| Percentil insuficiente abaixo de 20, pontos sempre | fixtures.cobertura.test.ts e e9.test.ts ("abaixo de 20 não há referência"; "com 20 concluídos a referência é o P85") | 19 e 20 | passou |
| E9 uma referência P85 sem filtro de tipo | e9.test.ts (segmento único; 12+8 não publicam, 12+8+5 publicam); estrategicas.test.tsx (sem seletor, "Sem referência") | vazio, 20 | passou |
| EI_FL3 segmento único, FL1 segue por tipo | businessmap.test.ts, painel-real-f6.test.ts, qa-f6-painel.test.ts, metricas.test.ts | segmentoPor 'todos' no FL3 | passou |
| T7, EI_FL2 e previsão de término saem do mapa real (server) | painel-real-f6.test.ts, metricas.mapa.test.ts, metricas.paridade.test.ts | origem real, sem mock | passou |

## Cenários e resultado real
- packages/contratos (vitest): 13 arquivos, 241 testes, todos passaram.
- packages/metricas (vitest): 63 arquivos, 1533 testes, todos passaram.
- server (vitest, `--maxWorkers=2`; metricas, painel-real-f6, qa-f6-painel, metricas.mapa, metricas.paridade): 5 arquivos, 231 testes, todos passaram.
- web (vitest, `--maxWorkers=2`; src/features/complementares e src/features/estrategico): 17 arquivos, 413 testes, todos passaram.
- Mutante (temporário, restaurado, sem diff em e1.ts): em `packages/metricas/src/businessmap/e1.ts`, `const itens = concluidosDeProjeto(ctx, f)` virou `...filter((i) => i.m.card.tipo === 'Iniciativa')` (volta do filtro por tipo). `vitest run src/businessmap`: 2 falharam, 475 passaram: "E1: segmento único (Q-5, plano 110 L3) > Iniciativa e Melhoria entram juntas num segmento só (todos); 12 + 8 = 20 publica, 12 + 7 não" e "E1: projetos concluídos no mesmo instante do início têm fração de espera zero". O mutante morreu.
- Volta (E1.11, head 24999aa7, delta de 35defd4c): docs:check ok (1933 páginas, 71 métricas); forge-check docs rc 0; web vitest `--maxWorkers=2` (estrategico, complementares, espera-invisivel) 18 arquivos, 432 testes, todos passaram (E1 sem seletor de tipo, EI do FL3 sem aba Tipo, notas novas); e2e (chromium, 1 worker, estrategico-011-lote1 e espera-invisivel-nos-paineis) 33 passaram, 1 falhou: ET-06 (A1); link antigo `/estrategico?e1=Iniciativa` e `?e1=Melhoria&e9=Melhoria` carrega o E1 sem aba, sem radio e sem erro de página (spec temporário, removido; nada no código lê o parâmetro); contrato fotografado conferido pelo docs:check (snapshots E1, E9, EI_*).
- Não rodados aqui: suíte inteira, e2e e pg (ficam para o CI do PR). Vermelho antes do verde por `forge-testes --vermelho` não se aplica (projeto, não o Forge); o mutante que reproduz o comportamento anterior faz o papel e derruba o teste novo do L3.
- Revalidação (E1.13, head bd081297, delta 24999aa7..bd081297, só e2e/tests/estrategico-011-lote1.spec.ts): o ET-06 agora espera E9 sem abas, sem seletor de tipo e uma só referência P85. e2e (chromium, 1 worker, estrategico-011-lote1 e espera-invisivel-nos-paineis numa rodada): 34 passaram, 0 falharam. A1 fechado. Suíte inteira: check-run bateria do PR.
