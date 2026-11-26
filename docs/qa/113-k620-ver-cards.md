---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k620-ver-cards
commit: b40392a06f5cdc930e7c3d60ba6a533ce4c862c8
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: lista de cards do O10 e do O12, servidor (K-620, E18.145)

Head b40392a0, base a72295a1 (develop). Diff: 20 arquivos, rotas `GET /api/v1/metricas/{O10,O12}/cards`, contrato `lista-cards.ts`, biblioteca `lista-cards.ts` (mesma seleção do cartão, extraída em `backlogDoTimeO10` e `acordosDoO12`/`vencidosO12`), `link-card.ts` e `BUSINESSMAP_URL_CARD`. Sem especificação de UX (etapa de servidor): as obrigações vêm do brief e de `docs/api/metricas.md` (seção K-620).

## Ambiente e limite desta rodada

- Sem PR para a branch e sem acesso ao GitHub a partir do sandbox: **não há check-run `bateria` do sha**, então não gravo `- ci: <sha> verde`; o `forge-check pr` não aceitará este aprovado até o PR existir com o CI do `b40392a0` verde. Não rodei a suíte inteira nem o `pronto`.
- Rodei só os testes do diff e os meus: vitest com 2 workers, na worktree (sem commit) e numa cópia por `git archive` em `mktemp -d` para vermelho e mutantes. Máquina compartilhada, carga alta (dono liberou).
- Verde local: `server/tests/metricas.cards.test.ts`, `link-card.test.ts`, `plataforma2.test.ts` (3 arquivos, 68 testes) e `packages/metricas/src/businessmap/lista-cards.test.ts` (9 testes). Meu arquivo novo: `server/tests/qa.k620.cards.test.ts` (10 testes, verde). Sem dado real: o mock é sintético; nenhum dado de cliente.

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| O12: total da lista = `totais.vencidos` do cartão, com os mesmos filtros | autor "200 no schema fechado..." (período 6m/12m, data, tipo); QA "equipe, setor e sistema (um a um e combinados)" (7+ combinações) | filtros de recorte; `pageSize` 200 | verde; vermelho na base; M1, M13 mortos |
| O10: total = `time.n` e soma por faixa = contagem do histograma | autor (5 filtros); QA (mesmas combinações) | faixa e recorte | verde; M14 morto |
| O recorte por equipe de fato muda a lista | QA "o recorte por equipe de fato muda a lista" | equipe ignorada pelo filtro | verde (o teste do autor "a equipe filtra" usa rota 404 e pula o ramo: A1) |
| Paginação estável, sem repetir, página além do fim vazia | autor (O12, páginas de 2); QA (O10, páginas de 7) | último item da página, `page` > total | verde; M1 morto |
| `page`/`pageSize` padrão 1 e 50; máximo 200; 0 e 201 recusados | QA "sem page e pageSize"; autor e QA (400) | padrão, mínimo, máximo, logo fora | verde; M8 morto |
| 400: parâmetro desconhecido (inclui pessoa), tipo inválido, data futura, `de` sem custom | autor (O12) e QA (O10) | parâmetro estrito | verde; M4 morto |
| 422: período fora do histórico | autor (O12) e QA (O10) | `de`/`ate` fora da base | verde |
| ETag por página, `cache-control`, 304 sem corpo | autor (O12); QA (O10, e ETag muda com página, filtro e métrica) | página, filtro | verde; M2, M3 mortos |
| Nenhuma chave de pessoa, responsabilidade ou área; conjunto fechado de chaves | autor (O10 e O12) | regex de pessoa e lista exata de chaves | verde |
| Link nulo sem a variável | autor "sem o modelo, link null" | variável ausente | verde |
| Link montado com a variável (quadro e card certos) | **QA** "o link tem o card do item no lugar do card..." com ids numéricos; `link-card.test.ts` (unitário) | card e quadro só dígitos; ordem dos argumentos | verde; M5, M6, M7 mortos. O teste do autor passa vazio (A2) |
| Idade útil do O10 contada até a data de referência, não até hoje | QA "O10 em data de referência passada" | período custom no passado | verde; M12 morto |
| Sem dado real | autor "fora do modo mock..." | portão do mapa de origem | O10 e O12 estão no mapa real: o ramo nunca roda (A3); M16 equivalente hoje |
| A3 (ADR 0003): 200 itens com título longo < 50 KB gzip | autor | payload | verde |
| A1 e C3 (ADR 0003) | QA, medição abaixo | rota e cálculo | dentro do orçamento |

## Vermelho antes do verde

Cópia do `a72295a1` (`server/src`, `packages/metricas/src`, `packages/contratos/src`) com os arquivos novos removidos, rodando os testes de `server/tests`:

