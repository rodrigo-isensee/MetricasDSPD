---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-bl6-docs
commit: bd0fd2f17acae06331cc62c294af73e269b3e0f4
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Review do lote 6 do backlog: K-301, K-137, K-125 e K-331 (E2.411)

Objeto: `git diff origin/develop...HEAD` da branch `docs/110-bl6-docs` no head `bd0fd2f1` (merge da `develop` `1b3962fc`), cujo conteúdo é o commit `ecaebf736` "docs: prova de banco nas práticas, checklist de computador novo e branches antigas (K-301, K-137, K-125, K-331)". Três arquivos, 107 linhas a mais, só documentação (classe T, sem código, fora do teto H1). Lido na worktree `~/MetricasDSPD-wt/bl6-docs`, contra a seção "Lote 6" de `docs/engineering/110-backlog-lotes.md`. Só leitura: sem pnpm, sem commit; não há suíte a citar (só documentos).

## Conferência contra os cartões

- **K-301** (`docs/engineering/praticas.md:63`): a regra de prova de banco entrou (o grep antes vazio agora acha), com a origem conferida no K-301 do quadro (regra do dono de 2026-11-12 10:09, pedido 101): teste de banco se prova no pipeline do MR; nenhum agente sobe Postgres local nem sai do sandbox por conta própria; exceção só por comando fixo autorizado pelo dono em regra de permissão; nunca `.env` nem base real; o `pronto` não prova banco. A parte obsoleta (job do CI do GitHub) não entrou: o job fica com o DevOps (remete à seção 10, que já diz que o pipeline é do DevOps e não roda testes hoje, l.135), e a falta de prova vira pendência no parecer. Coerente com a seção 10, sem contradição.
- **K-137** (`README.md:10-19`): checklist de computador novo na ordem certa (Node 24 e corepack, Docker no WSL2 com remissão à seção existente de `docs/architecture/server.md:161`, grupo `docker` com sessão nova antes do Claude Code, `.env` pelo dono, `pnpm install`, `core.hooksPath`, `db:up`/`db:migrate`, `pronto`). Conferi as referências: `packageManager` (`package.json:68`), `db:up` e `db:migrate` (l.31, l.34), `.env.example` e o `pre-push` (bloqueio da `main`, lint e typecheck) existem e fazem o que o texto diz. O E2E e o Chromium do Playwright ficam de fora, com a frase de que são do front.
- **K-125 e K-331** (`docs/engineering/110-branches-antigas.md`): as seis branches do lote, cada uma com recomendação e porquê; nenhuma vira MR no back, cinco para descartar e a `feature/087-k215-recorte-sust` mantida (decisão 7a do pedido 104, 2026-11-14 13:35, conferida no pedido). Apagar fica explicitamente com o dono (l.8, l.87-93).

## Conferência das branches (só leitura, contra `origin/develop` `1b3962fc`)

O documento mede contra `d6b64938`; refiz contra a `develop` atual e as conclusões se mantêm:

- Pontas iguais às do texto: `21fca162`, `11113d0c`, `5240e4e7`, `6a7ab1e4`, `e90993ee`, `5e051a37`. `git log --no-merges origin/develop..github/<branch>`: 53, 2, 8, 9, 1 e 1 commits (os do 011 aparecem por causa do squash, como o método explica).
- Os oito commits de squash citados (`f9fc3cd36` #92, `898a888fd` #241, `1607a5f7c` #105, `8516ff85e` #107, `5ad02ea4e` #109, `ed6ba46f3` #114, `358a649e0` #380, `4d7bcfe28` #285) estão no histórico da `develop`.
- `feature/011-metricas-tambem-back`: `git diff --stat origin/develop <ponta> -- docs/reviews/011-back.md docs/qa/011-back.md` vazio, como dito.
- `feature/011-fase2-back`: contra o #109, `-- packages server` dá 11 arquivos, 46 inserções e 154 remoções, como dito; `custo.ts` ausente da `develop` (saiu no #114).
- `fix/k313-k307-web`: `leituraS12` com `R12` está em `sustentacao.tsx:355`.
- `fix/k174-docs-contratos-carga`: 1 arquivo, 10 inserções e 2 remoções, como dito.
- `feature/087-k215-recorte-sust`: os dois arquivos dão 99 inserções e 10 remoções, como dito.

## Credenciais e dados pessoais

Nenhuma credencial nos três textos (grep por senha, apikey e token com valor: vazio); o README manda as senhas para o `.env` preenchido pelo dono e diz que agentes não o leem.

## Ferramentas

- `forge-check docs` na worktree: rc=0 (só o aviso, alheio a este item, da branch `forge/upgrade-0.47.9` sem PR).
