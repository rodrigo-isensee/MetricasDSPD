---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k496-web-corte-rotulo
commit: 40d9294b296882b1c84fca9aa001de8ef3412de8
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: K-496 no web, corte do rótulo do O14 (etapa E4.83)

Escopo: head 40d9294b, base ebb3348b. O K-496 move `corteDoRotulo` (largura / 6.5) para `Barras.tsx`, que o exporta e o usa no tick do eixo; o O14 deixa de ter conta própria (`rotulos-o14.ts` perde a função). Os testes passam a olhar a largura que o cartão entrega ao gráfico e o corte do tick. Sem PR: a suíte inteira fica para o CI do PR; não afirmo CI verde. Sem pg e sem pronto, por ordem do brief.

## Obrigação → teste → resultado

| Obrigação                                                          | Teste                                                                                                                                                                                                                              | Fronteira protegida                         | Resultado |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------- |
| Uma só conta de corte, a do Barras                                 | `graficos-composicao.test.tsx` "horizontal: o tick do eixo corta pela largura recebida" (`corteDoRotulo(130)` = 20 e tick = 19 caracteres + `…`); `o14-textos-largura.test.tsx` "medido" usa o `corteDoRotulo` importado do Barras | corte exato (n-1 + reticências)             | passou    |
| O cartão O14 passa ao gráfico a largura do hook, larga ou estreita | `o14-textos-largura.test.tsx` "o cartão passa ao gráfico a largura do hook, estreita ou não" (espia as props de `Barras`, conjunto = só a esperada, mínimo de 1 chamada)                                                           | 220 px e 140 px; guarda contra espião vazio | passou    |
| O tick corta pela largura recebida, não pelo padrão (110)          | o teste do tick acima, com 130 px                                                                                                                                                                                                  | largura diferente do padrão                 | passou    |
| Rótulos do O14 seguem legíveis (UX E4.59 A12)                      | os casos antigos do arquivo (corte > 3 caracteres na estreita, textos iguais ao back)                                                                                                                                              | tela estreita                               | passou    |

## Execução

- vitest de `web/src/components/charts` e `web/src/features/complementares` (`--maxWorkers=2`, TZ=UTC): 19 arquivos, 451 testes, todos passaram.
- e2e `complementares.spec.ts` (playwright direto, `E2E_PORTA=4396`, `E2E_SEM_ALT=1`, uma vez): 30 passaram, 0 falharam.
- Vermelho antes do verde: `forge-testes --vermelho` não se aplica a este projeto; a prova de que os testes novos dependem da regra são os mutantes M2 e M4 abaixo (cada um derruba só o teste novo).

## Mutação (cópia do head em pasta temporária, `git archive`, `--cache=false`, `--maxWorkers=2`)

Canário: o head sem mutante, nos 2 arquivos de teste, 37 testes passaram. Cópia apagada ao fim.

| Mutante                                                                                                | Resultado                                                       |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| M1 `largura / 6.5` → `/ 7`                                                                             | morreu (2 falhas: tick e "medido")                              |
| M2 tick usa `corteDoRotulo(110)` em vez de `corteDoRotulo(larguraRotulos)` (o que sobrevivia no front) | morreu (1 falha: "o tick do eixo corta pela largura recebida")  |
| M3 `width={larguraRotulos}` → `width={110}` no YAxis                                                   | sobreviveu (ver A1)                                             |
| M4 cartão O14 passa `larguraRotulos={undefined}`                                                       | morreu (1 falha: "o cartão passa ao gráfico a largura do hook") |
| M5 hook ignora a tela estreita (sempre 220)                                                            | morreu (3 falhas)                                               |
| M6 hook sempre estreita (140)                                                                          | morreu (3 falhas)                                               |
| M7 `truncar` sem o `max - 1` (`slice(0, max)`)                                                         | morreu (1 falha)                                                |

6 de 7 mortos. M3 sobrevive porque o jsdom não mede o eixo; a largura do `YAxis` não aparece no DOM que o teste lê.

## Achados

- A1 (recomendado) web/src/components/charts/Barras.tsx:225 · M3 sobrevive: nenhum teste prende `width={larguraRotulos}` do YAxis; o corte do tick tem teste, a largura do eixo não. Virar cartão depois do merge (teste com a prop do eixo ou e2e de largura).
