---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k644-coleta-429
commit: 37457aeb40338fae9ccc5ba2c337029d5724bd30
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: teste de cobertura do K-644 (E18.293)

- Branch `fix/113-k644-coleta-429`, head `37457aeb` (1 commit sobre `46bf0f28`). O commit só cria `server/tests/coleta-comando-429-registro.test.ts` (+42). Nenhum arquivo de `server/src` mudou nele: a produção está intacta.
- ci: lote do assistente (o projeto não tem pipeline no MR, P-110-42). A suíte inteira não foi rodada aqui.

## Conferência contra o brief

- **Prova comportamento.** O teste chama `executarColeta` com um cliente que rejeita a primeira leitura de `/tags` com `ErroBusinessMap('indisponivel', …, 429, …, 0)`. Depois confere 4 coisas: que a leitura foi repetida (`tags >= 2`), que a coleta fecha `sucesso` e que os dois eventos (`retentativa-429` com `esperaMs: 0` e `retentativa-429-ok` com `leituras: 2`) chegam ao `registrarRetentativa` das deps. O `DepsComando` não injeta `dormir`, então a espera é o `setTimeout` padrão de `coleta.ts:192`. O repasse de `coleta-comando.ts:128` é o único caminho pelo qual os eventos chegam ao registrador.
- **Mutantes**, rodados numa cópia por `git archive` em pasta de `mktemp -d`, 1 worker:
  - M1, `coleta-comando.ts:128`: repassa `() => {}` no lugar de `d.registrarRetentativa`. Morto (`AssertionError: expected [] to deep equally contain { evento: 'retentativa-429', …(2) }`).
  - M2, `coleta.ts:192`: a espera padrão vira `setTimeout(r, ms + 600000)`. Morto (`Test timed out in 5000ms`). Isso prova que o teste espera o temporizador real resolver.
- **Sem `v8 ignore`.** Nenhum `v8 ignore` nem `istanbul ignore` no teste nem em `server/src/modulos/businessmap/`.
- **Cobertura.** Com o teste sozinho (vitest com `--maxWorkers=1`, cobertura v8 limitada aos 2 arquivos), as linhas 192 de `coleta.ts` e 128 de `coleta-comando.ts` não aparecem entre as descobertas.
- **Não é instável.** Rodou 3 vezes seguidas, 1 worker, com cobertura: 3 de 3 verdes, de 1,86 s a 2,12 s. O servidor dublê é local, fechado no `afterEach`. O `Retry-After` 0 deixa a espera real em 0 ms, e `agora` e `marca` são datas fixas. Não há dependência de relógio nem de ordem.
- **Lint.** `npx eslint tests/coleta-comando-429-registro.test.ts`: limpo.
- **Tamanho:** só teste, fora do teto H1.
- **Regras invioláveis:** não tocadas. Nenhum dado de pessoa (`users: {}`), nenhum cálculo de métrica.
