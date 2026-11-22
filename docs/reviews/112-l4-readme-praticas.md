---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-l4-readme-praticas
commit: a303ce41c9496d6362eb2808c5f1f5ffb1c20b81
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Review: lote L4, README, praticas.md e branches antigas (K-137, K-301, K-331, K-125; E1.157)

- Branch `docs/112-l4-readme-praticas`, base `develop` em `fece0281` (igual a `origin/develop` e ao merge-base), head `a303ce41`, três commits, um por cartão: `b616a605` (K-137), `e1335db1` (K-301), `a303ce41` (K-331, K-125).
- Diff: `README.md` (+3 −2), `docs/engineering/praticas.md` (+1 −1), `docs/engineering/112-branches-antigas.md` (+118). Só documentação: sem código, sem guarda, sem mutante a declarar; fora do teto H1. Classe T.
- `forge-check docs` na worktree: rc=0. Sem `pronto` e sem pg, como o brief pede; sem PR, a suíte fica para o CI do PR.
- Revisor independente: o autor foi outra instância do tech-lead.

## K-137: README, conferido nos scripts

- `scripts/db.sh:5` carrega o `.env` da raiz: a frase nova está certa.
- `homolog:subir` existe (`package.json:49`) e o `tools/homolog/src/ambiente.ts:3` lê `.env.homolog`; `.env.homolog.example` existe.
- Passo do Playwright: `@playwright/test` é dependência de `e2e/package.json`, então `cd e2e && pnpm exec playwright install chromium` resolve. `chromium:local` existe em `e2e/package.json:22` (`scripts/setup-chromium-local.sh`, que baixa as libs sem `sudo`) e a seção "Verificar" do README (`:45`) o cita. O bug `docs/qa/bugs/ENV-025-001-chromium-sem-libnspr4.md` existe.
- A frase removida ("O E2E e o Chromium do Playwright são do repositório do front-end") estava errada: `e2e/` está neste repositório e o `test:e2e` da raiz o chama (`package.json:17`).

## K-301: proposta em praticas.md

- O texto vigente da regra do dono (2026-11-12) ficou intacto; o acréscimo é marcado "Proposta ao dono (...), não vigente" e termina com "Até as duas existirem, vale o texto acima". Não muda regra sem o dono, e escrever a permissão e pedir o job ficam com ele.
- Não cita valor de `.env` nem credencial. O nome do job, `banco`, é o da seção 10 (alvo do antigo `ci.yml`, `.github/workflows/ci.yml:106`), e o pipeline do GitDev é do DevOps (`.gitlab-ci.yml`), coerente com a proposta (b).
- Ver A1: o comando proposto em (a) lê o `.env` quando ele existe.

## K-331 e K-125: provas de 112-branches-antigas.md

Conferido com `git for-each-ref`, `git rev-list`, `git log`, `git diff --stat` e `git cat-file` contra `origin/develop` (`fece0281`). `git ls-remote origin` não lê pela estação (chave recusada); a ausência no `origin` vale pelas referências de rastreio locais, que não têm nenhuma das seis.

- Tabela de SHAs e contagens: confere nas seis (8 e 6 no `fix/k313-k307-web`, 9, 1, 1, 53, 2). A local `fix/k313-k307-web` é ancestral da do `github/`; `d6b64938` é ancestral de `fece0281`.
- `feature/011-metricas-tambem-back`: `f9fc3cd3` (#92) e `898a888f` (#241) na develop; diff da ponta contra o squash só nos dois pareceres (23 e 32); diff desses dois contra a develop vazio. Confere.
- `feature/011-fase2-back`: os dois commits, `1607a5f7`, `8516ff85`, `5ad02ea4` e `ed6ba46f` na develop; `11 files changed, 46 insertions(+), 154 deletions(-)`; `custo.ts` ausente na develop. Confere.
- `fix/k313-k307-web`: `358a649e` (#380) na develop; arquivos e números conferem (sustentacao.tsx 38/93); `leituraS12(d: R12, ...)` em `sustentacao.tsx:355` da develop. Ver A2 sobre o parecer de QA.
- `feature/077-l7-sust-real`: `4d7bcfe2` (#285) e os pareceres `-b` na develop; nove arquivos diferem, dois são os pareceres da primeira tentativa e sete de código (212 inserções e 934 remoções fora dos pareceres). Confere.
- `fix/k174-docs-contratos-carga`: um commit fora da develop, `insumos.test.ts` 10/2; o SHA está na Obs. do K-174 no quadro, com os lotes 1 e 2 (!102 e !106, 560 para 22 ms). Confere.
- `feature/087-k215-recorte-sust`: um commit, 99/10 contra a develop, teste ausente na develop; `8995ce5c` (2026-11-21, `web/vite.config.ts`) na develop, o que sustenta a correção sobre o pedido 110. Confere.
- Nada é apagado nem mesclado; apagar fica com o dono, com os SHAs listados.

## Regras invioláveis

Só documentação de processo e de ambiente: sem cálculo, sem dado de pessoa, sem leitura de `.env` pelo agente.

## Achados

- A1 (recomendado) docs/engineering/praticas.md:67 · A proposta (a) apresenta `pnpm run test:pg` como Postgres descartável, mas `scripts/test-pg.sh:13` carrega o `.env` da raiz quando existe, e a regra vigente no mesmo parágrafo diz que o teste de banco nunca lê o `.env`. Dizer isso ao dono na proposta (ou abrir cartão para o script não ler o `.env`).
- A2 (recomendado) docs/engineering/112-branches-antigas.md:74 · "a develop já tem a versão final" não vale para o parecer de QA: a ponta do `github/fix/k313-k307-web` tem a seção "Revalidação da junção da develop (E3.159)" em `docs/qa/099-k313-k307-web.md`, que não está na develop. Registrar que o descarte perde esse texto (ou trazê-lo antes).

## Parecer

Aprovado. Os passos do README batem com os scripts, a proposta de praticas.md não muda a regra vigente nem cita segredo, e as provas das seis branches conferem com o git. Os dois recomendados viram cartão depois do merge.
