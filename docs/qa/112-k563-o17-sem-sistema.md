---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k563-o17-sem-sistema
commit: 4b57fd805afc2a667083d4ed7599e1eb65ce74e2
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-563 (O17 conta os chamados sem sistema)

Diff conferido contra a base d0023143: `o17.ts` (`semSistema = defeitos.length - comSistema.length`, emitido só quando maior que zero), `schemas.ts` (`semSistema: z.number().int().min(0).optional()`), `openapi.json`, `docs/api/metricas.md`, changelog, `o17-sem-sistema.test.ts` (novo) e uma troca de asserção no `s12-sem-sistema.test.ts`. Sem gatilho de segurança: só contagem, sem pessoa, sem texto livre. A decisão 32a do dono não tem `CA-n` de UX; as obrigações vieram do brief e da regra "soma fecha com a base".

## Critério → teste → resultado

| Obrigação                                                         | Teste                                                                                                                                                   | Fronteira protegida                    | Resultado                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------- |
| Com chamados sem sistema: conta à parte e a soma fecha com a base | `o17-sem-sistema.test.ts` "com incidentes sem sistema" (3 válidos, 3 sem sistema: `''`, `'   '`, `' '`; semSistema 3, base 6, soma + semSistema = base) | mistura de vazio e só espaços          | passou                                                     |
| Sem chamados sem sistema: campo ausente, soma já fecha            | "sem incidentes sem sistema" (`'semSistema' in r` falso, schema ok)                                                                                     | zero: campo ausente, nunca `0`         | passou                                                     |
| Só sem sistema: `porSistema` vazio, `semSistema` = base           | "só incidentes sem sistema" (2 chamados, `''` e `'  '`)                                                                                                 | máximo (tudo sem sistema), lista vazia | passou                                                     |
| Categoria só com espaços conta como sem sistema                   | os dois acima mais `s12-sem-sistema.test.ts` (`semSistema` 2 com `''` e `'   '`)                                                                        | espaços                                | passou                                                     |
| Base e causa raiz intactas; só incidente encerrado entra          | "segue na causa raiz" (requisição e excluído de fora; `porCausa` soma 2, base 2)                                                                        | natureza e exclusão                    | passou                                                     |
| Contrato aceita o campo, OpenAPI = versionado                     | `SCHEMAS_RESULTADO.O17.safeParse` nos casos acima; `plataforma2.test.ts` "gerado = versionado"                                                          | campo opcional inteiro >= 0            | passou                                                     |
| Rota `GET /api/v1/metricas/O17` devolve o campo                   | ver "Rota" abaixo                                                                                                                                       | n/a                                    | devolve (prova ad hoc); teste de rota existente não afirma |

## Execução (carga de 1 minuto entre 3,2 e 3,9, abaixo de 4; 2 workers; só arquivos da entrega)

- `packages/metricas`: `TZ=UTC vitest run --maxWorkers=2 o17-sem-sistema s12-sem-sistema o17-qa`: 3 arquivos, 16 testes, passaram.
- `server`: `tests/metricas.test.ts -t "O17"`: 2 passaram (fonte real sem campo; K-460). `tests/plataforma2.test.ts -t "openapi"`: 1 passou.
- `packages/contratos`: `src/origem.test.ts`: 28 passaram.
- Não rodei o pronto, o pg nem a suíte inteira (ordem do brief); a suíte do PR fica para o check-run `bateria` do mesmo sha.

## Rota

O teste de rota existente, `server/tests/metricas.test.ts` "K-460: O17 com chamados sem sistema", usa chamados sem sistema e valida o schema, mas só afirma `soma(porSistema) < base.n`. Não afirma `semSistema` nem a soma fechando. Como o zod remove campo desconhecido no `safeParse`, ele não provaria o campo mesmo se a rota o perdesse. Prova ad hoc, numa cópia (nenhuma mudança na worktree): acrescentei ao mesmo teste `expect(semSistema).toBeGreaterThan(0)` e `soma + semSistema = base.n` sobre o JSON bruto da resposta; passou. Logo, o GET devolve o campo. Falta só o teste de rota fixá-lo (A1).

## Vermelho antes do verde

Não rodei `forge-testes --vermelho` (suíte fora do escopo do brief). A prova equivalente está no mutante M6 abaixo: sem emitir o campo (comportamento da base, que o `s12-sem-sistema.test.ts` afirmava como `'semSistema' in r` falso), os testes novos caem.

## Mutação (cópia por `git archive` em `/home/rodrigoisensee/MetricasDSPD-wt/qa563.l0iK`, apagada no fim; script `qa-563-mut.py` no scratchpad)

Alvo: `packages/metricas/src/acelerato/o17.ts`; testes: `o17-sem-sistema.test.ts` e `s12-sem-sistema.test.ts`.

```
controle rc 0
M1 contagem +1 -> morreu
M2 contagem usa so vazio -> morreu
M3 contagem zero -> morreu
M4 ausente quando zero vira > -1 -> morreu
M5 ausente quando zero vira >1 -> morreu
M6 nunca emite -> morreu
M7 so espacos nao conta (trim) -> morreu
M8 conta base inteira -> morreu
```

8 mutantes, 8 mortos, nenhum sobrevivente (contagem e ausência quando zero cobertas).

## Achados

- A1 (recomendado) server/tests/metricas.test.ts:281 · o teste de rota do O17 com chamados sem sistema não afirma `semSistema` nem `soma + semSistema = base.n` na resposta HTTP; hoje só `soma < base.n`. Acrescentar as duas linhas (provadas ad hoc, passam); vira cartão depois do merge.

## Revalidação (delta a7a53045..4b57fd80, E1.515)

`forge-check parecer delta` lista só `docs/contratos/metricas/O17.md` e `docs/contratos/snapshots/resultados/O17.json` no domínio do QA (o commit e056fb46 só traz pareceres). Conferido no diff:

- `O17.md`: só o JSON Schema ganha `"semSistema": {"type":"integer","minimum":0,"maximum":9007199254740991}`; nenhuma linha removida além da vírgula do bloco anterior.
- `O17.json` (fotografia): 5 linhas somadas, só a propriedade `semSistema` (integer, mínimo 0, máximo 9007199254740991). `semSistema` não entra em `required` (a lista segue com base, criterios, campoDisponivel, porCausa, motivoCausaRaiz, porSistema): opcional, como no `schemas.ts`. Nada mais mudou nos dois arquivos.
- `pnpm run docs:check` (carga de 1 minuto 3,9, abaixo de 4): `docs:check: ok (2109 páginas Markdown, 71 métricas, 2 eventos).` A fotografia bate com o schema gerado do Zod.
- Código e testes não mudaram desde a aprovação: execução e mutação (8 de 8 mortos) valem. A1 segue como recomendado e vira cartão depois do merge.

Parecer mantido: aprovado.
