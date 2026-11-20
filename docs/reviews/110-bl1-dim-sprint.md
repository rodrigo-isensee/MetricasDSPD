---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-bl1-dim-sprint
commit: 8fe2018a2ff0f11437717a5da01d208aeb53af44
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-19
---
# Review: 110-ship-to-production, lote 1 do backlog (ADR 0035, ADR 0030, plano do K-174) (E2.277)

**Escopo:** `git diff d6b64938..8fe2018a`, 3 arquivos, +172 −2, só documentação (H1 não se aplica). Inclui a revisão de modelagem da ADR 0035 (tech-lead), antes de a migração ser escrita (`docs/engineering/praticas.md:81`). Conferido contra o código da `develop` `d6b64938`: `server/src/modulos/businessmap/projetor.ts:31,263-322`, `server/migrations/0042_bm_sprint.ts`, `server/migrations/0005_bm_historico.ts:14-29`, `server/src/plataforma/db/grants.ts:57-58,113`, `server/src/modulos/metricas/repositorio.ts:73-78`, `server/src/modulos/businessmap/normalizador.ts:373`, `tools/docs-contratos/src/insumos.ts:83-102`, `tools/docs-contratos/src/insumos-removida.test.ts`, `packages/metricas/src/core/calendario.ts:190-262` e `docs/analises/092-k174-plano.md`.

## Ferramentas (citadas, sem refazer)
- `forge-check docs`: rc no relatório do brief.
- Sem código, sem pnpm (brief); suíte fica para o CI do PR.

## O que bate
- **ADR 0035 contra "nunca sobrescrever histórico" (`CLAUDE.md`):** conforme. A tabela nova é append-only (gatilho `appendOnly`, como `fato_sprint_filho` na 0042), sem `vigente_ate` e sem UPDATE, no padrão de `dim_card_versao` (`projetor.ts:263-288`: comparação com a vigente, `+1 ms`, `ON CONFLICT ... DO NOTHING`). A `dim_sprint` segue projeção refeita por card, coerente com `dim_card`; a reconstrução não limpa a tabela (`TABELAS_LIMPAS_NA_RECONSTRUCAO = ['dim_card']`, `projetor.ts:31`). A versão de saída fecha a lacuna real do card que deixa de ser Sprint (`projetor.ts:314`, DELETE sem reinserção).
- **Modelagem:** chave natural `(sprint_id, vigente_de)` única, serve o `DISTINCT ON` da vigente; só ids, instantes e booleanos (ADR 0020); `IMUTAVEL` casa `_versao$` (`grants.ts:58`), então o coletor fica com SELECT e INSERT e a API sem acesso, sem linha nova em `grants.ts` (V6 cobre). D4 não muda leitura nem número: sem T2.6, correto. D5 deixa a resposta B do dono para outra entrega, sem decidir regra de negócio no código. Alternativa B (SCD2 na `dim_sprint`) recusada pelo motivo certo (UPDATE impede o gatilho, filtro de vigente em todo leitor). Critério de reversão e "Por que o existente não basta" presentes; a evidência de execução fica como condição para escrever a migração, aceitável numa proposta.
- **ADR 0030 (K-291):** a condição do L2d passa a pedir a G3 vermelha por mutação, o que o achado A3 de `docs/reviews/099-l5-guardas.md:14` pedia; o texto registra data, cartão e o texto anterior. A prova não afrouxa: a leitura de 2026-11-12 já traz a G1 vermelha pelo build e a G3 vermelha por mutação (7 falham), e a linha pendente da tabela de Leituras fecha com "manter" apontando essa leitura.
- **Plano do K-174:** referências de código conferem (`insumos.ts:84-102`, a conferência do schema vem depois do `gerarBaseMock()` e dos contextos; `calendario.ts:199-226` e `:245-262`). O passo 2 herda as condições de exatidão do plano 092 ("B, quando o caminho rápido vale"), que já cobrem turnos invertidos e sobrepostos e instante fracionário; o critério de parada separa igualdade, ganho e gatilho, e trata o estouro não reproduzido como constatação, não como "resolvido".

## Numeração da migração
A 0043 já está escrita em `origin/feature/098-b1-nomes-times` (`server/migrations/0043_bm_nomes_times.ts`, pedido 098, B1), que está à frente. A migração desta ADR fica **`server/migrations/0044_bm_sprint_versao.ts`** (e `deploy/sql/0044_bm_sprint_versao.sql`). Se o B1 do 098 não entrar antes, a regra é a mesma: o número é o próximo livre na `develop` no dia em que o `node-backend` escrever a migração, e a ADR diz isso, sem fixar um número que outra branch já usa.

## Referência à análise 109
`docs/architecture/109-k408-dim-sprint-historico.md` só existe no commit `1cd60665c` ("chore(jarvis): K-408 analisado; pergunta ao dono"), na branch `docs/jarvis-2026-10-23`; não está na `develop` (`git merge-base --is-ancestor 1cd60665c d6b64938` falha). A ADR depende dela, não só a cita: o oráculo que condiciona a migração é o "§3" dela (linha 112) e D3 remete à consulta dela para o caminho do `type_id` (linha 56). A referência fica e o arquivo vem junto nesta branch, idêntico (`git show 1cd60665c:docs/architecture/109-k408-dim-sprint-historico.md`); o acréscimo igual nas duas branches mescla sem conflito. Some o "no repositório principal" da linha 6.

## Achados
- A1 (bloqueante) docs/architecture/adr/0035-historico-da-sprint-em-tabela-de-versoes.md:27 · migração 0043 colide com `server/migrations/0043_bm_nomes_times.ts` de `origin/feature/098-b1-nomes-times`; trocar por 0044 (próxima livre na `develop` ao escrever) aqui e nas linhas 64, 71-73, 119 e 126.
- A2 (bloqueante) docs/architecture/adr/0035-historico-da-sprint-em-tabela-de-versoes.md:6 · a análise 109 citada (oráculo §3 da linha 112, consulta de D3) não está na `develop`, só no commit `1cd60665c` da branch do Jarvis; trazer o arquivo idêntico nesta branch e tirar "no repositório principal".
- A3 (recomendado) docs/architecture/adr/0035-historico-da-sprint-em-tabela-de-versoes.md:39 · FK `stg_card_sk` sem índice no esqueleto, contra "Toda FK indexada" (`docs/engineering/praticas.md:78`); acrescentar `ix_dim_sprint_versao_stg` em `stg_card_sk`.
- A4 (recomendado) docs/architecture/adr/0035-historico-da-sprint-em-tabela-de-versoes.md:56 · D3 não diz que `coleta_id` (NOT NULL, FK) e `coletado_em` a carga inicial grava, nem que essas versões são reconstruídas com o normalizador e a `ref_tipo_card` de hoje (limite do item 3, linha 21); dizer e tornar distinguível (ex.: `coleta_id` próprio).
- A5 (recomendado) docs/architecture/110-k174-plano-calendario.md:28 · o passo 1 muda de lugar a guarda `if (schemaResultado === undefined)`; mutante que "não derruba o teste" não vale; pedir teste do ramo de falha que espia `gerarBaseMock` (vi.mock de `@metricas-dspd/mock`) e exige que não seja chamado.

## Parecer
Reprovado no commit `8fe2018a` por A1 e A2, ambos de texto da ADR 0035 e de correção curta pelo `software-architect`. A modelagem da ADR 0035 está aprovada pelo tech-lead (tabela de versões append-only ao lado da projeção), com A3 e A4 a incorporar antes de a migração ser escrita. ADR 0030 e plano do K-174 sem bloqueante. Na volta, revalido só o delta.
