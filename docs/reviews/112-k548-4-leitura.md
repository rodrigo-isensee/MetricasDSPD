---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k548-4-leitura
commit: 08b539b526dc9156e5c2d60cedfa3a2341c8f822
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: forma de leitura derivada da estrita (K548-4; E1.461)

- Branch `feature/112-k548-4-leitura`, base `develop` em `df769618`, head `db9033c2` (um commit, `feat(contratos): forma de leitura derivada da estrita (K548-4)`).
- Diff: `packages/contratos/src/leitura.ts` (+55, novo), `validacao.ts` (+27), `leitura.test.ts` (+207), `server/tests/leitura-contratos.test.ts` (+152) e o fragmento `changelog.d/feature-112-k548-4-leitura.md`.
- Tamanho (H1): 82 linhas de código, fora testes e documentação. Um comportamento só. Dentro do teto.
- Referências: cartão K548-4 (`docs/architecture/112-k548-contrato-strict.md`, seção 7, linha 185), ADR 0036 D3 e parecer de segurança da S1 (`docs/security/112-k548-s1.md`, branch `docs/112-k548-3-seguranca`, R1 a R6).

## Conferência contra o cartão

- **Função única.** `paraLeitura` (`leitura.ts:31-55`) clona cada nó pela definição dele (`clone(def)`) e troca só o `shape` e o `catchall`. Assim os `checks` ficam. Ela desce por objeto, array, `union` (que cobre também `discriminatedUnion`, de `type` `union` no Zod 4.6.7 resolvido aqui) e pelos embrulhos `optional`, `nullable`, `default`, `readonly` e `nonoptional`.
- **Recusas.** Catchall diferente de `never` lança (`:44-47`); `passthrough`, `loose` e `catchall(x)` caem aí. Nó de tipo desconhecido também lança (`:54`). Confere com a D3.
- **Nenhum schema duplicado.** Todas as formas de leitura saem de `paraLeitura` sobre o schema estrito (`validacao.ts:131-142`), e nenhum arquivo de contrato foi tocado. `fechado` não muda.
- **Exportações.** `SCHEMAS_RESULTADO_LEITURA` cobre todos os ids, PV1 incluído (`validacao.ts:103`). Também estão exportadas as formas de O2 paginado, `semDadoReal`, filtros (fluxo e sustentação), referência, critério, estado e página de coletas, e apontamento. Bate com a lista do cartão.
- **Servidor segue estrito.** Nenhum arquivo de `server/src` foi alterado. A rota do apontamento serializa `respostaApontamentoSchema` (`server/src/modulos/apontamento/rotas.ts:73`), lido no código.
- **Regras invioláveis.** Nenhuma tocada. Não há métrica nem cálculo, e a fronteira de pessoa continua no servidor.

## R1 a R6 do parecer de segurança da S1

| Requisito                          | Situação                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 (refinamentos preservados)      | Conferido. O teste compara o número de `checks` nó a nó em todos os schemas de resposta (`leitura.test.ts:85-95`). Há também um teste de comportamento sintético, com `refine`, `regex` e `min` (`:142`), e o AB3 confere a contagem no apontamento (`:162`). O mutante `z.object(shape)` cai (M3 abaixo). Falta o teste com os corpos reais que violam A5, A10 e `schemas.ts:1460`: ver A2.                                           |
| R2 (strip em todo nó, por gerador) | Conferido. No pacote, `par` percorre estrita e leitura em paralelo em todos os schemas da lista e exige `catchall` ausente em cada objeto da forma de leitura. No servidor, o gerador injeta a chave em cada objeto alcançável do corpo calculado, para todo id de `METRICA_IDS`: a leitura aceita e descarta, e a estrita recusa nos objetos fechados (`leitura-contratos.test.ts:52-71`).                                            |
| R3 (servidor estrito)              | Conferido. Seis rotas devolvem 500 `INTERNAL_ERROR` sem o dado com a chave a mais, na raiz e em todo nível. Os critérios têm item `strip` no contrato: a chave não sai, mas a rota também não dá 500, o que é coerente com `fechado` não mudar. A proibição de import em `server/src` é feita por teste de busca, forma aceita pelo próprio R3. O apontamento é provado só pelo schema (`:141`), mais a leitura da rota acima; ver A3. |
| R4 (leitura nunca aberta)          | Conferido para os nós com `catchall`. Ver A1 sobre `any` e `unknown`, que hoje não aparecem em nenhum contrato (busca vazia em `packages/contratos/src`).                                                                                                                                                                                                                                                                              |
| R5 (tela só recebe `r.data`)       | Fora deste cartão: é do K548-6a e do K548-6b.                                                                                                                                                                                                                                                                                                                                                                                          |
| R6 (`estado` reservado)            | Conferido para as raízes de objeto, nas duas formas (`leitura.test.ts:100-106`), e para os resultados calculados (`leitura-contratos.test.ts:73-75`). A raiz `discriminatedUnion` do PV1 é pulada em silêncio pelo teste do pacote. Os ramos do PV1 não têm `estado` (lido em `schemas.ts:1477` em diante). Ver A4.                                                                                                                    |

