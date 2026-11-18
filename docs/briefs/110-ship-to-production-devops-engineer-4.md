Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.19

## Objetivo
Normalizar o projeto no GitDev.

## Entregar
- "E2.19 (devops-engineer): normalização do GitDev: inventário de tudo no repositório que depende do GitHub (.github, gh nos scripts, hooks, docs, CLAUDE.md, fila de merge) e proposta do que muda; lista das configurações do projeto no GitDev (branch padrão, branches protegidas, regras de MR, rótulos) para o dono ou o assistente aplicar; sem escrever pipeline (é do DevOps da Unifique)." (E2.19)
- (E2.19, E2) (E1) nada aqui. (E2) O dono decidiu que o GitDev (ssh://git@gitdev02.redeunifique.com.br:2244/protheus/metricas-dspd.git, porta 2244) é o único lugar de trabalho, com o GitHub só para leitura. Grave docs/devops/110-gitdev-normalizar.md com: (1) inventário, por arquivo:linha na origin/develop (git grep, só leitura), de tudo que depende do GitHub: .github/ (workflows, dependabot, actions, CODEOWNERS), uso de gh e de api.github.com em scripts e tools, .githooks/pre-push, docs de engenharia e o CLAUDE.md (fluxo de PR, proteção, homolog-aprovada), e o que cada um vira no GitDev (remover, adaptar, ou esperar o pipeline do DevOps); (2) a lista exata das configurações do projeto no GitDev para o dono ou o assistente aplicar: branch padrão develop, branches protegidas develop, homolog e main com merge só por MR e pipeline verde, só o dono mescla na main, squash nas MR para develop e merge commit de homolog para main, rótulos usados (afrouxa-regra e outros), e o que exige o pipeline existir; (3) a ordem dos lotes de mudança no repositório. Não escreva .gitlab-ci.yml (GR01 da skill ship-to-production: o pipeline é do DevOps da Unifique) e não edite o CLAUDE.md (só propor o texto). Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até fc511f006ce69d37a9823fe85c575cc838506e46468e8ba2c1184e44fd3f19a5 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-gitdev-normalizar.md`

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
