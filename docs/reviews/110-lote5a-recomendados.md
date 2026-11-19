---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-lote5a-recomendados
commit: 68de757e8ab8d46ae35b79a0729b4f29e5aeafc0
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Code review: recomendados do lote 5a (pedido 110, E2.193; revalidação E2.200)

## Revalidação (E2.200): delta 45aeb414..68de757e
Delta lido pela saída de `forge-check parecer delta` (domínio: `server/Dockerfile`, com `.dockerignore` e `.github/dependabot.yml`). Os pareceres de devops e de segurança no delta não são deste revisor.

- **A1 resolvido.** `server/Dockerfile:3-4` agora diz que a troca do digest é manual, pela revisão semanal (`docs/engineering/praticas.md`, seção 10.1, que existe na linha 141; a regra de dependências está na linha 116), por MR `chore/` que troca os dois `FROM` juntos. O comentário não promete mais um mecanismo que não existe no GitDev.
- **A2 acolhido.** O bloco `docker` saiu; `git diff 625b5a13 68de757e -- .github` sai vazio (0 linhas). A mudança não toca mais `.github/`.
- **A3 acolhido.** `.dockerignore:29` exclui `packages/metricas/src/businessmap/testing.ts`; a rodada anterior conferiu que só `*.test.ts` o importam.
- Código do delta: Dockerfile 2 linhas, `.dockerignore` 1, `dependabot.yml` -5. Dentro do teto H1.
- **Ferramentas:** sem pnpm nem docker (brief). O build da imagem no pipeline do MR prova que a exclusão não quebra o `--frozen-lockfile`.

**Aprovado** no `68de757e`.

## Rodada anterior (45aeb414, reprovado por A1, hoje resolvido)
Achados da rodada anterior: A1 (bloqueante, `server/Dockerfile:4`, promessa de que o Dependabot de docker propõe a troca), A2 (recomendado, bloco docker de `.github/dependabot.yml:23`), A3 (recomendado, `testing.ts` no contexto da imagem). Os três estão resolvidos acima.

- **`.dockerignore` (A3 da segurança).** O padrão antigo `packages/*/tests` não casava com nada: os testes dos pacotes ficam em `packages/*/src/**`. `packages/**/*.test.ts` cobre os 86 arquivos de teste de `contratos`, `metricas` e `mock`, e `packages/*/vitest.config.ts` cobre os 3 configs. Nenhum `COPY` do `server/Dockerfile` nomeia teste nem `vitest.config.ts`; `COPY packages` e `COPY --from=deps /repo/packages` levam só o que o contexto deixa passar. Nenhum arquivo de `packages/*/src` ou `server/src` fora dos testes importa um `*.test.ts` nem o `testing.ts`.
- **Comentário do Dockerfile (A6 do review).** Os dois `FROM` usam o mesmo digest, e a troca se faz com `imagetools inspect`. A segunda frase prometia o Dependabot, que não roda no GitDev (A1, resolvido no `68de757e`).
- **`.github/dependabot.yml` (A4 da segurança).** O Dependabot só lê o repositório do GitHub, congelado desde P-110-9, e a normalização marca o arquivo para remoção; o bloco saiu (A2).
- **Parecer de devops.** Na rodada anterior estava com `commit: 625b5a13` (a base); o delta o regrava, e a conferência dele é do devops.