## Notas do autor

- **Fotografias dependem do K548-1.** O teste de forma por `paraJsonSchema` pedido no cartão não foi entregue, porque o K548-1 (`origin/feature/112-k548-1-portao`) ainda não está na `develop`. A propriedade é provada no nível da definição Zod pelo `par`: a leitura não tem `catchall` em nenhum nó, tem as mesmas chaves e a estrita fica intacta. Não bloqueia. Fica como pendente: ver A5.
- **Objetos sem `.strict()`.** Nesses objetos as duas formas coincidem, e o teste do servidor trata o caso (`:66-68`). Está correto.
- **R3 do apontamento só no schema.** Ver A3.
- **`.meta(id)` não copiado.** A forma de leitura não entra no registro do OpenAPI, e o servidor não a usa. Não há efeito.

## Execução (carga de 1 minuto abaixo de 4, 2 workers)

- `packages/contratos`: `vitest run src/leitura.test.ts` deu 170 passed.
- `server`: `vitest run tests/leitura-contratos.test.ts` deu 83 passed.
- A suíte inteira, o `pronto` e o pg não foram rodados (proibido pelo brief). O CI do MR vale como prova.
- **Mutantes** numa cópia por `git archive` em pasta própria criada com `mktemp -d`; todos derrubam o teste do pacote:

| Mutante                                 | Testes que falham |
| --------------------------------------- | ----------------- |
| M1 `paraLeitura` = identidade           | 33                |
| M2 só a raiz (o `shape` não desce)      | 28                |
| M3 `z.object(forma)` no lugar do clone  | 7                 |
| M4 sem a guarda de catchall             | 1                 |
| M5 nó desconhecido devolvido sem lançar | 1                 |
| M6 `union` não desce                    | 7                 |
| M7 embrulho não desce                   | 12                |
| M8 array não desce                      | 25                |

- O mutante "servidor com a forma de leitura" não foi rodado. Pela leitura, as rotas montadas no teste são as reais, e trocar a forma faria a rota devolver 200 onde o teste exige 500.

## Revalidação (E1.473, head `08b539b5`)

- Delta lido por `forge-check parecer delta`: intervalo `db9033c2..08b539b5`, quatro arquivos no domínio (`packages/contratos/src/leitura.ts`, `leitura.test.ts`, `server/tests/apontamento-rota.test.ts` e `server/tests/leitura-contratos.test.ts`). Um commit, `test(contratos): rota do apontamento, raizes uniao no R6 e corpos reais (K548-4)`. O código muda em duas linhas removidas de `FOLHAS` mais o comentário, e o teto continua atendido.
- **A1 resolvido.** `any` e `unknown` caem agora em "tipo desconhecido" (`leitura.ts:13-25`). O teste de recusa os inclui (`leitura.test.ts:315-325`). Nenhum contrato usa esses tipos: a busca em `packages/contratos/src` fora dos testes volta vazia, e o `par` percorre todos os schemas sem lançar.
- **A2 resolvido.** O teste `AB3 e R1` (`leitura.test.ts:187`) monta corpos reais.
  - A5 (apontamento com `nomesReais` falso): o rótulo "Maria Silva" é recusado com e sem chave a mais, e vale com `nomesReais` verdadeiro.
  - A10 (PV1): o resto dá 24 − 23 = 1, e o corpo é recusado.
  - Coerência de n (`schemas.ts:1460`): faixa com 30 contra bloco com 24 é recusada. A ordem das áreas também é recusada.
  - Os corpos de controle passam na estrita e, com chave a mais, na leitura.
  - Conferi, lendo `schemas.ts:1460` e `:1555-1566`, que cada corpo viola a regra que o comentário dele diz.
