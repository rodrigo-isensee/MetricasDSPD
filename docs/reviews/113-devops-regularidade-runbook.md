---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-devops-regularidade-runbook
commit: 0a8cf919e8c238bcde7bdfdc52a6b8d91a3b4c87
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: interruptor da regularidade por ambiente (D1) e runbook do L3b (E18.268)

Head revisado `69cf4945` contra a base `62246e8b` (`develop`). Diff: `.env.example`, `docker-compose.prod.yml`, `docker-compose.homolog.yml`, `docs/devops/113-regularidade-runbook.md` (ficha nova), `docs/devops/runbook-coleta-diaria.md` (§9).

## O que confere

- **Interruptor D1.** `docker-compose.prod.yml:46` tem `REGULARIDADE_APONTAMENTO: "0"` literal, sem `${...}`, ao lado de `APONTAMENTO_NOMES: "0"`; o `.env` do operador não consegue ligar. `docker-compose.homolog.yml:57` tem `"1"`, que não tem efeito porque a `api` da homologação local não declara `PG_APONTAMENTO_URL`, como a ficha registra. O contrato da variável confere com o B3 (`origin/feature/113-regularidade-b3`, `server/src/plataforma/config.ts:65`, `z.enum(['0','1']).default('0')`): valor texto, padrão desligado. O desenho (`docs/architecture/113-regularidade-apontamento.md`, A5 e D1, linhas 98 e 254) e a ficha batem.
- **`.env.example`.** A linha documenta o padrão `0` e comenta `REGULARIDADE_APONTAMENTO=0`, sem segredo.
- **Testes que leem os compose.** `server/tests/apontamento-config.test.ts:73-88` (homologação sem `PG_APONTAMENTO_URL`/`APONTAMENTO_NOMES`, produção com `APONTAMENTO_NOMES: "0"` e sem as listas). A worktree não tem `node_modules` e a instalação precisa de rede, então não rodei o vitest; conferi as mesmas expressões com `node -e` sobre os arquivos do head: todas passam, e o nome novo não casa com nenhum dos padrões proibidos.
- **Nomes das contagens (§9) contra o desenho** (`origin/docs/113-k567-cards-excluidos`, `5f248a2b`, `docs/architecture/113-k567-cards-excluidos.md`): `varredura_fora_do_recorte`, `varredura_quadro_retirado` e `varredura_fora_visto` (desenho, linha 70); `varredura_reaparecido` e `varredura_reaparecido_outro_quadro` (linha 39). Também conferem a forma do GET por `card_ids` com `fields=card_id,board_id` nos três estados (linha 68), o ramo fora/dentro/não achado/falha (linha 68), o 29a sem a guarda de massa (linha 69), a varredura que não tira a marca (linha 71), o passo da carga inicial ao incluir quadro (linha 72) e a release conjunta de L2, L3a e L3b (linha 127). A linha "não agende" saiu, mas a trava continua na linha 134 ("Agendar a varredura continua com o dono, só depois de L2, L3a e L3b na `main`"); não afrouxa.
- **Segurança.** Nenhum segredo, nenhuma credencial, nada lido do `.env`. O interruptor de produção só liga por decisão do dono (G-prod do desenho).
- **Ferramentas.** `forge-check docs`: rc=0, só o aviso de outra branch (`forge/upgrade-0.47.18`). Não há guarda de código no diff (só yml e md), então não há mutante a declarar. Não há PR nem CI: a suíte não foi rodada e o parecer não afirma CI verde.

## Revalidação (rodada 2, head `9141b629`)

Delta lido: `forge-check parecer delta docs/reviews/113-devops-regularidade-runbook.md`, intervalo `69cf4945..9141b629`, três arquivos (`docker-compose.yml`, `docs/devops/113-regularidade-runbook.md`, `docs/devops/runbook-coleta-diaria.md`). Só o delta foi lido.

