---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: develop
commit: 0679f037c00fbfdc612a939750849dbfcf807653
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: raiz do repositório do front (pedido 110, E2.65)

Intervalo lido (só leitura): `301e0d56..0679f037` no repositório do front, mais a história inteira filtrada (`git log --all`, 288 commits). Referências: `docs/architecture/110-divisao-repositorios.md` e ADR 0034 do repositório do back-end.

## Gatilhos
Gatilhos: cadeia de suprimentos (registro privado de pacotes, lockfile novo), segredo de build (token do registro), imagem de contêiner, história de repositório nova (filtrada).

## Achados
- A1 (recomendado) pnpm-lock.yaml:467 · Os três pacotes @metricas-dspd 0.1.0 travam integridade só em sha1 (o registro do GitDev não serve sha512). Pedir ao devops conferir que o projeto 893 recusa republicar a mesma versão (pacote duplicado desligado).
- A2 (recomendado) e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts:20 · Cópia local da regra de publicação do server (junta semParteDeAjusteDePrioridade e comNotaExcecaoSlaSemFonte); não é cálculo, mas pode divergir. A spec depende do stub api-stub-065 que só existe no back-end: decisão de arquitetura.
- A3 (recomendado) .githooks/pre-push:13 · O hook chama scripts/lint-alterados.sh e typecheck-alterados.sh, ausentes no front: com árvore limpa todo envio falha, com árvore suja só avisa. O bloqueio da main (linhas 3-8) segue ativo. Dono decide.
- A4 (recomendado) package.json:1 · O repositório do front não tem pipeline de CI: varredura de segredos, auditoria de dependências e e2e não rodam em nenhum ponto automático. Até existir, nenhum PR do front tem CI verde para citar.

## Sondas

## Detalhe dos achados
**Conferido sem achado (evidência):**
- `.npmrc:1`: só o mapeamento do escopo `@metricas-dspd` para o registro do projeto 893; sem token, sem `_auth`, sem `always-auth`. O mapeamento por escopo também fecha confusão de dependência (o escopo nunca é resolvido no registro público), e o lockfile fixa a URL do tarball (`pnpm-lock.yaml:467`, `:470`, `:473`); são as únicas três URLs não padrão do lockfile.
- `docker/web/Dockerfile:14`: o token entra por `--mount=type=secret` em `/root/.npmrc`, sem `ARG`/`ENV`, e não persiste em camada; o estágio final (`:16-19`) copia só `web/dist` e o `nginx.conf`. `onlyBuiltDependencies: [esbuild]` (`pnpm-workspace.yaml:4-5`) impede que outro pacote rode script de instalação enquanto o segredo está montado. Nota: o comando de exemplo (`:4`) monta o `~/.npmrc` inteiro; se ele tiver tokens de outros registros, eles também ficam visíveis durante esse `RUN`. Preferir um arquivo só com o token do 893 (informativo).
- `.dockerignore:6-8` e `.gitignore:5-7`: `.env` e `.env.*` fora do contexto e do git, exceto `.env.example`. `web/.env.example` só traz `VITE_*` públicas comentadas, sem valor sensível.
- `.gitleaksignore:2-3`: duas impressões, ambas nos commits `9a7a502e` e `264de3f6`, que existem na história filtrada; as linhas apontadas são o script `test:perf:api` de `e2e/package.json` (`PERF_VARIANTE=api ...`), falso positivo legítimo. Nada além disso é ignorado.
- História filtrada: os caminhos de toda a história são só `web/`, `e2e/`, `docker/`, `.githooks/` e os arquivos da raiz; nenhum `.env` (só `web/.env.example`), `.pem`, `.key`, `.p12`, `id_rsa` nem `server/`. Busca em todo `git log --all -p` por token do GitLab, `_authToken`, token do npm e do GitHub, chave AWS, chave privada e senha literal: zero ocorrências.
- `web/package.json`: troca de `workspace:*` por versão exata `0.1.0` nos três pacotes, iguais entre si (ADR 0034); `metricas` e `mock` passam a `devDependencies`, o que reforça que não entram no build de produção (a guarda é `sem-mock`, `web/package.json:14`, e o `eslint.config.js:224-226`).
- `CLAUDE.md` do front repete as regras de credencial (token nunca no `.npmrc` versionado) e de pessoa; sem dado de pessoa nos arquivos da raiz.
- `pnpm-workspace.yaml:6-11`: as `overrides` mantêm os pisos de correção (`tmp`, `uuid`, `basic-ftp`) e fixam `playwright-core` e `katex`, como no monorepo.

**A1** · severidade baixa. Caminho: quem tiver escrita no projeto 893 republicaria `0.1.0` com conteúdo diferente; o lockfile só pega se o sha1 do novo tarball diferir (forjar colisão em sha1 de tarball é impraticável, por isso baixa). Correção mínima: confirmar no GitDev a configuração "pacotes duplicados não permitidos" do npm no grupo/projeto 893 e restringir quem publica. Esforço P. Dono: `devops-engineer`.

**A2** · sem impacto de segurança. A função local (`sem-zero-ajuste-069-l9a.spec.ts:17-26`) reproduz `semParteDeAjusteDePrioridade` e `comNotaExcecaoSlaSemFonte` de `server/src/modulos/metricas/parte-sem-dado.ts:36-53` (develop `acb62951`); é regra de publicação (anula campo e junta nota), não tempo, percentil nem Monte Carlo, logo não fere a biblioteca única no sentido de cálculo. Mas é cópia que pode divergir e a spec só roda com o stub `server/tests/pg/api-stub-065.ts`, que só existe no back-end. Correção mínima: levar a spec ao repositório do back-end (que tem o stub e a função) ou expor a função no pacote publicado; escolha do `software-architect` com o `tech-lead`. Esforço P. Dono: `software-architect`.

**A3** · informativa para segurança (o bloqueio da main está antes e continua). Correção mínima: trocar as linhas 13-20 por `pnpm run lint` e `pnpm run typecheck` ou criar os dois scripts no front. Esforço P. Dono: o dono do hook (`devops-engineer`).

**A4** · baixa enquanto não houver PR. Correção mínima: pipeline do front com varredura de segredos (com `--redact` e o `.gitleaksignore`), auditoria do lockfile, `pronto` e e2e, antes do primeiro PR para a `develop` do front. Esforço M. Dono: `devops-engineer`.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas no PATH: nenhuma das varreduras (`gitleaks`, `osv-scanner`, `semgrep` ausentes; lacuna registrada, não instaladas). A varredura de segredos foi manual (expressões sobre `git log --all -p` e lista de caminhos da história) e a auditoria de dependências não foi feita: ambas ficam para o CI do front (A4). Suíte: não rodada aqui (sem gerenciador de pacotes, por restrição do brief); medida do assistente citada em `fila397-ASSISTENTE-front-verde.txt` (pronto da raiz, typecheck do e2e e web 1928/1928), sem CI por não existir PR.
