---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k490-o14-textos-front
commit: f6135dc7452ad597b39c0c7fcabae6568686cdb6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# Parecer de QA - K-490, textos do O14 no front e largura do rótulo (E4.66)

Head `f6135dc` sobre a develop do front `7cbff856`. Diff: `catalogo-metricas.ts`, `fluxo.tsx`, `notas.ts`, `rotulos-o14.ts` e os testes `o14-textos-largura.test.tsx` e `ramos.test.tsx`. Sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde. Sem pronto e sem cobertura completa do web (fica para o lote). Não há especificação de UX com `CA-n` para este cartão; as obrigações vêm do brief (textos iguais aos do back K-488; rótulo de 140 px abaixo de 640 px). Os testes do autor foram lidos depois do código, sem independência.

## Execução

- Vitest `src/features/complementares` e `src/content`, `--maxWorkers=2`: 18 arquivos, 419 testes, todos passam (96 s).
- Playwright `tests/complementares.spec.ts`, uma vez, `E2E_PORTA=4397 E2E_SEM_ALT=1`, 1 worker, 375 e 1280 px: 31 passaram, 1 falhou (COMP-01 `/operacional?cadencia=semanal` a 375 px, estouro de 30 s do teste; ver A1).
- Medição à parte (spec descartável, apagado ao fim, nada rastreado mudou): `/operacional?cadencia=semanal`, cartão O14 em `data-estado=ok`, captura a 375 e a 1280 px.

## Mutantes (no diff)

- M1 `fluxo.tsx`: `plural(semOrigem, 'demanda', 'demandas')` para `plural(semOrigem, 'demandas', 'demandas')`. Morreu: `aviso no singular com 1 demanda` falhou (1 falhou, 7 passaram).
- M2 `rotulos-o14.ts`: `estreita ? LARGURA_ROTULO_O14_ESTREITA : LARGURA_ROTULO_O14` para `estreita ? LARGURA_ROTULO_O14 : LARGURA_ROTULO_O14`. Morreu: `abaixo de 640 px usa 140 px e acompanha a mudança de tamanho` falhou (1 falhou, 7 passaram).
- Os dois arquivos foram restaurados; `git status` sem arquivo rastreado alterado.

## Critério -> teste -> resultado

| Obrigação                                                                                    | Teste                                                              | Fronteira protegida | Resultado                                                                 |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------- | ------------------------------------------------------------------------- |
| Aviso de sem origem no singular                                                              | `o14-textos-largura.test.tsx` "aviso no singular com 1 demanda"    | 1 item              | ok (M1 derruba)                                                           |
| Aviso no plural                                                                              | "aviso no plural com mais de 1 demanda"                            | 2 itens             | ok                                                                        |
| Sem demanda sem origem, sem aviso                                                            | "sem demanda sem origem, não há aviso"                             | zero                | ok                                                                        |
| Notas do O14 (oQueE e comoSeCalcula com N_ORIGENS, comoLer, cuidados com entregue ou criada) | mesmo arquivo, bloco de textos; `ramos.test.tsx`                   | contrato de origens | ok                                                                        |
| Pergunta do catálogo e meta                                                                  | testes de `src/content`                                            | n/a                 | ok                                                                        |
| Rótulo 220 px a partir de 640 px e 140 px abaixo, acompanhando a mudança                     | "a partir de 640 px usa 220 px" e "abaixo de 640 px usa 140 px..." | limite de 640 px    | ok (M2 derruba); o teste do hook usa matchMedia simulado, não o navegador |
| Barras legíveis a 375 e a 1280 px                                                            | captura do O14 em navegador real                                   | tela estreita       | ok (abaixo)                                                               |
| Acessibilidade automática (axe)                                                              | COMP-01 a 375 e 1280 do spec                                       | n/a                 | 1280 ok; 375 em `/operacional`: ver A1                                    |

## Legibilidade do O14 (captura)

- 375 px: o gráfico cabe sem rolagem horizontal; as barras ocupam cerca de 190 px de largura útil (eixo 0 a 60 itens). Os rótulos truncam com reticências ("1. Erro em entrega a…"), mas o prefixo numérico os distingue e a maior origem vem dita no texto acima do gráfico. Legível.
- 1280 px: rótulo de 220 px, só as origens mais longas cortam ("5. Processo manual que deveria e…"); barras largas. Legível.
- Aviso de sem origem (singular e plural), nota de cuidado e pergunta batem com o texto do back.

## Achados

- A1 (recomendado) e2e/tests/complementares.spec.ts:72 · COMP-01 a 375 px em `/operacional?cadencia=semanal` estourou os 30 s (rodada única, 1 worker); causa não provada (o O14 carrega em segundos na medição à parte). Confirmar no CI do PR; se repetir, vira cartão.
