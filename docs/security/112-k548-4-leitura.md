---
tipo: revisao-seguranca
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k548-4-leitura
commit: 08b539b526dc9156e5c2d60cedfa3a2341c8f822
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-22
---

# Review de segurança: 112-prontos-e-recomendados, K548-4 (forma de leitura, E1.463), revalidação

**Veredito: aprovado.** A rodada anterior (commit `db9033c2`, reprovado por A1 e A2, com A3 recomendado) fica no git. Esta volta lê só o delta `db9033c2..08b539b5`, e os três achados fecharam com teste que mata o mutante correspondente. Requisitos e casos de abuso por ID: parecer `docs/security/112-k548-s1.md` (branch `docs/112-k548-3-seguranca`).

Gatilhos: dados pessoais (LGPD), por ser um controle de campo de pessoa na fronteira do front (`R-SEGURANCA`).

## Achados

## Sondas

## Detalhe dos achados

**Delta lido** (`forge-check parecer delta`): no domínio, só `packages/contratos/src/leitura.ts`. Fora do domínio, mas lidos por serem a prova dos achados: `packages/contratos/src/leitura.test.ts`, `server/tests/apontamento-rota.test.ts` e `server/tests/leitura-contratos.test.ts`. Nenhum arquivo de controle do Forge, workflow, migração ou dependência no delta.

**Mudança de produção.** `leitura.ts:13-25` tira `any` e `unknown` das folhas. Agora um campo aberto num schema de resposta faz `paraLeitura` lançar erro, em vez de passar adiante sem validação. Isso aperta o R4 e falha fechado. Hoje nenhum schema de `packages/contratos/src` usa esses tipos, e o servidor, que carrega `validacao.ts`, sobe nos testes. O informativo da rodada anterior continua valendo: a falha é só de disponibilidade.

**Estado dos achados anteriores:**

- **A1 (bloqueante): fechado.** `server/tests/apontamento-rota.test.ts:12-27` envolve `montarApontamento`, o mesmo símbolo que a rota chama (`rotas.ts:10`, `:82`), e injeta `email: 'x@y.z'` na raiz ou em todo objeto. O teste em `:96-111` exige 200 no controle e depois 500 `INTERNAL_ERROR`, sem o dado no corpo, nos dois modos. Mutantes numa cópia: com a rota usando `respostaApontamentoLeitura` no 200, os 2 casos falham. Sem schema 200 na rota, os 2 casos também falham. O teste distingue estrita de leitura e de forma aberta, como o R3 e o AB5 pedem.
- **A2 (bloqueante): fechado.** `leitura.test.ts:52-58` (`raizesEfetivas`) desce por união e embrulho. O R6 (`:109-122`) confere toda raiz efetiva nas duas formas e fixa em 4 os ramos do PV1 (2 por forma). O teste em `:124-131` prova que a conferência enxerga `estado` num ramo. Mutante: o ramo `sem-pesquisa` do PV1 com `estado: z.string().optional()`, o mesmo da S3 anterior, agora falha no R6. Sonda: dos 71 ids de `SCHEMAS_RESULTADO`, só o PV1 não tem raiz objeto, então a função cobre todos hoje.
- **A3 (recomendado): fechado.** `leitura.test.ts:187-299` usa corpos reais. Os de controle passam nas duas formas, também com chave a mais. Os casos que violam a regra são recusados pela forma de leitura: rótulo fora dos fixos com `nomesReais: false` (A5, com e sem chave a mais), consolidado menos áreas igual a 1 (A10), `taxa.n` diferente do `n` do bloco, e áreas fora de ordem. Cada regra, removida numa cópia (A5 em `apontamento.ts:445`, A10, coerência de n e ordem em `schemas.ts`), derruba esse teste. O AB3 está coberto. O AB4, que é o lado da tela, fica com o K548-6b, como já previa o parecer da S1.

**Recomendação não bloqueante (informativa).** `raizesEfetivas` devolve lista vazia para uma raiz que não seja objeto, união ou embrulho, e o R6 só exige `raizes > 0` no total. Se um id futuro tiver raiz de outro tipo, ele passa sem conferência. Hoje não há nenhum caso assim (sonda acima). Se o dono quiser, a correção é exigir ao menos uma raiz por id. Dono: `node-backend`. Esforço: P.

## Riscos aceitos e ferramentas

Sem riscos aceitos. A revisão foi estática sobre o delta. Na cópia por git archive, em pasta própria e já apagada, rodei `leitura.test.ts` (171 passaram), `apontamento-rota.test.ts` e `leitura-contratos.test.ts` (203 passaram) e 7 mutantes, todos mortos. Usei 1 a 2 workers e esperei a carga de 1 minuto ficar abaixo de 4 antes de cada execução (3,55 a 3,88). Não rodei a suíte inteira nem o pronto, e não há CI citado para este head. A prova dos achados está nos arquivos da entrega. Não abri `.env`. Faltam no PATH as ferramentas de segredo, SAST, dependências e workflow, lacuna já registrada. A entrega não traz dependência nova.
