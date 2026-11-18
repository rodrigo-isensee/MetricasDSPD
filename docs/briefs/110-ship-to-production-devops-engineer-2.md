Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.1

## Objetivo
Plano de tudo o que falta para o padrão de produção do DevOps da Unifique.

## Entregar
- "E2.1 (devops-engineer): plano completo das 9 dimensões em docs/devops/110-plano.md: nível 2 de cada uma, o que muda, quem faz (time, dono ou DevOps da Unifique), ordem, custo e o que conflita com ADR e decisões já registradas." (E2.1)
- (E2.1, E2) (E1) nada aqui. (E2) A partir de docs/devops/110-ship-to-production-triagem.md e da skill /home/rodrigoisensee/claude-dev/packages/claude-dev/skills/ship-to-production (SKILL.md, reference/*.md e reference/stacks/node.md, só leitura; não copie para o projeto), faça o nível 2 de cada uma das 9 dimensões sobre a origin/develop (git show e git grep, só leitura) e grave docs/devops/110-plano.md em pt-BR: por dimensão, o que o repositório faz hoje (com arquivo:linha), o que a aplicação deve fazer, a mudança concreta (arquivos e resumo do diff, sem aplicar), quem faz (time, dono ou DevOps da Unifique), dependências, ordem em lotes por arquivo, custo e risco, e o que conflita com ADRs, o CLAUDE.md ou decisões já registradas (VM, GitHub, homolog local). Feche com três listas: o que o time faz já, o que o dono decide ou faz, o que é do DevOps da Unifique (manifestos, pipeline, ficha, chamado). Respeite os guardrails da skill (GR01 a GR06). Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-plano.md`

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
