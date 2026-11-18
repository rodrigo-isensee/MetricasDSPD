Agente destino: forge:security-engineer
Pedido: 107-ci-sem-gasto
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.25

## Objetivo
Repositório público com runner próprio: decidir o que fica.

## Entregar
- "E1.25 (security-engineer): o dono tornou o repositório público (18/11 manhã); decidir se as vagas próprias continuam (fork PR em runner próprio) ou se o CI volta ao ubuntu-latest, grátis em repositório público." (E1.25)
- (E1.25, E8) (E1) (E2) (E3) (E4) (E5) (E6) (E7) nada aqui. (E8) O dono tornou o repositório público de novo. Com base em docs/security/107-runner-proprio.md, docs/devops/107-runner-v2.md e na origin/develop (.github/workflows/ci.yml e homolog.yml, runs-on self-hosted, só leitura), escreva numa seção nova de docs/security/107-runner-proprio.md: o risco de PR de fork e de pull_request_target nas vagas próprias com o repositório público; se as defesas atuais (JIT efêmero, cap-drop, rede metricas-ci, sem segredos no job) bastam com a aprovação obrigatória para colaboradores externos, ou se o CI deve voltar ao ubuntu-latest, agora grátis; o que o dono deve conferir nas configurações (Actions, forks, segredos, histórico do git sem .env); e a recomendação, com o motivo. Write, só leitura no resto, sem docker, sem dangerouslyDisableSandbox, sem ler token nem .env. Sem commit.
- arquivos: docs/security/

## Ler
- comece por `forge-check proximo 107-ci-sem-gasto` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/107-ci-sem-gasto.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 107-ci-sem-gasto até b00391c42aa8c8c08154f9c387d7619b48b9f53427c820f97eb22ec3bb1a7d1f (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/107-ci-sem-gasto.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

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
- "E1.24"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/107-runner-proprio.md`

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
