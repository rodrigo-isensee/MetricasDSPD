---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k513-sem-sistema-comum
commit: 77e43f36bed7ec60906c5b4f93bb5a8db209d2de
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: semSistemaAC em acelerato/comum (K-513; E1.240)

- Branch `fix/112-k513-sem-sistema-comum`, base `develop` em `77165e2f`, head `77e43f36`. Um commit, 3 arquivos em `packages/metricas/src/acelerato/` (+12 −5). Classe T.
- Só movimentação: `semSistemaAC` sai de `s12.ts` e entra em `comum.ts` com o mesmo corpo (`categoria.trim() === ''`), a mesma assinatura e o mesmo comentário. `s12.ts` e `o17.ts` importam de `./comum`; o import de `./s12` em `o17.ts` sai. Nenhuma guarda nova ou mudada, sem mutante a declarar.

## Conferências

1. **Nada mais importa do lugar antigo.** `grep -rn semSistemaAC` no repositório (`.ts`/`.tsx`): só a definição em `comum.ts:40` e os usos em `o17.ts:33`, `s12.ts:40` e `s12.ts:63`.
2. **Contrato público igual.** `acelerato/index.ts:18` exporta de `s12` só `calcularS12`; `semSistemaAC` nunca foi exportado pelo pacote, e `comum` não é reexportado. A API do pacote não muda.
3. **Dependência.** `o17.ts` deixa de depender de `s12.ts`: as duas métricas passam a depender só de `comum`, o que é o objetivo do cartão.
4. **Suíte.** Não rodada (brief: integração em curso). Vale o relato do autor (typecheck e eslint rc 0, 1681 testes de `packages/metricas`, cobertura 100% nos três arquivos) e o CI do PR.
5. `forge-check docs` na worktree: rc 0.
