---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-marco-zero-criterio
commit: 78fee612ba16b392389ab2245db3a6694f39f69c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# QA: 110-ship-to-production, marco zero da T2.6 (P-110-29 = A)

Diff lido: `git diff 1e8a014c..78fee612` (10 arquivos: `criterios.ts`, teste novo do marco, setup do vitest, 4 testes do server, 2 contratos gerados). Nenhum `.env` aberto.

## Critério, teste, resultado

| Critério (P-110-29 = A) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| O marco é 2026-11-19 | `criterios.marco-zero.test.ts` "o marco é 2026-11-19" | valor da constante | passou |
| Versão de 2026-11-18 não marca | "versão anterior ao marco não marca" | logo antes do limite | passou |
| Versão de 2026-11-19 marca, e as posteriores também | "versão no marco e depois do marco marca" | no limite e depois | passou |
| Série de outubro a dezembro que cruza só versões antigas fica sem aviso, sem apagar o registro | "série e janela ... sem aviso" | lista vazia; registro intacto (`length` 2) | passou |
| Mistura de antigas e novas: só as do marco em diante, em ordem de data | "mistura: ..." | ordenação | passou |
| Catálogo e registro ainda listam as versões antigas | `corte-serie-o1-075`: `VERSOES_DA_BIBLIOTECA` contém a versão de bloqueio | histórico não sobrescrito | passou |
| Versões antigas do O1/O5/O2/O19/BLOQUEADOS e as marcas de virada da TENDENCIA_FLUXO e TENDENCIA_SUST não marcam | `corte-serie-o1-075`, `painel-real-f6` (S10), `tendencia-fluxo-real-l5`, `tendencia-sust-real-l7` | período que cruza só versões antigas | passou |

Os testes legados de cálculo do pacote rodam com marco "sem marco" pelo setup (`testes-marco-zero.setup.ts`); a regra real é provada só com `vi.importActual` no teste do marco. Isso é coerente, e a suíte inteira do pacote passou (1504).

## Execução (TZ=UTC, worktree no head 78fee612)

`packages/metricas`, `pnpm exec vitest run`:
```
 Test Files  60 passed (60)
      Tests  1504 passed (1504)
rc=0
```

`server`, os 4 testes que mudaram:
```
 Test Files  4 passed (4)
      Tests  77 passed (77)
rc=0
```

## Prova de que o teste falha sem o marco (cópia mutada em $TMPDIR; repositório intocado)

Mutante: `MARCO_ZERO_CRITERIO = '2026-11-19'` trocado por `'0000-01-01'` (marco ignorado):
```
 × o marco é 2026-11-19
 × versão anterior ao marco não marca
 × versão no marco e depois do marco marca
 × série e janela de uma série que cruza só versões antigas ficam sem aviso, sem apagar o registro
 × mistura: só as versões do marco em diante entram, em ordem de data
 Test Files  1 failed (1)
      Tests  5 failed (5)
rc=1
```
Controle (mesma cópia com o valor original): `Tests 5 passed (5)`, rc=0. Os 5 testes caem com o marco ignorado e passam com ele, então o teste prova a regra.

## Observações
- O vermelho do teste novo foi provado por mutação do marco, não por `forge-testes --vermelho` (projeto, não Forge; a forma da stack é rodar contra o código anterior). A mutação cobre o mesmo ponto.
- Os contratos `PV1.md` e `TENDENCIA_SUST.md` trazem exemplos gerados com `criterios` vazio, consistentes com o marco. A conferência do `docs:gerar` fica para o CI do PR.
- A suíte inteira do repositório roda só no CI do PR; não foi rodada aqui.
