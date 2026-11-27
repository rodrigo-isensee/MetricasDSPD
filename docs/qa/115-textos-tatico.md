---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
etapa: E2.50
item: textos do Tático (K-660)
branch: fix/115-k660-textos-tatico
commit: 7398fe2
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 1
data: 2026-11-26
---

# QA dos textos do Tático (K-660), E2.27

Base `a8f62b82`. Itens conferidos contra `docs/qa/115-tatico.md`: D5, D7, D8, D10, D11, D12, D13, D14. Sem commit; só este parecer.

## Critério (defeito da bateria) -> verificação -> resultado

| Defeito | Verificação | Fronteira protegida | Resultado |
|---|---|---|---|
| D5 T3 "execução" é o ciclo | unidade `dias úteis de ciclo (início à entrega)`, Dica e nota dizem o que soma; `tatico.test.tsx` ajustado | n/a | fechado |
| D7 projetos de mesmo título | `rotulosDeProjetos` (teste novo, 2 iguais + 1 único) nas barras do T7 e na tabela e leitura do T9 | título repetido | fechado nas barras e no T9; dispersão do T7 ainda funde (A2) |
| D8 meta do T7 | catálogo e nota: "Sem limite de frentes, por decisão do dono" | n/a | fechado |
| D10 "semestre anterior" | aria-label, frase e nota do T5 dizem "mesmo período, seis meses antes" | n/a | fechado |
| D11 dois "prazo seguro" | notas T1 (total, do pedido) e T2 (ciclo, do início) se distinguem | n/a | fechado |
| D12 singular e plural | T3 (`unidadeDe`) e T7 (leitura e rótulos): ok; T4: leitura continua "chegam 1 itens por semana e saem 1" | 0, 1, 2 | **aberto no T4 (A1)** |
| D13 T1 inteiro | `fmtNumero(v, 1)` no gráfico empilhado | valor menor que 1 | fechado |
| D14 tipos da nota T3 | mapeamento conferido contra `packages/metricas/src/businessmap/t3.ts` (`FATIA_DO_TIPO`, develop `a72295a1`): Produto = Trabalho de produto e Iniciativa (e Bug interno, que `ehDemanda` exclui); Habilitador; Correção = Defeito em produção, Incidente, Requisição; Saúde = Dívida técnica, Melhoria | n/a | nota bate com o código |

Plurais (0, 1 e 2) lidos no código: T3 `unidadeDe` (1 item / 2 itens; zero cai em "itens"), T7 leitura e rótulos (1 projeto tem / 2 projetos têm; frente aberta/abertas; "está acima/estão acima"). T4 não tratado.

Nenhum número mudou: o diff só toca texto, rótulo e formato (T1 passa a 1 casa decimal, o mesmo da tabela abaixo dele).

## Execução

- `vitest run --maxWorkers=1 src/features/tatico src/content` na worktree: 5 arquivos, 55 testes, todos passam.
- Vermelho: `rotuloProjeto.test.ts` não existe na base (módulo novo); `tatico.test.tsx` agora espera `dias úteis de ciclo`, que a base não escreve.
- Mutação numa cópia em `mktemp -d` (testes `src/features/tatico`, 47 testes):

| Mutante | Resultado |
|---|---|
| M1 T3: singular "dia útil de ciclo" trocado pelo plural | sobreviveu |
| M2 T7: "projeto tem" trocado por "projetos têm" | sobreviveu |
| M3 T1: `fmtNumero(v, 1)` de volta a `fmtInteiro(v)` | sobreviveu |
| M4 T9: `rotulo(p)` de volta a `p.projeto` na tabela | sobreviveu |

Não rodei mutante para T5, catálogo, notas (nenhum teste lê o texto das notas do Tático; o mesmo vale para D10 e D11).

## Revalidação E2.36 (delta c1e0cf89..23234d56, volta E2.30)

`forge-check parecer delta`: 6 arquivos do domínio (CartaoT3, CartaoT4, notas.ts, notas-sem-simulado.test, tatico.test, `plurais-e-rotulos.test.tsx` novo com 10 testes).

| Ponto | Verificação | Resultado |
|---|---|---|
| A1 T4 plural | `verboChegar` e "item/itens" pelo valor exibido: 1 vira "chega 1 item por semana e saem"; 0, 2 e 1,5 em "chegam ... itens"; testado com 1, 2, 0 e 1,5 | fechado |
| A3 plurais do T3 e T7 | testes de 0, 1 e 2 (T3 itens e tempo, com 1,3 e 0,4 dia; T7 projeto tem/projetos têm, frente aberta/abertas); T3 passa a `Math.round(q)`, o singular segue o número exibido | fechado |
| A4 casa decimal do T1 e rótulo do T9 | teste do T1 (0,4 e 0,6 na tabela) e do T9 (id só no título repetido) | fechado |
| A2 dispersão do T7 | segue `indexOf(título)` (CartaoT7.tsx:99), fecha no back | aberto, recomendado (cartão) |
| Texto "Tempo de ciclo" no T3 | rótulo, Dica, nota e teste de notas trocados juntos | ok |

Execução (`--maxWorkers=1`, 5 GB livres): `src/features/tatico` e `notas-sem-simulado`: 6 arquivos, 59 testes, passam.

Mutação do delta, em cópia no scratchpad (módulo `plurais-e-rotulos`, 10 testes; base verde):

| Mutante | Resultado |
|---|---|
| M1 T3 singular do tempo trocado pelo plural | morreu |
| M2 T7 "projeto tem" trocado por "projetos têm" | morreu |
| M3 T1 `fmtNumero(v, 1)` por `fmtInteiro(v)` | morreu |
| M4 T9 `rotulo(p)` por `p.projeto` | morreu |
| M5 T4 "chega" trocado por "chegam" | morreu |
| M6 T4 "item" trocado por "itens" | morreu |
| M7 T3 `Math.round(q)` do ramo de itens de volta a `q` | sobreviveu; equivalente: a quantidade de itens é inteira, o arredondamento só importa no ramo de tempo (coberto pelo M1 e pelo caso 1,3) |

## Revalidacao E2.50 (delta 16c81b4..7398fe2, volta E2.45)

`rotuloProjeto.ts` reescrito com dois `Set` (vistos e repetidos); mesmo comportamento, sem o `?? 0` morto. O teste de 2 iguais + 1 unico segue valendo (`rotuloProjeto.test.ts`, mais o caso do T9). O bug baixo do T7 (A2) segue como estava. As falhas de e2e do lote foram carga (passaram sozinhas).

Execucao (`--maxWorkers=1`, load1 < 9): `rotuloProjeto.test.ts` e `plurais-e-rotulos.test.tsx`: 2 arquivos, 11 testes, passam.

Mutacao em copia no scratchpad (base verde):

| Mutante | Resultado |
|---|---|
| M1 `repetidos.has` trocado por `vistos.has` no rotulo | morreu (2 testes) |
| M2 sufixo ` (id)` retirado do titulo repetido | morreu (2 testes) |
| M3 `if (vistos.has(...))` invertido para `!vistos.has(...)` | morreu (2 testes) |

## Achados

- A2 (recomendado) web/src/features/tatico/components/CartaoT7.tsx:99 · a dispersão ainda acha a coluna por `indexOf(título)`: dois projetos de mesmo título caem na mesma coluna; a API não manda o id na idade da frente, então fecha no back (cartão).
