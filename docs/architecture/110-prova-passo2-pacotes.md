# 110 - Prova do passo 2: pacotes empacotados consumidos pela web

Propósito: roteiro que o assistente roda para provar que `contratos`, `metricas` e `mock` empacotados (JS ESM + `.d.ts`) funcionam no lugar de `workspace:*`, sem registry (`pnpm pack`). Base: `docs/architecture/110-divisao-repositorios.md` (passo 2) e ADR 0034 (itens 3 e 9).

## O que mudou no monorepo

- `packages/<p>/package.json`: `files: ["dist"]`, `publishConfig.exports` (condições `types` antes de `import`, apontando para `dist/`) e script `build`. O `exports` de topo continua em `src/*.ts`: `server`, `web` e os testes seguem no fonte (nenhum build antes de testar). O `pnpm pack` e o `pnpm publish` substituem o `exports` pelo de `publishConfig`.
- `packages/tsconfig.build.base.json` e `packages/<p>/tsconfig.build.json`: emit de JS e `.d.ts` em `dist/`, sem os `*.test.ts`. A base guarda só o comum; `include`, `exclude`, `outDir` e `rootDir` ficam em cada `packages/<p>/tsconfig.build.json`, porque em config herdada esses caminhos resolvem a partir de `packages/` (TS18003). `metricas` e `mock` apontam, por `paths`, para o `dist` dos vizinhos (por isso a ordem contratos, metricas, mock).
- `packages/empacotar.mjs`: pós-processo sem dependência. Reescreve os imports relativos de `dist/**/*.js` e `*.d.ts` para o arquivo real (`./x` vira `./x.js`; `./pasta` vira `./pasta/index.js`) e copia `docs/api/openapi.json` para `contratos/dist/openapi.json`. `./openapi.json` é a única subentrada nova, prevista pela ADR 0034.
- `packages/provar-empacotado.mjs`: roda fora do workspace; importa cada entrada em Node ESM puro e imprime o hash da base mock.
- Versão `0.1.0` nos três (igual). O `private: true` saiu por ordem do dono; o que impede um publish no registro público é o `publishConfig.registry` do GitDev (projeto `protheus%2Fmetricas-dspd`, sem token) nos três `package.json`. Cada pacote tem `prepack` que roda o `build`. Publicar só com `pnpm publish`, nunca `npm publish` (só o pnpm aplica `publishConfig.exports` e troca `workspace:*`; conferir o `package.json` dentro do `.tgz`).

## Ferramenta de build: `tsc` com emit + `empacotar.mjs`

- O fonte tem centenas de imports relativos sem extensão (resolução `bundler`). `tsc` com `rewriteRelativeImportExtensions` exigiria editar todos; mudar o fonte de 3 pacotes só para empacotar é risco sem ganho.
- `tsup`/esbuild é dependência nova (R-SEGURANCA, ADR 0034 item 3: passa pelo `security-engineer`) e, com várias subentradas, exige `splitting` para não duplicar módulos (identidade de módulo entre `metricas` e `metricas/core`).
- `tsc` já é do projeto, mantém a estrutura de arquivos 1 para 1 (sem duplicar módulo) e gera os `.d.ts`; o script de 40 linhas só conserta os especificadores. Zero dependência nova.
- Decisão do servidor (`tsx` ou compilado, ADR 0033/E2.1 dim. 2) não é afetada: o servidor segue no fonte por `workspace:*`.

## Roteiro (rodar na worktree `/home/rodrigoisensee/MetricasDSPD-wt/110-l3`)

Sempre `TZ=UTC` onde há teste. Passo 0 é a linha de base (antes de usar os pacotes empacotados).

