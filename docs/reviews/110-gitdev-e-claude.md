---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-gitdev-e-claude
commit: e9e5a24b805fc41fb0a6a1141857ea96102cac36
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: docs do GitDev e CLAUDE.md (pedido 110, E2.66, MR !7)

Review independente: esta instância não escreveu a mudança. Intervalo lido: `git diff 709e15e2..e9e5a24b`, só leitura. Arquivos: `CLAUDE.md`, `README.md`, `docs/devops/110-gitdev-normalizar.md` e cinco arquivos de `docs/engineering/` (`ci-metricas.md`, `fluxo-homologacao.md`, `guia-do-desenvolvedor.md`, `operacao-banco.md` e `praticas.md`). Só documentação: não há código, guarda nem mutante.

## Parecer
**Reprovado por um bloqueante (A1).** O resto confere com as decisões do dono.

- **Regras invioláveis do CLAUDE.md:** no bloco, o diff muda só a linha 24, a das credenciais. Ela acrescenta o TLS exigido com o certificado fixado pela impressão SHA-256 e cita P-110-16, que é o que o dono decidiu (pedido 110, 2026-11-18 14:12). Nenhuma regra saiu nem ficou mais frouxa: avaliação individual, BM e AC nunca misturados, percentis 50/85/95, mínimo de 20 itens, histórico preservado, biblioteca única, mudança de critério, dúvida que vira pergunta, ordem WS, credenciais só em `.env` com a allow-list de pessoa e o GRANT por coluna.
- **A main é do usuário:** a regra continua igual. Só o usuário mescla na `main`, nada pula degrau e o hook `pre-push` segue citado. O que mudou foi a troca de PR por MR.
- **P-110-9 (GitDev único):** `CLAUDE.md:38`, o README, o guia, o `praticas.md` §9 e o `fluxo-homologacao.md:4` dizem que `origin` é o GitDev e que o GitHub está congelado, só para leitura, com o `.github/` desligado. Confere com a decisão.
- **P-110-18 (merge com pipeline de MR sem jobs):** o mesmo texto aparece em `CLAUDE.md:39`, `praticas.md:117`, `guia-do-desenvolvedor.md:140` e `fluxo-homologacao.md:191`: caso exato de `failed` com 0 jobs, sem erro de YAML, conferido a cada MR, e a suíte local verde anexada. Confere com a decisão. Que os testes ainda não rodam no pipeline vem das decisões do dono de 13:45 e 13:49 (item 1), e o texto o diz sempre como "hoje".
- **Testes no pipeline:** o texto não promete nada que não exista. Em todo lugar, a tabela de jobs é chamada de "alvo" ou "referência" e "Pipelines must succeed" fica para quando os testes chegarem ao pipeline. A exceção está em A3.
- **Proteção das branches no GitDev:** reprovada, ver A1.

## Achados
- A1 (bloqueante) CLAUDE.md:61 · afirma no presente que develop, homolog e main são protegidas no GitDev; o Histórico do pedido (14:06, glab) registra só a main protegida. Escrever como alvo. Igual em praticas.md:121, guia-do-desenvolvedor.md:163 e fluxo-homologacao.md:189.
- A2 (recomendado) docs/devops/110-gitdev-normalizar.md:109 · link para docs/devops/110-env-exemplo-proposto.md, que só existe no lote 1 (e31d2081), ainda não mesclado. Mesclar depois do lote 1 ou citar "(lote 1)".
- A3 (recomendado) docs/engineering/praticas.md:136 · as linhas 136 e 137 (homolog.yml portão e noturno) seguem no presente; marcar como alvo do antigo homolog.yml, como a linha 135 faz com o ci.yml.
- A4 (recomendado) docs/engineering/fluxo-homologacao.md:174 · o título "(feito pelo dono)" dá a proteção como aplicada; usar "(a aplicar pelo dono)". Fecha junto com A1.
- A5 (recomendado) docs/engineering/fluxo-homologacao.md:103 · "Tags protegidas." no presente, sem registro (mesma classe do A1); e o padrão `v*` da §14 item 4 pega também a `-rc` que esta linha dá ao tech-lead. Escrever como alvo e restringir o padrão ou mudar quem cria a `-rc` (detalhe abaixo).
- A6 (recomendado) docs/engineering/fluxo-homologacao.md:151 · "Migração para o GitDev, reaplicando §5 (feita em 2026-11-18...)": o "feita" pode ser lido como a §5 reaplicada. Sugestão: "migração feita em 2026-11-18; a reaplicação da §5 segue a §14".
- A7 (recomendado) CLAUDE.md:61 · "a de `develop` e `homolog` está pedida ao DevOps" (e em mais 7 lugares, detalhe abaixo) não tem registro no pedido 110 nem no KANBAN; a §14 diz "a aplicar pelo dono". Registrar o pedido no Histórico ou escrever "a pedir ao DevOps pelo dono".

