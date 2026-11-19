---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5a-imagem
commit: 90fc539d3700094ba1cb8922db61be7a3943ec0c
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: 110-ship-to-production, lote 5a da imagem do server (E2.133, volta E2.174)

Revalidação por delta (`R-REVIEW`): lido só `forge-check parecer delta` de `0dfb92cc..90fc539d`, no domínio `.dockerignore` e `server/Dockerfile` (a rodada anterior, no head `0dfb92cc`, fica no git). Sem regressão; A1 e A2 resolvidos, A3 segue aberto (a regra nova não casa com nenhum arquivo), A4 novo. Nada bloqueia.

## Gatilhos
Gatilhos: imagem de produção e cadeia de suprimentos (`R-SEGURANCA`); sem mudança em código, banco nem segredo.

## Achados
- A3 (recomendado) .dockerignore:28 · `packages/*/tests` não casa com nada: os testes dos pacotes estão em `packages/*/src/*.test.ts` (86 versionados) e há `packages/*/vitest.config.ts`; seguem na imagem final. Trocar por `packages/**/*.test.ts` e `packages/*/vitest.config.ts`.
- A4 (recomendado) .github/dependabot.yml:2 · base fixada por digest sem o ecossistema `docker` no Dependabot: o digest congela a base e nenhuma atualização de segurança dela chega. Acrescentar `package-ecosystem: docker`, `directory: /server`; e atualizar o comentário stale de server/Dockerfile:3-4.

## Sondas

## Detalhe dos achados
Estado dos achados anteriores no head `90fc539d`:
- **A1 resolvido.** Os dois `FROM` com `@sha256:dc26ae92…1c54` (`server/Dockerfile:5` e `:23`), o mesmo digest nos dois estágios. A procedência do digest não foi conferida aqui (sem rede); digest errado faz o build do CI falhar ao baixar, sem caminho de substituição silenciosa. O comentário de `server/Dockerfile:3-4` ainda diz "por TAG, sem digest" e promete o Dependabot de `docker`, que não existe (A4).
- **A2 resolvido.** `.dockerignore:6-8`: `**/.env`, `**/.env.*` e a exceção só `!**/.env.example`. Os `.env.example` versionados (raiz, `server/`, `web/`) só trazem marcadores; `web/` já fica fora por `web/*`; `server/.env.example` vai só ao estágio deps (a imagem final copia `server/src`, `migrations`, `package.json` e `tsconfig.json`). `.env.homolog.example` fica fora por `**/.env.*`, sem efeito na imagem.
- **A3 aberto.** `git ls-files 'packages/*'` não lista nenhum caminho `packages/*/tests`; os testes estão em `packages/{contratos,metricas,mock}/src` (13, 59 e 14) mais os três `vitest.config.ts`, e `server/Dockerfile:27` copia `packages` inteiro para a imagem final. Severidade baixa (código de teste e fixtures sintéticos na imagem, sem segredo; superfície e tamanho). Correção mínima no `.dockerignore`: `packages/**/*.test.ts` e `packages/*/vitest.config.ts` (o estágio deps não roda teste; se algum pacote tiver fixture fora de `*.test.ts`, incluí-la). Esforço P, dono `devops-engineer`.
- **A4 novo** (consequência do A1). `.github/dependabot.yml` só tem `npm` e `github-actions`. Com a base presa por digest e sem atualização automática, correções de segurança da base não chegam. Severidade baixa. Correção mínima: entrada `package-ecosystem: docker`, `directory: /server`, `target-branch: develop`, `schedule: weekly`; e reescrever `server/Dockerfile:3-4` com a tag em comentário. Esforço P, dono `devops-engineer`.
- Delta sem mudança em `USER node`, `HEALTHCHECK`, `CMD` nem nas cópias para a imagem final: o restante do parecer anterior continua válido.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Revisão estática por leitura do delta e git só leitura; sem build, sem execução de contêiner, sem rede (procedência do digest não conferida). `gitleaks`, `hadolint` e `trivy` ausentes do PATH (lacuna); a varredura da imagem e a prova de usuário não root ficam para o CI. Suíte: não rodada aqui (brief sem execução); o aprovado vale com o CI do head verde.