```bash
cd /home/rodrigoisensee/MetricasDSPD-wt/110-l3

# 0. linha de base: testes da web e hash da base mock a partir do fonte
(cd web && TZ=UTC pnpm exec vitest run) 2>&1 | tee "$TMPDIR/web-antes.txt" | tail -n 8
pnpm --filter @metricas-dspd/e2e run hash-base 2>&1 | grep -E '"hash' | tee "$TMPDIR/hash-antes.txt"

# 1. build dos três, nesta ordem
pnpm --filter @metricas-dspd/contratos run build
pnpm --filter @metricas-dspd/metricas run build
pnpm --filter @metricas-dspd/mock run build

# 2. pack (gera os .tgz; o pnpm aplica publishConfig.exports e troca workspace:* pela versão)
mkdir -p "$TMPDIR/tgz"
for p in contratos metricas mock; do (cd packages/$p && pnpm pack --pack-destination "$TMPDIR/tgz"); done
ls "$TMPDIR/tgz"
tar -xzOf "$TMPDIR/tgz/metricas-dspd-contratos-0.1.0.tgz" package/package.json | grep -A4 '"exports"'
tar -tzf "$TMPDIR/tgz/metricas-dspd-contratos-0.1.0.tgz" | grep -E 'openapi.json|dist/index'
tar -tzf "$TMPDIR/tgz/metricas-dspd-metricas-0.1.0.tgz" | grep -c '\.test\.'   # esperado: 0
# regra (ADR 0020): nada do coletor sai no pacote publicado; o exports do .tgz de metricas não pode ter ./coletor
tar -xzOf "$TMPDIR/tgz/metricas-dspd-metricas-0.1.0.tgz" package/package.json | grep -c 'coletor'   # esperado: 0
tar -tzf "$TMPDIR/tgz/metricas-dspd-metricas-0.1.0.tgz" | grep -c 'dist/coletor'   # esperado: 0
# 3. cópia descartável do repositório, web consumindo os .tgz
COPIA="$TMPDIR/copia-web"; rm -rf "$COPIA"; mkdir -p "$COPIA"
git ls-files -z --cached --others --exclude-standard | tar --null -T - -cf - | tar -xf - -C "$COPIA"
cd "$COPIA"
sed -i -e '/- "packages\/\*"/d' -e '/- server/d' -e '/- "tools\/\*"/d' -e '/- e2e/d' pnpm-workspace.yaml
: > "$TMPDIR/overrides.yaml"
for p in contratos metricas mock; do
  sed -i "s#\"@metricas-dspd/$p\": \"workspace:\*\"#\"@metricas-dspd/$p\": \"file:$TMPDIR/tgz/metricas-dspd-$p-0.1.0.tgz\"#" web/package.json
  # mock depende de metricas@0.1.0 e contratos@0.1.0 (versão trocada pelo pack): o override aponta ao mesmo .tgz
  echo "  \"@metricas-dspd/$p\": \"file:$TMPDIR/tgz/metricas-dspd-$p-0.1.0.tgz\"" >> "$TMPDIR/overrides.yaml"
done
sed -i "/^overrides:/r $TMPDIR/overrides.yaml" pnpm-workspace.yaml
grep -n '@metricas-dspd' web/package.json pnpm-workspace.yaml
pnpm install --no-frozen-lockfile --filter @metricas-dspd/web...
ls -l web/node_modules/@metricas-dspd/          # esperado: diretórios reais (não symlink para packages/)

# 4. node -e de cada entrada, fora do workspace, e hash da base mock
node packages/provar-empacotado.mjs web 2>&1 | tee "$TMPDIR/prova.txt"
# (equivale a: node -e "import('@metricas-dspd/metricas').then(m => console.log(Object.keys(m).length))" por entrada)

# 5. checagem de tipos de um consumidor nodenext sobre todas as subentradas (ADR 0034 item 3)
mkdir -p web/_nodenext && cat > web/_nodenext/tsconfig.json <<'EOF'
{ "compilerOptions": { "module": "nodenext", "moduleResolution": "nodenext", "strict": true, "noEmit": true, "skipLibCheck": true, "types": [] }, "include": ["*.ts"] }
EOF
cat > web/_nodenext/uso.ts <<'EOF'
import * as a from '@metricas-dspd/contratos'
import * as b from '@metricas-dspd/contratos/validacao'
import * as c from '@metricas-dspd/metricas'
import * as d from '@metricas-dspd/metricas/core'
import * as e from '@metricas-dspd/metricas/regras'
import * as g from '@metricas-dspd/metricas/businessmap'
import * as h from '@metricas-dspd/metricas/acelerato'
import * as i from '@metricas-dspd/metricas/pesquisa'
import * as j from '@metricas-dspd/mock'
export const todos = [a, b, c, d, e, g, h, i, j]
EOF
(cd web && pnpm exec tsc -p _nodenext/tsconfig.json); echo "tsc nodenext: $?"
rm -rf web/_nodenext

# 6. testes da web na cópia (pacotes do .tgz) e comparação
(cd web && TZ=UTC pnpm exec vitest run) 2>&1 | tee "$TMPDIR/web-depois.txt" | tail -n 8
(cd web && pnpm run typecheck)
```

## Critério de pronto (oráculo)

1. Passo 4: todas as linhas `OK`, código de saída 0 (9 entradas e `openapi.json`; sem `metricas/coletor`).
2. Passo 6 contra passo 0: a linha `Tests  N passed` e a de `Test Files` iguais (`diff <(grep -E 'Test Files|Tests ' "$TMPDIR/web-antes.txt") <(grep -E 'Test Files|Tests ' "$TMPDIR/web-depois.txt")` vazio).
3. Hash: `hashBase`, `hashBusinessMap` e `hashAcelerato` do passo 4 iguais aos de `$TMPDIR/hash-antes.txt`.
4. Passo 5 sai com 0; passo 2 mostra `exports` com `types` antes de `import`, `openapi.json` no `.tgz` de `contratos` e zero `*.test.*`.
5. No monorepo (sem tocar nos `.tgz`), `pnpm run pronto` continua verde: o `exports` de topo não mudou.

Se o `tsc` do build falhar por `TS2742` (tipo inferido que cita um caminho interno do `zod`) ou `TS6059`, devolver a mensagem: a correção é anotar o tipo exportado, não mudar a ferramenta.

## Pendente para o registry do GitDev

- `publishConfig.registry` e a saída do `private: true` já estão feitos (ordem do dono); o registry do GitDev é o que impede o publish público. Falta o `.npmrc` abaixo e o token do job.
- `.npmrc` do escopo `@metricas-dspd` apontando ao endpoint de projeto, com token por variável; escopo a confirmar (P-110-8: `@protheus/metricas-*` implica troca mecânica de imports).
- Publicação de uma `0.x` de prova (item 9 da ADR 0034: token de escopo mínimo, aprovado pelo `security-engineer`) e a troca real de `workspace:*` por versão fixa em `web/package.json`, com `pnpm run pronto` e E2E inteiro.
- Teste do `pronto` que confere as três versões iguais (ADR 0034 item 4) e job de publicação (build, copia do OpenAPI, `pnpm publish -r`); `dist/` já está no `.gitignore`.
- E2E completo (Playwright) sobre os pacotes empacotados: este roteiro prova só testes da web, tipos e carga em Node.
