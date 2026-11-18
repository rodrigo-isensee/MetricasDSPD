---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-k425-textos-alvo
commit: d4ef511289a721a96ecfc649eb8cbce103d9a14c
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: K-425, textos de alvo (pedido 110, E2.106)

Review independente: esta instância não escreveu a mudança. Lido: `git diff` sem commit sobre `d4ef5112` na worktree `110-k425`, só leitura. Quatro arquivos, 11 linhas trocadas: `CLAUDE.md`, `docs/engineering/fluxo-homologacao.md`, `docs/engineering/guia-do-desenvolvedor.md` e `docs/engineering/praticas.md`. Referência: os recomendados A5 a A7 de `docs/reviews/110-gitdev-e-claude.md`.

## Parecer
**Aprovado.** O diff fecha A5, A6 e A7 e não muda mais nada.

- **A5 (tags protegidas):** `fluxo-homologacao.md:105` agora diz "Tags protegidas: alvo, hoje não conferido no GitDev (roteiro na §14, item 4)". Na §14, o item 4 (`:186`) também vira alvo e resolve a contradição entre `v*` e `-rc`. A tag final fica com o dono ou com o workflow de release, e a `-rc` fica com o tech-lead, como a §8 já dizia. A escolha do padrão que separa as duas fica com o dono, na hora de aplicar. Nenhuma regra nova do GitDev foi inventada: o texto não fixa padrão nem papel que o fluxo já não tivesse. A §12 só menciona a `v0.x.0-rc.1`, sem dizer quem a cria; o apoio de verdade está na §8 e na §11, item 3. A citação ficou um pouco mais larga do que precisava, mas está certa no essencial.
- **A6 (reaplicação da §5):** `fluxo-homologacao.md:153` separa a migração (feita em 2026-11-18) da reaplicação da §5, que "ainda falta e segue o roteiro da §14, a aplicar pelo dono". Não sobra leitura de "feito".
- **A7 ("está pedida ao DevOps"):** trocada por "fica a pedir ao DevOps" nos 8 lugares: `CLAUDE.md:61`, `praticas.md:121` e `:129`, `guia-do-desenvolvedor.md:163` e `fluxo-homologacao.md:43`, `:67`, `:77` e `:191`. O `git grep "está pedida"` em `CLAUDE.md`, `README.md` e `docs/engineering` não acha nada; o `git grep "fica a pedir"` acha 8 linhas.
- **Nada além disso:** o diff tem só essas linhas. Nenhuma regra inviolável e nenhuma decisão do dono foi tocada.
- **Frases que dão o alvo como feito:** procurei com `git grep` em `CLAUDE.md`, `README.md` e `docs/engineering` (`protegid`, `reaplicad`, `proteção aplicada|feita|ligada`, `tags`). As ocorrências que sobraram são alvo, roteiro (§14, "a aplicar pelo dono"), lista de aprovações (§11, item 5) ou ordem de implantação (§12). Em todas, a única coisa dada como feita é que a `main` está protegida. O `README.md` não fala de proteção nem de tags.
- **Ferramenta:** `forge-check docs`, citado nas provas do relatório. Suíte: diff só de documentação, sem teste nem mutante a rodar.
