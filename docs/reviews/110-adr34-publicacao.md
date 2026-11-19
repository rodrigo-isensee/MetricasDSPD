---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-adr34-publicacao
commit: 287529251758646dfbd2b630b8205419bf07a3af
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-19
---
# Review: ADR 0034 atualizada (110-ship-to-production, E2.221)

Diff revisado: `370c19f9..28752925`, 1 arquivo (`docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md`), +7 linhas, nenhuma remoção.

## O que foi conferido
- **Só o pedido mudou.** `git diff --stat` mostra um arquivo e só inserções: o bloco "Mecanismo" e a "Exceção registrada" no item 5 (linhas 35-40) e uma linha nova em `## Leituras` (linha 119). Nenhum outro item da ADR, critério de reversão ou seção foi alterado.
- **Bate com a decisão E2.214** (Histórico do pedido, 2026-11-19 00:02): opção B; `-rc.N` no git em `develop` e `homolog` até o commit de release, que tira o sufixo; trava no `publish-homolog` contra versão sem `-rc`; job de publicação na `main`; pergunta ao dono depois da data do T15 com as duas opções e a recomendada; passo 4 do T15 (`0.2.0-rc.1` da `homolog`) sem depender do dono. Os itens 31-32 já existentes (estável da `main`, rc da `homolog`) seguem coerentes com o mecanismo.
- **Não afirma pipeline existente.** A trava e o job da `main` estão marcados como "**Pendente:** ... não existe ainda", atribuídos ao DevOps da Unifique. Conferido no repositório: o `.gitlab-ci.yml` só inclui o pipeline externo `devops/pipelines` e não há trava nem job de publicação na `main` versionados aqui; o texto não diz o contrário.
- **Exceção da 0.1.0.** `b54584d1` existe e é o merge de `feature/110-l3-pacotes` na `homolog` em 2026-11-18, como a ADR registra; a remissão à imutabilidade aponta o item 4, onde a regra está ("Versão publicada é imutável").
- **Leitura nova.** Medida observável (versão estável no registry cujo job de origem não é o da `main`), com a exceção da 0.1.0 excluída explicitamente; serve de sinal de reversão do mecanismo, coerente com `R-DECISAO`.

## Achados

## Parecer
**Aprovado.** A mudança é só de documentação, registra a decisão E2.214 sem extrapolar, marca como pendentes os dois mecanismos de pipeline que dependem do DevOps e do dono e não toca o resto da ADR. Suíte: não se aplica (sem código); `forge-check docs` rodado na worktree.
