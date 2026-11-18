Agente destino: forge:devops-engineer
Pedido: 107-ci-sem-gasto
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.24

## Objetivo
K-418: diagnóstico e proposta para o e2e sensível à carga das vagas próprias.

## Entregar
- "E1.24 (devops-engineer): K-418, diagnóstico e proposta para o SIS-INV-03 e o IF-I05 sensíveis à carga das vagas (só leitura e parecer)." (E1.24)
- (E1.24, E8) (E1) (E2) (E3) (E4) (E5) (E6) (E7) nada aqui. (E8) Leia /home/rodrigoisensee/pedidos-assistente/fila314-ASSISTENTE-551-status.txt, o log ~/.metricas-runner-prova/551-e2e2-ac35e6ce.log e, na origin/develop (git show, só leitura), e2e/tests/intensivo-sistemico.spec.ts (SIS-INV-03, linha 329, helper prontos() linha 33), e2e/tests/intensivo-filtros.spec.ts (IF-I05, linha 615), o playwright.config e o job e2e de .github/workflows/ci.yml. Grave numa seção nova de docs/devops/107-runner-v2.md: a causa (tempo de parede fixo sob carga, CPU 6x lenta), e a menor correção sem afrouxar o teste (espera por estado em vez de tempo, timeout por projeto, workers por shard, mais shards ou vaga única), com o efeito esperado no tempo do CI e o que pede review e segurança. Edit, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 107-ci-sem-gasto` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/107-ci-sem-gasto.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 107-ci-sem-gasto até f33c38fa281da081b952b03e3de26e1e59361384adf8f3502e0062000f8bd53a (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/107-ci-sem-gasto.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.5"
- "E1.6"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"
- "E1.12"
- "E1.13"
- "E1.14"
- "E1.15"
- "E1.16"
- "E1.17"
- "E1.18"
- "E1.19"
- "E1.20"
- "E1.21"
- "E1.22"
- "E1.23"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/107-runner-v2.md`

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
