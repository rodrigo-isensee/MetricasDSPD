---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: test/110-k429-versao-unica
commit: 819c409c7213fde3ee2c85daa6faf5d65574e8e3
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: teste de versão única dos pacotes (pedido 110, K-429, E2.222)

Review independente: esta instância não escreveu a mudança. Lido `git diff 370c19f9..ea7314ee`, só leitura, na worktree `110-k429`: um commit (`ea7314ee` test), um arquivo novo, `packages/metricas/src/versao-unica.test.ts` (+33). A referência é a ADR 0034, item 4 (`docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md:28`): "Um teste do `pronto` do back-end confere que as três versões são iguais (oráculo: o teste falha com versões diferentes)".

## Parecer
**Aprovado.** O teste cumpre o oráculo da ADR: ele lê `version` de `contratos`, `metricas` e `mock`, toma a versão da maioria e falha listando `pacote@versão` de cada divergente. O mutante do autor (mock em outra versão, cai nomeando `mock`) prova o ramo de falha. Hoje os três estão em `0.1.0` (`packages/*/package.json:3`).

- **Lugar:** é o certo. `packages/metricas/vitest.config.ts` inclui `src/**/*.test.ts`. O `pronto` da raiz roda `pnpm -r --if-present run pronto`, e o de `metricas` roda `typecheck && cobertura` (`vitest run --coverage`). No CI, o `ci.yml:54` roda `pnpm run cobertura` (`pnpm -r ... cobertura`), que também passa por ele. Assim, o teste roda no `pronto` do back-end e no CI do PR, como a ADR pede. Um teste de raiz em shell (`test:trava`) também serviria. Só que ele traria mais um mecanismo para um caso que o Vitest do pacote que dá nome à biblioteca já cobre, e `metricas` é o pacote que mais muda e que a ADR manda subir junto.
- **Cobertura:** o teste fica fora dela, e de forma correta. O `coverage.exclude` tira `src/**/*.test.{ts,tsx}`, como faz com todo teste. O arquivo não tem código de produção, então nada do limite de 100% deixa de ser medido. O que se prova é o comportamento (passa com versões iguais, falha com uma diferente), e não linhas.
- **Variável `VERSAO_UNICA_RAIZ`:** não é necessária e pode sair (A1). Ela existe só para o mutante apontar o teste para uma cópia. Nenhum script a define (`grep` no repositório só a acha no próprio teste), e, se ficar definida no ambiente, o teste confere outra árvore e passa sem aviso. A prova do ramo de falha fica melhor dentro da suíte: extrair a comparação para uma função local (`divergentes(versoes)`) e testá-la com um objeto fixo (`{contratos:'1.0.0', metricas:'1.0.0', mock:'1.1.0'}` espera `['mock@1.1.0']`). Assim o mutante deixa de depender de cópia e variável e fica provado em todo run.
- **Borda:** `String(pkg.version)` transforma a ausência de `version` em `"undefined"`. Se os três perderem o campo, o teste passa (A2). A ADR 0034, item 3, exige `version` no `package.json` publicado.
- **Convenção:** `__dirname` em teste ESM segue o padrão já usado no pacote (`fase2.regras.test.ts`, `qa011-fase1.test.ts` e outros). O Vitest o fornece.
- **Tamanho e commit:** 33 linhas, todas de teste, um comportamento só, dentro do H1. A mensagem segue Conventional Commits em português.
- **Ferramenta e suíte:** não rodei a suíte nem o teste, por restrição do brief (sem pnpm). Cito o PQ do autor: teste rc 0 e o mutante caindo e nomeando `mock`. A suíte completa fica com o CI do PR, e ainda não há PR. `forge-check docs` foi citado no relatório.

## Revalidação (delta ea7314ee..819c409c)
Lido só `forge-check parecer delta docs/reviews/110-k429-versao-unica.md`: domínio código e testes, um arquivo no domínio (`packages/metricas/src/versao-unica.test.ts`), commit `819c409c` (test). **Aprovado no head `819c409c`.**

- A1 da rodada anterior (recomendado; `VERSAO_UNICA_RAIZ` desviava o teste para outra árvore) está resolvido. A variável saiu, e `RAIZ` agora é fixa em `resolve(__dirname, '../../..')`. A comparação foi para `divergentes(versoes)`, testada com objetos fixos: versões iguais dão `[]` e o mock divergente dá `['mock@1.1.0']`. O ramo de falha fica provado em todo run, sem cópia nem variável.
- A2 da rodada anterior (recomendado; `String(pkg.version)` virava `"undefined"`) está resolvido. `versaoDe(pacote, pkg)` falha com `pacote sem campo version: <pacote>` quando `version` não é string ou está vazia. O teste cobre os dois casos (`{}` e `{ version: '' }`) e o caminho feliz. O teste real passa cada `package.json` por `versaoDe`, então se os três perderem o campo o teste não passa mais.
- Fica no escopo: o diff é só de teste e não toca código de produção, script nem configuração. A mensagem do commit segue Conventional Commits em português.
- Suíte: não rodei, por restrição do brief (sem pnpm). Cito o PQ do autor: 5 testes verdes. A suíte completa fica com o CI do PR, e ainda não há PR.
