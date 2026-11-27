# K-700 e K-745: ferramentas de teste (pedido 118, E6.175)

## K-700: `scripts/test-pg.sh` repassa os argumentos

Antes, o script chamava `pnpm --filter @metricas-dspd/server run test:pg` sem argumentos, e pedir um arquivo `.pg` rodava a suíte pg inteira. Agora ele termina com `"$@"`:

- `scripts/test-pg.sh src/db/x.pg.test.ts` roda só esse arquivo (caminho relativo a `server/`, onde o vitest roda).
- `scripts/test-pg.sh` sem argumento roda a suíte pg inteira, como antes.

## K-745: cache do eslint do pre-push invalida com as dependências

`scripts/lint-alterados.sh` usa o cache `node_modules/.cache/eslint` (raiz) e `server/node_modules/.cache/eslint`. Ele guardava erros de tipo de quando faltavam dependências e não sabia que um pacote do workspace tinha mudado (K-679 em 26/11, K-768 em 27/11: pushes repetiram um `no-deprecated` já removido).

Agora o script calcula um selo (sha256 do `pnpm-lock.yaml` e de todo `package.json` rastreado pelo git) e o guarda em `node_modules/.cache/eslint-selo`. Se o selo mudou desde o último lint, apaga os dois caches e imprime `dependências mudaram desde o último lint; cache do eslint invalidado.`; sem mudança, o cache segue valendo. O selo só é conferido quando há `.ts`/`.tsx` alterado (sem eles o lint é pulado e o cache não é usado).

Limite: mudança em dependência fora do lockfile e dos `package.json` (por exemplo, `pnpm install` que troca versão sem mexer neles) não é vista; nesse caso apague `node_modules/.cache/eslint`.
