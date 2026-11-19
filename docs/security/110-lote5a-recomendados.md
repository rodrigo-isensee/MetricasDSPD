---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-lote5a-recomendados
commit: 45aeb414c46c695f189b05980083c731b6c563cc
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: 110-ship-to-production, recomendados do lote 5a (E2.179, review E2.194)

Revalidação por delta (`R-REVIEW`) de `625b5a13..45aeb414` contra A3 e A4 de `docs/security/110-lote5a.md` (rodada anterior no git). Lidos: `.dockerignore`, `server/Dockerfile:1-4`, `.github/dependabot.yml`, `docs/devops/110-lote5a-recomendados.md`. A3 resolvido. A4 segue aberto: a entrada nova do Dependabot não roda onde o projeto vive agora. Nada bloqueia.

## Gatilhos
Gatilhos: imagem de produção e cadeia de suprimentos (`R-SEGURANCA`); sem mudança em código, banco nem segredo.

## Achados
- A4 (recomendado) server/Dockerfile:4 · o Dependabot de `docker` (.github/dependabot.yml:23-27) não roda no GitDev (P-110-9; sem ferramenta, decisão das 13:49): a base por digest segue sem atualização e o comentário promete uma que não chega. Conferir o digest na revisão semanal 10.1 e apontar o comentário para ela.

## Sondas

## Detalhe dos achados
- **A3 resolvido.** `.dockerignore:28-29` troca `packages/*/tests` por `packages/**/*.test.ts` e `packages/*/vitest.config.ts`; casa com os 86 testes versionados em `packages/{contratos,metricas,mock}/src` e os 3 `vitest.config.ts` (`git ls-files packages`). Nenhum `COPY` de `server/Dockerfile` nomeia esses arquivos; o estágio deps só instala, e o `include` dos `tsconfig.json` dos pacotes citar `vitest.config.ts` não pesa em execução sem checagem de tipos. Resta `packages/metricas/src/businessmap/testing.ts` (construtores de fixtures, "só para testes", não importado por código fora de teste): sintético, sem segredo nem dado pessoal, sem caminho de ataque; fica como nota, sem achado.
- **A4 aberto (mesmo achado, evidência movida para o comentário).** Mecanismo que vale aqui: o projeto vive no GitDev; o GitHub está congelado só para leitura (P-110-9), então um PR do Dependabot, se ainda sair, cai no `develop` do GitHub, fora do fluxo. `docs/engineering/praticas.md:116` e a resposta 9 do dono (13:49) dizem que não há Dependabot nem ferramenta da empresa que vigie dependências; a rede que existe é manual: MR `chore/` por atualização e a revisão semanal 10.1 (`praticas.md:141-150`), que hoje só audita os pacotes do gerenciador (`:149`) e não olha a base da imagem. O plano de normalização remove `.github/dependabot.yml` (`docs/devops/110-gitdev-normalizar.md:29`, lote E). Logo a entrada `docker` é inerte, e `server/Dockerfile:4` afirma um mecanismo que não existe, o que dá falsa garantia a quem lê.
  Caminho de ataque: uma vulnerabilidade publicada na base `node:24-slim` (libc, openssl, o runtime) fica na imagem de produção sem prazo, porque o digest congela a camada e nada avisa. Severidade baixa (rede interna, decisão 13:49 item 7; exploração depende de falha na base alcançável pela API).
  Correção mínima: (1) em `praticas.md` 10.1, um item: conferir o digest atual de `node:24-slim` (`docker buildx imagetools inspect node:24-slim`) contra os dois `FROM` de `server/Dockerfile:5,23`; mudou, abrir MR `chore/` trocando os dois juntos; e, quando houver varredura de imagem no pipeline do DevOps (`docs/devops/110-lote5a.md:32`), olhar o resultado; (2) `server/Dockerfile:4` aponta para essa revisão em vez do Dependabot; (3) a entrada `docker` do `dependabot.yml` pode sair agora ou com o lote E, sem efeito na segurança. Esforço P. Dono: `devops-engineer` (Dockerfile) e `tech-lead` (praticas.md, dono da 10.1).
- Delta sem mudança em `USER node`, `HEALTHCHECK`, `CMD`, `FROM` nem nas cópias para a imagem final: o restante dos pareceres anteriores continua válido.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Revisão estática por `git diff` e `git ls-files`, só leitura; sem build, sem contêiner, sem rede; não conferido se o Dependabot ainda roda no repositório congelado do GitHub (sem efeito no achado). `gitleaks`, `hadolint` e `trivy` não estão no PATH (lacuna); a varredura da imagem fica para o pipeline. Suíte não rodada aqui (brief sem execução): o aprovado vale com a suíte do head verde, pela regra do dono de 13:45 (pipeline sem testes; suíte local anexada ao MR).
