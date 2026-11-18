Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.4

## Objetivo
ADR da biblioteca publicada no registry do GitDev.

## Entregar
- "E2.4 (software-architect): ADR da biblioteca publicada no registry npm do GitDev (P-110-2 = A), como proposta, reabrindo a ADR 0011 (TS-fonte sem build), com o plano do empacotamento em JS e .d.ts dos três pacotes na mesma versão." (E2.4)
- (E2.4, E2) (E1) nada aqui. (E2) O dono decidiu P-110-2 = A (pedido 110): contratos, metricas e mock vão ao front-end como pacotes publicados no registry npm do GitDev a partir do back-end, os três na mesma versão; e P-110-7 = A (testes e2e da API no front com Testcontainers). Grave docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md com status proposta: contexto (docs/architecture/110-divisao-repositorios.md), decisão, o que ela reabre da ADR 0011 (TS-fonte sem build) e como preserva a regra do CLAUDE.md de que todo cálculo passa pela biblioteca única, o empacotamento (JS e .d.ts, exports, versão única, quem publica e quando), o contrato da API dentro do pacote, o uso do Testcontainers nos e2e do front, riscos, reversão e o que fica para o DevOps da Unifique (registry, token de publicação no cofre). Não edite ADRs existentes. As ADRs 0031 e 0032 estão reservadas pelo 098 e a 0033 é a do runtime: use 0034. Write, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/adr/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até f3851396eecfad96e8e2687294e154f59b912d74b21dd15a1581fe02391fc955 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md`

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
