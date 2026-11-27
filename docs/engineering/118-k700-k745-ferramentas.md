# K-700 e K-745: ferramentas de teste (pedido 118, E6.175)

## K-700: `scripts/test-pg.sh` repassa os argumentos

Antes, o script chamava `pnpm --filter @metricas-dspd/server run test:pg` sem argumentos, e pedir um arquivo `.pg` rodava a suíte pg inteira. Agora ele termina com `"$@"`:

- `scripts/test-pg.sh src/db/x.pg.test.ts` roda só esse arquivo (caminho relativo a `server/`, onde o vitest roda).
- `scripts/test-pg.sh` sem argumento roda a suíte pg inteira, como antes.
- `scripts/test-pg.sh -- src/db/x.pg.test.ts` e `pnpm run test:pg -- src/db/x.pg.test.ts` rodam só esse arquivo: o pnpm 10 repassa o `--` ao script, e o vitest com um `--` na frente ignora o filtro e roda a suíte inteira (76 arquivos). O script descarta um `--` inicial antes de repassar (review do K-700, A1).

## K-745: cache do eslint do pre-push invalida com as dependências

`scripts/lint-alterados.sh` usa o cache `node_modules/.cache/eslint` (raiz) e `server/node_modules/.cache/eslint`. Ele guardava erros de tipo de quando faltavam dependências e não sabia que um pacote do workspace tinha mudado (K-679 em 26/11, K-768 em 27/11: pushes repetiram um `no-deprecated` já removido).

Agora o script calcula um selo (sha256 do `pnpm-lock.yaml`, de todo `package.json` rastreado pelo git e do estado da instalação, o `node_modules/.modules.yaml` da raiz e do `server`) e o guarda em `node_modules/.cache/eslint-selo`. Se o selo mudou desde o último lint, apaga os dois caches e imprime `dependências mudaram desde o último lint; cache do eslint invalidado.`; sem mudança, o cache segue valendo. O selo só é conferido quando há `.ts`/`.tsx` alterado (sem eles o lint é pulado e o cache não é usado).

Por que o `.modules.yaml`: um `pnpm install` que só completa o `node_modules` não muda o lockfile nem os `package.json`, e o cache gravado com as dependências incompletas (K-679) sobreviveria; o `.modules.yaml` muda quando a instalação muda (review do K-745, A2).

Limite: dependência trocada fora do `pnpm install` (edição manual dentro do `node_modules`) não é vista; nesse caso apague `node_modules/.cache/eslint`.

Testes: `scripts/test-pg.test.sh` cobre o argumento repassado com e sem `--` (pnpm falso, sem banco); `scripts/lint-alterados.test.sh` cobre a troca do selo (lockfile e `.modules.yaml` da raiz e do server) e o selo igual que mantém o cache.
