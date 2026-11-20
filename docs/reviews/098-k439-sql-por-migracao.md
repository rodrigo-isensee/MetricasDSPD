---
tipo: review
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-k439-sql-por-migracao
commit: ac407bf93f866e505799c6f5f9fb3528dc777cad
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: 098, K-439 (SQL de implantação exigido para cada migração)

Etapa E1.45. Diff lido: `git diff a5f8a5ff ac407bf9` (empilhado no B1). Muda só um arquivo de teste, `server/tests/migracoes.estatico.test.ts` (+25 −1), sem código de produção. O `Revisar-sha:` do brief (`d38b39f0`) é a ponta do B1, de antes do commit do K-439. O commit revisado é `ac407bf9`, o único commit novo sobre `a5f8a5ff`.

**Veredito: aprovado.** A suíte inteira fica para o CI do PR, que precisa estar verde, com o e2e, antes do merge.

## O que foi conferido

- **Faz o que o K-439 pede.** O novo `describe` tem três testes. O primeiro exige um `deploy/sql/<nome>.sql` para cada `server/migrations/NNNN_*.ts`. O segundo exige que cada exceção do mapa `SEM_SQL_DE_IMPLANTACAO` (vazio) aponte uma migração que existe e traga um motivo. O terceiro exige que o `consolidado.sql` registre todas as migrações com a mesma linha que `scripts/gerar-sql-migracoes.mjs` escreve no `bloco()`: `INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('<nome>', now());`. A comparação usa o nome exato entre aspas, nunca um prefixo: `0045_x` não passa por `0045_bm_nomes_times`.
- **Pega a falta da E1.43.** Reproduzi as duas checagens com `git ls-tree` e `git show` no commit `4340413dd`, de antes do SQL da 0045. Elas acusam `falta sql: 0045_bm_nomes_times` e `falta registro: 0045_bm_nomes_times`. No `ac407bf9` não acusam nada.
- **A 0043 vaga não quebra o teste.** `nomes` sai das chaves de `MIGRACOES`, ou seja, dos arquivos existentes; o teste `nomes NNNN_descricao` já confere que `arquivosDeMigracao()` é igual a `nomes`. O novo `describe` percorre nomes, nunca uma faixa de números. Por isso a 0043, que não tem `.ts`, não entra na conta. Há 44 migrações e todas têm `.sql`.
- **Escopo.** O teste não toca no gerador, no `deploy/sql` nem nas migrações. Também não muda nenhuma regra inviolável do `CLAUDE.md`. Não há segredo nem dado de pessoa.
- **Árvore.** Durante a leitura, o `consolidado.sql` estava alterado na worktree, com `'0045_x'` no lugar da 0045. É o mutante do QA, que corre em paralelo e já foi revertido. Ele não faz parte do commit revisado.
- **Suíte.** Não rodei a suíte (o brief proíbe `pnpm`). Ela fica para o CI do PR.

## Achados

- A1 (recomendado) server/tests/migracoes.estatico.test.ts:65 · Só confere se o `.sql` de cada migração existe. Um `.sql` velho ou truncado, sem a linha `pgmigrations` do próprio nome, ainda passa. Sugestão: exigir que `deploy/sql/<n>.sql` contenha `VALUES ('<n>', now())`. O custo é igual ao do teste do consolidado.
- A2 (recomendado) server/tests/migracoes.estatico.test.ts:76 · A asserção sobre a `ultima` já está contida em `naoRegistradas`, na linha 78. Ela só repete a checagem com outra mensagem; pode sair, ou ficar como diagnóstico, se o autor preferir.
