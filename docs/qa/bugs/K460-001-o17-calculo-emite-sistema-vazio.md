# K460-001 - O17 calcula linha de sistema vazio e o novo schema a recusa

- Severidade: alta
- Responsável sugerido: node-backend
- Ambiente: branch fix/112-k460-s12-sem-sistema, commit cc969ec5

## Passos para reproduzir

1. Montar uma base do Acelerato com um incidente encerrado na janela e `categoria_sistema` = `'  '` (ou `''`).
2. `calcularO17(criarContextoAC(base, '2026-10-09T18:00:00-03:00', CALENDARIO_PADRAO), { equipe: [], prioridade: [], periodo: { tipo: '12s' } })`.
3. `SCHEMAS_RESULTADO.O17.safeParse(resultado)`.

## Resultado esperado

O O17 não publica linha de sistema vazio (a base real pode ter chamado sem categoria) e o resultado passa no schema; a rota responde 200.

## Resultado obtido

`porSistema` = `[{"sistema":"  ","n":1}]` e `safeParse().success` = false. `packages/metricas/src/acelerato/o17.ts:25-28` não filtra a categoria vazia; só o schema (`schemas.ts:1170`) ganhou `regex(/\S/)`. A rota (`rotas.ts:40`) serializa o 200 com `z.union([resultado, semDadoRealSchema])`, então o resultado inválido não tem corpo válido (falha de serialização; o 500 não foi provado pela rota). A base anterior devolvia 200 com a linha vazia.

## Fechamento

- Status: fechado no commit 9158b3d6 (revalidação do QA, 2026-11-21).
- `calcularO17` filtra com `semSistemaAC`; testes pelo cálculo e pela rota passam e caem sem o filtro (mutante M3).

## Evidência

Teste descartável em cópia do HEAD (`git archive`, fora da árvore do autor): saída `PORSISTEMA [{"sistema":"  ","n":1}]` e `AssertionError: expected false to be true`. O teste do autor (`s12-sem-sistema.test.ts:143-155`) só injeta o vazio na mão sobre um resultado válido e não passa pelo cálculo.