- **A3 resolvido.** A rota real do apontamento recebe a chave a mais por `vi.mock` de `montarApontamento`, na raiz e em todo objeto, e devolve 500 `INTERNAL_ERROR` sem o dado (`apontamento-rota.test.ts:96-111`). Há um controle de 200 antes, e o modo é zerado no `finally`. Com `modo` em `nenhum`, o mock repassa o corpo original, e os outros 118 testes do arquivo seguem verdes. A asserção de `leitura-contratos.test.ts:141` só ganhou a referência no nome.
- **A4 resolvido.** `raizesEfetivas` (`leitura.test.ts:51-58`) desce por união e por embrulhos. O teste afirma um mínimo: 4 ramos no PV1, somadas as duas formas. Um caso sintético acha `estado` num ramo de união (`:124-131`).
- **A5** continua pendente e sem mudança: depende do K548-1.

### Execução da volta (2 workers; cada rodada começou com a carga de 1 minuto abaixo de 4, salvo a nota abaixo)

- `packages/contratos`: `vitest run src/leitura.test.ts` deu 171 passed.
- `server`: `vitest run tests/apontamento-rota.test.ts tests/leitura-contratos.test.ts` deu 203 passed.
- Não rodei a suíte inteira, o pronto nem o pg: o CI do MR vale como prova.
- **Mutantes da volta.** Rodaram numa cópia por `git archive`, em pasta própria criada com `mktemp -d`, apagada no fim. Todos derrubam o teste certo.

| Mutante                                                                 | Resultado                                                                                                                      |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| MA1 `'unknown'` de volta em `FOLHAS`                                    | 1 falha: recusa de nó desconhecido ("expected to throw")                                                                       |
| MA2 a rota do apontamento serializa `respostaApontamentoSchema.strip()` | 1 falha: raiz ("expected 200 to be 500"). O modo `todos` segue em 500 porque os nós internos continuam estritos, como esperado |
| MA3 `raizesEfetivas` não desce na união                                 | 2 falhas: contagem 0 contra 4, e o caso sintético                                                                              |
| MA4 o `superRefine` A5 desligado no apontamento                         | 1 falha: AB3 e R1 ("expected true to be false")                                                                                |

- **A primeira tentativa do MA2 não vale como prova.** Ela trocava a forma por `respostaApontamentoLeitura`, mas o servidor resolve o pacote pelo `dist` da worktree, que ainda não exporta essa forma, e a falha foi no boot do Fastify. Por isso a troca passou a ser feita pelo `.strip()`.
- **Carga.** Essa primeira tentativa do MA2 e o MA2 válido começaram com a carga de 1 minuto em 5,6 e 4,25. Isso foi um descuido da revisão, e cada rodada durou menos de 1 s de teste. As outras rodadas começaram entre 3,2 e 3,95.

## Conclusão

Nenhum bloqueante. O desenho atende a D3, e R1 a R4 e R6 estão provados por teste e por mutante. Na volta, A1 a A4 foram resolvidos e conferidos por mutante (ver Revalidação). Só o A5 vira cartão depois do merge, quando o K548-1 entrar na `develop`.

## Achados

- A1 (recomendado) packages/contratos/src/leitura.ts:24 · Resolvido na volta (`08b539b5`). `any` e `unknown` estão em `FOLHAS`. Um campo `z.unknown()` futuro passaria qualquer conteúdo pela forma de leitura sem erro. Tirá-los de `FOLHAS` faz o nó cair em "tipo desconhecido", coerente com o R4 (nunca aberto). Nenhum contrato usa esses tipos hoje.
- A2 (recomendado) packages/contratos/src/leitura.test.ts:162 · Resolvido na volta (`08b539b5`). R1 pede os corpos reais que violam A5 (`apontamento.ts:443`), A10 (`schemas.ts:1554`) e `schemas.ts:1460`, recusados pela forma de leitura. O teste confere a contagem de `checks`, que derruba o M3 mas não exercita os corpos. Cabe um teste com os três corpos.
- A3 (recomendado) server/tests/leitura-contratos.test.ts:141 · Resolvido na volta (`08b539b5`). A rota do apontamento não está em `ROTAS`: o teste prova o schema, não a rota que dá 500. Cabe a rota com o dublê, como as outras seis.
- A4 (recomendado) packages/contratos/src/leitura.test.ts:104 · Resolvido na volta (`08b539b5`). O R6 só olha raízes de objeto. Uma raiz `union` (PV1) passa sem conferência e sem aviso. Cabe conferir cada ramo da raiz `union`.
- A5 (recomendado) docs/architecture/112-k548-contrato-strict.md:185 · pendente: teste de forma por `paraJsonSchema` (fotografias iguais sem `x-fechado`). Vai para um cartão de seguimento quando o K548-1 entrar na `develop`.
