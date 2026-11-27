---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k668-ap-projeto-b2
commit: 7b3d2337bb79e09ad858c3875bf76c9332a521f0
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# QA K-668 B2 (biblioteca e contrato: porProjeto só com projeto, filtro Fora de projeto)

Head lido: 9d6330270 (commit E18.420 já presente). Base: c41d51b99.

| Caso | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| `porProjeto` sem a linha sem-projeto; base e porTipo seguem sobre tudo | `apontamento.test.ts` (metricas) "nenhuma linha sem-projeto" | recorte misto | passou |
| Percentual só sobre horas de projeto | idem (pct 100 com 20 de projeto + 10 sem) | participação | passou |
| Piso de 20 só sobre projeto (19 de projeto + 30 sem = insuficiente) | idem, 2º | mínimo 20, logo abaixo | passou |
| Só horas sem projeto: lista vazia | idem, 3º | vazio | passou |
| Achado de concentração sem `horasSemProjeto`; linha antiga nunca vira topo | idem, achados | entrada legada | passou |
| Horas fora de projeto não somem (kpis) e viram opção Fora de projeto | `apontamento-rota.test.ts` K-324/K-668 | NULL no banco | passou |
| Filtro `projeto=sem-projeto` casa `iniciativa_card_id IS NULL` nos incompletos; id textual não vai na lista | `apontamento-rota.test.ts` E18.420 (A2) | filtro misto `900,sem-projeto` | passou (dublê) |
| Contrato aceita `sem-projeto` no filtro e a forma de `porProjeto` não mudou | `contratos/apontamento.test.ts` | schema | passou |

## Execução
`--maxWorkers=1`: server `apontamento-rota.test.ts` 122 verdes; `packages/metricas` pasta apontamento 80 verdes; `packages/contratos` apontamento 30 verdes. `.pg` não rodados por mim (assistente): `apontamento-rota.pg.test.ts` (rótulo Fora de projeto) e, sobretudo, um caso real do filtro `projeto=sem-projeto` no SQL.
Vermelho antes do verde: tentei numa cópia temporária (filtro de `distribuicao.ts` removido); a cópia não resolveu o vitest e o resultado não vale como prova. Não há vermelho colado.

## Revalidação (E18.464, delta 9d6330270..199b30cd4)
Acordo da noite: `/tmp/lote-integrado-rodando` com pid 1191584 morto conta como livre; só teste leve, `--maxWorkers=1`.
Delta no domínio do QA: merge da 0.9.0 (só versões, sem arquivo de apontamento) e `docs/api/openapi.json` regenerado: o item de `projeto` passou de só o padrão numérico (1 a 12 dígitos) para `anyOf` com o mesmo padrão ou o enum `sem-projeto`, igual ao schema que `packages/contratos/src/apontamento.test.ts` já guarda.

| Caso | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Contrato aceita `sem-projeto` e mantém o id numérico | `packages/contratos/src/apontamento.test.ts` (30) | enum fechado, filtro misto | passou |
| Plataforma sobe e as rotas seguem registradas com o contrato novo | `server/tests/plataforma2.test.ts` (35) | registro das rotas | passou |

Os casos do parecer anterior seguem válidos: nenhum arquivo de lógica mudou no delta. A1 e A2 seguem abertos como recomendados (viram cartão depois do merge); vermelho e mutação continuam para o CI.

## Revalidação (E18.467, delta 199b30cd4..933a5c625)
Delta só de versão (merge da 0.9.1) e texto; nenhum arquivo de lógica nem de apontamento mudou. Parecer anterior segue válido, com as ressalvas A1 e A2 no texto.

## Revalidação (E6.335, delta 933a5c625..7b3d2337b)
Delta no domínio do QA (`forge-check parecer delta`): `server/src/modulos/apontamento/servico.ts`, `server/tests/apontamento-rota.pg.test.ts` e o texto do changelog. O merge da develop trouxe a correção do erro 500 (`cortar()` nos rótulos de tipo, equipe, setor, subgrupo e projeto, teto `MAX_ROTULO`); sobre a develop, a única diferença em `servico.ts` é o rótulo `Fora de projeto` no lugar de `Sem iniciativa` (linha 134).

| Caso | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| O corte do rótulo segue valendo com o texto do B2 | `server/tests/apontamento-rota-dado-real.test.ts` | rótulo acima do teto | passou |
| Opção `Fora de projeto` no filtro e em `opcoes.projetos`; `porProjeto` sem a linha | `server/tests/apontamento-rota.test.ts` (K-324/K-668, linhas 542, 552, 661) | NULL no banco | passou |

Execução (`--maxWorkers=1`, leve): os dois arquivos, 135 testes verdes. Parecer anterior segue válido; A1 e A2 seguem abertos como recomendados. `.pg` não rodado por mim (ordem do dono de 27/11: sem suíte pg).

## Achados
- A1 (recomendado) server/src/modulos/apontamento/repositorio.ts:200 · o ramo `$10::boolean AND iniciativa_card_id IS NULL` só é provado por texto e parâmetros no dublê; falta caso no `.pg` com linha NULL e filtro `sem-projeto` (e `900,sem-projeto`).
- A2 (recomendado) packages/metricas/src/businessmap/apontamento/distribuicao.ts:44 · vermelho e mutação do filtro `ID_SEM_PROJETO` não comprovados pelo QA; rodar `forge-testes --vermelho` ou a mutação no CI.
