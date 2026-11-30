---
tipo: revisao-devops
contrato: 1
pedido: 123-zerar-backlog-madrugada
branch: hotfix/123-k863-dependabot-alvo
commit: 3eb30031c76664888bb5648009f547a8e7000640
parecer: aprovado
revisor: devops-engineer
data: 2026-11-30
---

# K-863: alvo do Dependabot na main do GitHub

## Mudança
`.github/dependabot.yml`, linhas 5 e 17: `target-branch: develop` vira `target-branch: deps/dependabot` (npm e github-actions). Nenhuma outra linha muda.

## Fatos medidos (30/11)
- GitHub: `develop` na ponta e353345 (18/11), `homolog` fef14a6 (17/11), `main` 20cd842 (17/11). Nenhuma recebe código; os PRs 557 a 560 do Dependabot ficaram contra a `develop` parada e foram fechados.
- O trabalho vivo está no GitLab (`origin`): a `develop` de lá tem 908 commits que o GitHub não tem.
- O Dependabot só lê a configuração da `main` do GitHub (skill `ci-cd`).

## Proposta de branch-alvo
Nova branch `deps/dependabot` no GitHub, criada pelo dono a partir da ponta viva da `develop` (GitLab).

Motivo:
- Nenhuma branch existente do GitHub é viva. Apontar para `develop` ou `homolog` do GitHub repete o problema: o lockfile de lá tem 908 commits de atraso e os bumps nasceriam contra código que não é o de hoje.
- `homolog` ou `main` como alvo pulam degrau (`R-FLUXO`, "nada pula degrau"), e a `main` é do dono.
- Em `deps/dependabot` os PRs do robô entram sobre o lockfile atual e não tocam o fluxo. O tech-lead traz o resultado aprovado para a `develop` viva por PR comum (feature para develop, squash), de onde segue a homolog e a main. Assim nenhum degrau é pulado: a branch é uma fila de entrada da `develop`, não um degrau novo.

Ordem obrigatória: a branch `deps/dependabot` deve existir antes do merge deste PR; com `target-branch` inexistente o Dependabot reporta erro e não abre PR.

Alternativa se o dono preferir não criar branch: manter o espelho da `develop` do GitHub atualizado (push do GitLab) e deixar `target-branch: develop`. Custa um push recorrente e não muda este arquivo.

## Passos do dono
1. Criar `deps/dependabot` no GitHub a partir da ponta de `origin/develop`: `git push github origin/develop:refs/heads/deps/dependabot` (sem `--force`).
2. Revisar e mesclar o PR deste hotfix na `main` (merge commit).
3. Voltar a mudança a `homolog` e `develop`: o tech-lead abre PR de `hotfix/123-k863-dependabot-alvo` para `develop` (squash) e depois a promoção `develop` para `homolog` (merge commit) na rotina normal. No GitLab, o mesmo arquivo já difere da `main` do GitHub só nessas duas linhas; conflito esperado: nenhum.
4. Conferir na aba Insights do GitHub (Dependency graph, Dependabot) que a próxima rodada abre PR com base `deps/dependabot`.
5. Os PRs 559 e 560 (fechados) não voltam sozinhos; o Dependabot reabre os bumps na próxima janela semanal.

## Revisão do arquivo
- Sem `registries`, sem auto-merge, sem `insecure-external-code-execution`; agrupamento e janela preservados.
- YAML válido. Não há workflow tocado; `actionlint` não se aplica a esta mudança.
- `R-CONFORMIDADE`: nenhuma proteção, ruleset ou segredo alterado.
- `R-MAIN`: nenhum push na `main`; a branch é de correção e o merge é do dono.
- O arquivo é de `.github/`: avisar o tech-lead de que o rótulo `afrouxa-regra` só é necessário se o hook de catraca listar o `dependabot.yml` como protegido.

## Recomendado (cartão depois do merge)
- Limitar a janela do Dependabot a minor e patch já vale para produção; os majors seguem em cartão de migração (sem mudança aqui).

## Veredito
Aprovado. Defeito provado: nenhum. A dependência de ordem (item 1 antes do item 2) é requisito do merge, não do código.