- A1: resolvido no conteúdo. O `commit:` da ficha agora aponta `69cf4945`, o head da rodada 1. A correção veio no mesmo commit da mudança no `docker-compose.yml`, e não num commit só da ficha; por isso a ficha ficou atrás do código (A6).
- A2: resolvido. `runbook-coleta-diaria.md:127` traz de volta o "Hoje (antes do L3b entrar)" com o comportamento atual (card movido é marcado como excluído). As linhas 128, 129 e 134 começam com "A partir do L3b". A trava "Agendar a varredura" continua (linha 135).
- A3: resolvido. `docker-compose.yml:54` tem `REGULARIDADE_APONTAMENTO: ${REGULARIDADE_APONTAMENTO:-0}`, no molde do `APONTAMENTO_NOMES`, com padrão desligado. A ficha (linha 22) registra que o dono grava `1` no `.env` dele. Conferi com `node -e`, sobre o head, as expressões de `server/tests/apontamento-config.test.ts:72-89` e `server/tests/acelerato-ambiente-coleta.test.ts:206-210`: todas passam, e o nome novo não casa com `APONTAMENTO_NOMES\s*[:=]\s*["']?1`. O vitest não rodou (a worktree não tem `node_modules`).
- A4: resolvido. `113-regularidade-runbook.md:66` manda gravar o `1` no values do Helm por chamado do dono ao DevOps da Unifique, com o texto pronto no item 1.1 (linha 26).
- A5: resolvido. `113-regularidade-runbook.md:48` agora diz que a 126 é a do `quadro_vazio` e a 127 é a "Sair do parcial".
- Ferramentas: `forge-check docs` rc=0. O delta não tem guarda de código (só yml e md), então não há mutante. Não há PR nem CI: a suíte não rodou e este parecer não afirma CI verde.

## Revalidação (rodada 3, head `0a8cf919`)

Delta lido: `forge-check parecer delta docs/reviews/113-devops-regularidade-runbook.md`, intervalo `9141b629..0a8cf919`, dois arquivos (`docs/devops/113-regularidade-runbook.md`, `docs/devops/runbook-coleta-diaria.md`), três commits (`9ab42ea1`, `be0971ee`, `0a8cf919`). Só o delta foi lido.

- A6: resolvido. O devops revalidou a linha `docker-compose.yml:54` (ficha, seção "Revalidação da linha do compose de desenvolvimento", commit `9ab42ea1`, só a ficha), e o `commit:` da ficha aponta `be0971ee`, que tem `9141b629` como ancestral; o último commit (`0a8cf919`) é só da ficha. A mudança de compose fica coberta por parecer de devops (R-REVIEW).
- Runbook §9 contra `server/src/modulos/businessmap/varredura.ts` da worktree `k567-l3b` (head `ef4f7e72`; o arquivo tem mudanças ainda sem commit): conferem `conferencia` e `conferencia_formato` (linha 321, pelo `tipo === 'formato'`), gravadas em `ctl_coleta_falha` com a entidade `varredura_conferencia` (linha 322); a falha da conferência segura todas as marcas, inclusive as do 29a (linhas 327 e 337); `varredura_quadro_retirado_<id>` com `<id>` só de dígitos (1 a 12), senão `outro` (linha 239), e `lidos` = cards do quadro de origem (linhas 330 e 350); as três contagens anteriores (linhas 347, 348 e 353). O aviso da primeira varredura decorre do 29a sobre cards sem marca (linha 328).
- Ferramentas: `forge-check docs` rc=0. O delta é só documentação, sem guarda de código: sem mutante. Não há PR nem CI: a suíte não rodou e este parecer não afirma CI verde.

## Achados

- A7 (recomendado) docs/devops/113-regularidade-runbook.md:64 · O texto diz que o `commit` aponta `9141b629`, mas o frontmatter (linha 6) traz `be0971ee`, e a linha 62 ainda diz que "o commit do frontmatter fica para o assistente acertar". Alinhar o texto ao frontmatter.
- A8 (recomendado) docs/devops/runbook-coleta-diaria.md:135 · O cabeçalho "Falhas novas (`ctl_coleta_falha`)" sugere que `conferencia` e `conferencia_formato` são o nome gravado; lá a entidade é `varredura_conferencia` (varredura.ts:322) e os dois nomes vão no resultado da execução. Citar a entidade no cabeçalho.
