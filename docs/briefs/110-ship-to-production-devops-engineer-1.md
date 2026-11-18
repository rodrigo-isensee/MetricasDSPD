Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.1

## Objetivo
Triagem nível 1 da skill ship-to-production do claude-dev sobre o MetricasDSPD.

## Entregar
- "E1.1 (devops-engineer): triagem nível 1, só leitura, em docs/devops/110-ship-to-production-triagem.md." (E1.1)
- (E1.1, E1) Leia /home/rodrigoisensee/claude-dev/packages/claude-dev/skills/ship-to-production/SKILL.md e siga só o Level 1 (Triage, read-only), carregando reference/anti-patterns.md e reference/stacks/node.md da mesma pasta, sobre o repositório principal na origin/develop (git show e git grep, só leitura). Liste os deployables (server, web, coletores, jobs), confira git remote, cruze os .env*.example com as leituras de variável no código (se a leitura dos .example for bloqueada pela proteção, aplique o HA04 da skill: não contorne, marque Config e segredos como ⚠️ e diga isso). Grave docs/devops/110-ship-to-production-triagem.md em pt-BR com a tabela Dimensão, Status, Evidência (arquivo:linha), O que a aplicação deve fazer, para as 9 dimensões, e no fim a pergunta do GATE (por qual dimensão começar, na ordem sugerida). Não abra .env com valores reais, não copie a skill, não edite código, não rode pnpm nem docker. Write, git só leitura, sem commit, sem dangerouslyDisableSandbox. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- (o pedido não tem outra etapa)

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-ship-to-production-triagem.md`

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
