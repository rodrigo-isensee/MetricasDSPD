---
tipo: revisao-seguranca
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/115-b1a-meses-parciais
commit: 7aa32c84b4575b7bfab8727f967196ff51439bfc
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-27
---
# Review de segurança: 118-varredura-de-sentido (B1a do 115, meses parciais, K-656, E6.529)

Escopo: diff `origin/develop` (`3edf930f6`) `..7aa32c84b` (34 arquivos; a develop já está contida no head). Gatilhos: manifesto dos pacotes (`package.json`, `packages/contratos/package.json`, `packages/metricas/package.json`, `packages/mock/package.json`, `e2e/package.json`, `server/package.json`), acusado pelo `forge-check classe` sobre o merge.

## Resumo
O gatilho de manifesto é efeito do merge da develop, não mudança da branch: contra a develop atual, `git diff origin/develop HEAD -- '*package.json' pnpm-lock.yaml` é vazio. As linhas que o merge trouxe aos manifestos (versão 0.8.0 -> 0.11.0 nos três pacotes, scripts `hash-base`/`fronteiras` em `e2e/package.json`, `fronteiras.test.sh` no `test:trava`, uma linha em `server/package.json`) são idênticas às da develop e já passaram pelos portões dela. Nenhuma dependência nova ou trocada, lockfile intocado.

O resto do delta é cálculo puro na biblioteca compartilhada: `packages/metricas/src/core/series.ts:63-79` (`mesesEntre` corta o primeiro e o último mês no período; laço termina porque `m` avança um mês por volta) e o campo interno `parcial` em `Balde`, que não entra no pacote de contratos; `packages/metricas/src/core/criterios.ts:807-835` soma a versão `criterio-2026-11-26-meses-parciais` a `VERSOES_DA_BIBLIOTECA` (`:894`), sem sobrescrever histórico. Sem SQL, sem rota, sem coluna ou dado de pessoa, sem credencial nem `process.env`; o restante são testes, contratos de métrica em `docs/contratos/metricas/`, changelog e pareceres. As fontes seguem separadas (a lista `afeta` só nomeia métricas; o cálculo de cada uma não muda de contexto).

## Achados

## Sondas

## Detalhe dos achados
Sem achado de segurança. Varredura: `gitleaks git --redact --log-opts=origin/develop..HEAD` em 5 commits, sem vazamento. Suíte: não rodada aqui (teste leve só, ordem do dono de 27/11); vale o CI da branch e os pareceres de review e QA do `f8dca778b`, revalidados no merge pelo autor.