```
Test Files  3 failed (3)
Tests  22 failed | 1 passed (23)
AssertionError: expected 404 to be 200 / 400 / 422; expected undefined to be 'private, max-age=60'
tests/link-card.test.ts: falha de carga (link-card.ts não existe na base)
```

O 1 teste que passa na base é o "sem dado real" do autor, que aceita os dois ramos (A3).

## Medição pela ADR 0003 (mock em escala 0,25, 33 cards no O10 e 4 no O12, `inject`, carga alta)

- A1, rota com 25 datas de referência diferentes (sem reaproveitar a lista): O10 p95 3,9 ms (máx. 4,0), O12 p95 3,4 ms (máx. 4,8); orçamento < 300 ms.
- C3, CPU time da lista pela rota, app novo: O10 a frio 7,2 ms, p95 de 20 = 8,0 ms; O12 a frio 5,0 ms, p95 de 20 = 15,3 ms; orçamento < 50 ms p95 inclusive a frio (limite de CI 150 ms).
- Limite da medição: a escala é a do mock e a lista não tem cache (recalcula a cada chamada, decisão do autor no comentário de `listarCards`). A lista do O10 de todos os times com milhares de itens não foi medida; o servidor corta em 200 por página, mas a seleção e a ordenação são do conjunto inteiro. Sem achado: o custo é linear e o cálculo do cartão já faz a mesma seleção.

## Mutação no diff (cópia por `git archive`, 16 mutantes, vitest dos testes do servidor e do pacote)

```
morreu M1 pagina sem deslocar · morreu M2 etag sem a pagina · morreu M3 sem o 304 · morreu M4 data futura passa na lista
morreu M5 link ignora digitos do card · morreu M6 link ignora quadro invalido · morreu M7 quadro do link trocado (so apos o teste novo do QA)
morreu M8 pageSize padrao 200 (so apos o teste novo do QA) · morreu M9 O12 ordem do atraso invertida · morreu M11 situacao entregue vira aberto
morreu M12 idade util sem limite do expediente (so apos o teste novo do QA) · morreu M13 fim do mes exclusivo (pelo teste do servidor)
morreu M14 faixa errada · morreu M15 fim do atraso ignora descarte
SOBREVIVEU M10 O10 desempate por cardId removido
SOBREVIVEU M16 portao "sem dado real" desligado (equivalente hoje: O10 e O12 estao no mapa real)
```

M7, M8 e M12 sobreviveram ao conjunto do autor e morrem com o meu arquivo. M10: a ordenação com chave única é estável pela ordem de entrada, que no mock já vem por `cardId`; só um fixture com entrada fora de ordem o distingue (A4). M16 é equivalente enquanto o mapa de origem tiver O10 e O12; aceito por mim com essa justificativa.

## Achados

- A1 (recomendado) server/tests/metricas.cards.test.ts:158 · o teste "a equipe filtra" busca a equipe em /api/v1/referencia/equipes (404): o ramo nunca roda. O certo é /api/v1/filtros/businessmap. Meu qa.k620.cards.test.ts cobre; corrigir ou apagar o do autor.
- A2 (recomendado) server/tests/metricas.cards.test.ts:61 · "o link vem do modelo" passa vazio: os ids do mock (S-0001, quadro-senior) não têm dígitos, todo link sai null (0 de 33, 0 de 4) e o if nunca confere. Só o meu teste, com ids numéricos, prova a montagem.
- A3 (recomendado) server/tests/metricas.cards.test.ts:176 · o teste "sem dado real" aceita os dois ramos; com O10 e O12 no mapa real só roda o else e não prova o portão. Afirmar o ramo esperado ou forçar uma métrica fora do mapa.
- A4 (recomendado) packages/metricas/src/businessmap/lista-cards.test.ts:108 · nada prova o desempate por cardId do O10: tirar a chave cardId (M10) não derruba teste. Incluir fixture com idades iguais e entrada em ordem inversa.

## Observações

- Nenhuma chave de pessoa, responsabilidade, área ou ranking no corpo; chaves por item fechadas: O12 `cardId, dataAcordada, diasAtrasoUteis, link, mesAcordo, situacao, tipo, titulo`; O10 `cardId, faixa, idadeDiasCorridos, idadeDiasUteis, link, tipo, titulo`. O `titulo` do card do BusinessMap vai à tela (o brief não o proíbe; a regra de título é do Acelerato). Fica para a segurança confirmar.
- `calcularO12` mantém o laço próprio de vencidos; a lista usa `vencidosO12`. Hoje os totais batem em todos os recortes testados (equipe, setor, sistema, período, tipo, data), mas são duas implementações da mesma conta: a igualdade de total do teste é a guarda contra divergência; mantê-la.
- Teste meu: `server/tests/qa.k620.cards.test.ts`, sem commit (ordem do brief). Quem commita é o assistente, junto do parecer.
