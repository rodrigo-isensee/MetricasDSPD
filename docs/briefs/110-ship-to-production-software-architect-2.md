Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.3

## Objetivo
ADR do runtime em Kubernetes do DevOps da Unifique.

## Entregar
- "E2.3 (software-architect): ADR nova do runtime em Kubernetes (P-110-1 = A), como proposta, com o que ela substitui nas ADRs 0010, 0013, 0014 e 0018 e no pedido 105 (VM, K-340)." (E2.3)
- (E2.3, E2) (E1) nada aqui. (E2) O dono decidiu (P-110-1 = A, pedido 110) que homologação e produção rodam no Kubernetes do DevOps da Unifique; a VM, o Compose de produção e o K-340 se encerram. Grave docs/architecture/adr/0031-runtime-kubernetes-devops-unifique.md com status proposta: contexto (triagem e plano em docs/devops/110-*.md), decisão, o que fica com a aplicação e o que é do DevOps da Unifique (regras R01 a R10 e GR01 da skill ship-to-production em /home/rodrigoisensee/claude-dev/packages/claude-dev/skills/ship-to-production/SKILL.md, só leitura, sem copiar), consequências, e a lista exata do que ela substitui nas ADRs 0010, 0013, 0014 e 0018 e no pedido 105 (VM, K-340), sem editar essas ADRs. Confira na origin/develop (git show, só leitura) que 0031 está livre. Write, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/adr/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 5076317992b558d3a50d8baa5f1485c5abfa49e0e1bc41a62fe0008ebb6acac4 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/adr/0031-runtime-kubernetes-devops-unifique.md`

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
