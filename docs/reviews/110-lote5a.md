---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5a-imagem
commit: 90fc539d3700094ba1cb8922db61be7a3943ec0c
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: lote 5a da imagem do server (pedido 110, E2.131)

Diff `258ad0bd..0dfb92cc`, 6 arquivos, +75/-4. Código (Dockerfile, `.dockerignore`, três compose): 43 linhas, dentro do teto H1, um comportamento só (imagem do server pronta para a VM). Desenho de referência: `docs/devops/110-lote5-imagem.md`, seções 2, 4, 5 e 6.

## Parecer
**Reprovado** por um achado só, de formato e de correção trivial (A1): o parecer de devops que entra neste commit deixa `forge-check docs` com rc=1. O código do lote está correto e segue o desenho. Corrigido o A1, a volta é só o delta.

## O que foi conferido
- **Runtime fora da imagem: nada falta.** A imagem final leva `server/{src,migrations,node_modules,package.json,tsconfig.json}`, `packages`, o `node_modules` da raiz (store `.pnpm`), `docs/architecture/fontes`, `package.json`, `pnpm-workspace.yaml` e `tsconfig.base.json`.
  - As migrações só importam de `../src/plataforma/db/*`. `DIR_MIGRACOES` é `../../../migrations` a partir de `src/plataforma/db` (`migrar.ts:8`), e `vm-preparar.ts:27` lê esse diretório.
  - A coleta e as `ref-sync-*` leem `docs/architecture/fontes/*.json` por caminho relativo (`calendario.ts:17`, `dominio-businessmap.ts:19`, `sle-businessmap.ts:18`, `alvos-acelerato.ts:19`, `dicionario.ts:17`). Os caminhos não mudam com a nova raiz `/repo`.
  - Nenhum `src`, migração ou pacote de `packages/` importa `@metricas-dspd/pesquisa`. Ela é só devDependency do server, usada pela suíte. O symlink pendente em `server/node_modules` já existia antes, porque o estágio final nunca copiou `tools/pesquisa`.
  - `openapi.ts` lê `docs/api/openapi.json`, mas é ferramenta de desenvolvimento e o arquivo já ficava fora antes (`docs/*` no `.dockerignore`). Os `loadEnvFile(.env)` das entradas também não mudam: o `.env` nunca esteve na imagem.
- **`--frozen-lockfile` com manifestos parciais.** O lockfile tem 10 importadores: `.`, `e2e`, `packages/{contratos,metricas,mock}`, `server`, `tools/{docs-contratos,homolog,pesquisa}`, `tools/spec-check: {}` e `web`. O Dockerfile copia o manifesto de todos, sem alterar o conteúdo, junto com `pnpm-workspace.yaml` (onde estão os `overrides`) e o `packageManager` da raiz.
  - A raiz não tem `.npmrc` nem `patches/`, e nenhum manifesto tem `preinstall`, `postinstall` ou `prepare`. Por isso o conjunto que o pnpm vê é o mesmo do `COPY . .` anterior.
  - Fica um risco de manutenção: projeto novo no workspace exige mais uma linha `COPY` no Dockerfile. O build do CI prova isso (A3 do parecer de devops).
- **HEALTHCHECK (seção 2).** É `live`, na forma exec, sem shell e sem curl. `HOST` tem padrão `0.0.0.0` e `PORT` padrão 3000 (`config.ts:45,49`), e nenhum compose muda esses valores, então `127.0.0.1:3000` alcança a api. A sonda S2 confirma o comando: rc=1 sem servidor e rc=0 com `/health/live` 200. O `healthcheck` da `api` no Compose (`/health/ready`) continua a substituir o da imagem.
- **Compose (seção 5).** `disable` em `migrate` e `coleta` no de produção (sem `worker`, pelo lote do worker), em `migrate` e `worker` no de homologação (sem `coleta`) e em `migrate`, `worker` e `coleta` no de desenvolvimento. Todos os serviços que usam `server/Dockerfile`, exceto a `api`, estão cobertos.
- **`NODE_ENV=production`** já existia no estágio final. O `CMD` com os dois `--import` não mudou.
- **Pendências do desenho:** o digest da base (A3) e a exclusão de `web`, `e2e` e `tools` no `.dockerignore` (A4). A cópia seletiva cobre o que a imagem leva, mas o código dessas pastas ainda vai no contexto de build.
- **Ferramentas:** não rodei pnpm nem docker (brief). O build e a prova da imagem são os itens 1 a 7 da seção 6, no CI do PR.

## Achados da rodada 1 (0dfb92cc), resolvidos no delta
- A1 (bloqueante na rodada 1): `docs/devops/110-lote5a.md:15` tinha "(resolvido, E2.130)" como gravidade, e `forge-check docs` dava rc=1 (S1).
- A2: o `commit:` do parecer de devops apontava a base 258ad0bd.
- A3: os dois `FROM` estavam por tag, sem digest.
- A4: `web`, `e2e` e `tools` entravam inteiros no contexto de build.

## Revalidação do delta 0dfb92cc..90fc539d (E2.173)
Lido só o `forge-check parecer delta docs/reviews/110-lote5a.md`. No domínio: `.dockerignore` e `server/Dockerfile`. Fora dele: os pareceres de devops, QA, segurança e este. **Aprovado** no head 90fc539d.
- A1: resolvido. A linha saiu do `## Achados` do parecer de devops e foi para `## Detalhes` como "Resolvido (E2.130)". `forge-check docs` em 90fc539d: rc=0.
- A2: resolvido. O `commit:` do parecer de devops passou a `0dfb92cc`, o head que ele revisou.
- A3: resolvido. Os dois `FROM` usam `node:24-slim@sha256:dc26ae92…1c54`, com o mesmo digest nos dois estágios. Não conferi o digest no registro (brief sem rede e sem docker); o build do CI prova que ele existe.
- A4: resolvido. `web/*`, `e2e/*` e `tools/{docs-contratos,homolog,spec-check}/*` saem do contexto, e os `package.json` voltam por negação. O `.env` passou a `**/.env` e `**/.env.*`, com `!**/.env.example`.
- **Todo COPY ainda acha o que copia.**
  - Os arquivos da raiz (`package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.base.json`) não casam com `/*.md` nem com outra regra.
  - Os cinco manifestos voltam pelas negações, que vêm depois de `<pasta>/*`.
  - `tools/pesquisa` não é excluída.
  - `packages` e `server` perdem só `node_modules`, `dist` e `coverage`, que o `pnpm install` refaz.
  - `docs/architecture/fontes` continua reincluída.
  - Os COPY com `--from=deps` leem do estágio, não do contexto.

## Achados
- A5 (recomendado) server/Dockerfile:3 · O comentário LACUNA ainda diz "a base está por TAG, sem digest", mas os dois `FROM` já usam digest. Trocar por uma linha com a tag e a origem do digest.
- A6 (recomendado) .dockerignore:28 · `packages/*/tests` não casa com nada: os 86 testes dos pacotes ficam em `packages/*/src/*.test.ts` e entram na imagem pelo `COPY packages`. Trocar por `packages/**/*.test.ts` ou remover a linha.

## Sondas
- S1 · `forge-check docs` na worktree 110-l5a, em 0dfb92cc · espera: rc=0 · obtido: rc=1, "docs/devops/110-lote5a.md: achados: linha do bloco ## Achados fora do formato ... A2 (resolvido, E2.130)".
- S2 · o `node -e` do HEALTHCHECK, sem servidor e com servidor local de `/health/live` 200 na 3000 · espera: 1 e 0 · obtido: 1 e 0.
