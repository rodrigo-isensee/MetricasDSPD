---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: test/118-w4-8-w2f5-w2f7
commit: e9747b17ffe0aa2cc6a1a7e7aa35fe9e3c9cce8a
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---

# QA do pino do contrato (E6.601)

Repositório do front (worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-w4-8`, remoto gitlab-front). Diff: só `web/src/data/http/contrato-atual.test.ts` (E6.588). Sem código de produção.

## Critério -> teste -> resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Pino do `@metricas-dspd/contratos` no `web/package.json` é exato (sem `^` nem `~`) | `o pin do web é exato ... sem número fixo no teste` (regex `^\d+\.\d+\.\d+$`) | faixa `^`/`~`, não semver (`workspace:*`), ausente (undefined não casa) | passa |
| Versão instalada em `node_modules` igual ao pino | mesmo teste (`toBe(pin)`) | pino diferente do instalado | passa |
| Sem número fixo no teste (troca de pino não exige editar o teste) | leitura do pino do próprio `package.json` | n/a | confirmado na leitura: nenhum literal de versão |

Controle na cópia: `Tests 1 passed | 7 skipped (8)` (pino 0.12.0, instalado 0.12.0).

## Mutação (um mutante por teste novo, em cópia no scratchpad `e6601/`, sem tocar a worktree)

Teste novo: 1. Mutantes: 3, todos mortos.

- M1 pino `^0.12.0`: `AssertionError: expected '^0.12.0' to match /^\d+\.\d+\.\d+$/` (morreu)
- M2 pino `0.11.0` com instalado 0.12.0: `AssertionError: expected '0.12.0' to be '0.11.0'` (morreu)
- M3 pino `workspace:*`: `AssertionError: expected 'workspace:*' to match /^\d+\.\d+\.\d+$/` (morreu)

Comando: `npx vitest run src/data/http/contrato-atual.test.ts -t "o pin do web"` na cópia (script `e6601/mut.sh`).

## Vermelho antes do verde

O teste é de regra sobre dado de configuração, não de correção de código: o vermelho é o próprio M1 a M3 (a mesma suíte cai com o dado errado e passa com o certo). Sem rodada de `forge-testes` (projeto sem essa ferramenta no front).

## Observações

- O teste lê `package.json` e `node_modules/...` relativos ao cwd: vale rodando de `web/` (pasta do pacote). Rodado de outra pasta, falharia por arquivo ausente (não testado aqui).
- Execução leve (1 arquivo, 1 teste); sem suíte inteira, sem pronto. O check-run `bateria` do mesmo sha é do CI do PR e não foi rerrodado aqui.