### Detalhe de A1
A afirmação aparece no presente em quatro lugares: `CLAUDE.md:61` ("`develop`, `homolog` e `main` são branches protegidas no GitDev (sem push direto nem force push...)"), `docs/engineering/praticas.md:121`, `docs/engineering/guia-do-desenvolvedor.md:163` e `docs/engineering/fluxo-homologacao.md:189`.

A última leitura registrada do GitDev diz o contrário: "só a main está protegida (develop e homolog não)" (pedido 110, `## Histórico`, 2026-11-18 14:06). O próprio inventário (`docs/devops/110-gitdev-normalizar.md:113`) também diz que as configurações estão "todas a aplicar/conferir".

O risco: um agente que lê o CLAUDE.md conclui que o push direto em `develop` e `homolog` está barrado, e hoje não está.

Sugestão: "a `main` é protegida no GitDev; `develop` e `homolog` ainda não (alvo: as três, roteiro em `fluxo-homologacao.md` §14, aplicado pelo dono)". Quando o dono aplicar a proteção, o texto volta ao presente.

### Detalhe de A5
`docs/engineering/fluxo-homologacao.md:103` diz "Tags protegidas." no presente, mas o Histórico do pedido (14:06) cita só branches e o inventário (`docs/devops/110-gitdev-normalizar.md:113`) dá as configurações como "a aplicar/conferir". O padrão `v*` da §14 item 4 ("criação só pelo dono") pega também `vX.Y.Z-rc.N`, que esta linha dá ao tech-lead. Sugestão: escrever como alvo e restringir o padrão (ex.: só tags finais) ou mudar quem cria a `-rc`.

### Detalhe de A7
A frase "a de `develop` e `homolog` está pedida ao DevOps" se repete em `praticas.md:121` e `:129`, `guia-do-desenvolvedor.md:163` e `fluxo-homologacao.md:41`, `:64`, `:75` e `:189`.

## Links
Conferi todos os links relativos e caminhos citados nos 8 arquivos (`](...)` e caminhos entre crases sob `docs/`, `tools/`, `.github/`, `.githooks/`, `server/` e `web/`). Só dois não abrem:
- `docs/devops/110-env-exemplo-proposto.md`: é o A2.
- `docs/regras`, em `110-gitdev-normalizar.md:100`: é um caminho do Forge citado como exemplo futuro, não um link, e não é achado.

## Ferramentas
- `forge-check docs` na worktree, head `e9e5a24b`: rc=1, com uma única linha: `docs/security/107-runs-on-proprio.md: sondas: sonda S4 com mais de 300 caracteres (R-SEGURANCA)`. O arquivo está fora deste diff (último commit dele: `a597ef39`, pedido 107). Não é achado deste MR, mas o PQ fica vermelho até ele ser corrigido.
- Suíte: só documentação, e não há CI de testes no GitDev (P-110-18). Não rodei pnpm, como o brief manda.

## Revalidação
Quando A1 for corrigido, a volta lê só o delta (`forge-check parecer delta docs/reviews/110-gitdev-e-claude.md`).

## Delta
Instância independente (E2.69), sem ser o autor. Lido só o diff ainda sem commit sobre `e9e5a24b` na worktree (`git diff`, 4 arquivos, 11 linhas trocadas). O `commit:` fica `e9e5a24b` até o assistente commitar; a validade deste parecer é o delta lido aqui.

- **A1 resolvido.** `CLAUDE.md:61`, `praticas.md:121`, `guia-do-desenvolvedor.md:163` e `fluxo-homologacao.md:189` escrevem a proteção de `develop` e `homolog` como alvo, com "hoje só a `main` está protegida". A mesma classe também foi corrigida em `praticas.md:129` (E2.68), `fluxo-homologacao.md:41` (Ressalva), `:64` (§5, a tabela vira alvo) e `:75` (hook). A regra "ninguém commita direto em `homolog` ou `main`" continua; só o estado da trava mudou.
- **A3 resolvido.** `praticas.md:136-137`: o `homolog.yml` e a rodada noturna viram "Alvo, do antigo...", com "Publicava" no passado, como a linha 135.
- **A4 resolvido.** O título da §14 agora é "(a aplicar pelo dono)".
- **`git grep`** de `protegid|protected|proteç|push direto|force push` em `CLAUDE.md`, `README.md`, `docs/engineering/` e `docs/devops/110-gitdev-normalizar.md`: nenhuma frase restante dá a proteção de `develop` ou `homolog` como feita. O que sobra é alvo (§5, §14, `normalizar` §2.1, que §2.6 dá como "a aplicar/conferir"), regra de conduta (`fluxo-homologacao.md:28,94`) ou histórico do GitHub (pareceres antigos de `docs/devops/` e `docs/alinhamentos/`, fora do diff).
- **Tags `v*` (`fluxo-homologacao.md:103`):** é da mesma classe, uma configuração não conferida dada no presente, mas não abre push nem merge em branch, então fica recomendada (A5). A linha já existia antes do MR e só passou a valer para o GitDev.
- Novos, só recomendados: A5, A6 e A7. O A2 continua como estava, fora deste delta.

**Parecer: aprovado.** Nenhum bloqueante aberto.
