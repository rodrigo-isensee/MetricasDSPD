Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.39

## Objetivo
Plano do ambiente de homologação na VM provisória.

## Entregar
- "E2.39 (devops-engineer): plano do ambiente de homologação na VM provisória (P-110-13 = A): segundo ambiente ao lado da produção, alimentado pela branch homolog do GitDev; o que existe (docker-compose.homolog.yml, homolog:subir, roteiro 105) e o que falta; o passo a passo para o dono, o que é do DBA e o que o time faz." (E2.39)
- (E2.39, E2) (E1) nada aqui. (E2) O dono decidiu (P-110-13 = A, pedido 110) que a homologação roda na VM provisória como segundo ambiente ao lado da produção: outro projeto do Compose, outra porta e outro banco, alimentado pela branch homolog do GitDev (ssh://git@gitdev02.redeunifique.com.br:2244/protheus/metricas-dspd.git). Lendo a origin/develop (git show, só leitura) e os docs atuais (docs/devops/105-implantacao-vm.md, 105-roteiro-dono.md, docs/engineering/fluxo-homologacao.md, docker-compose.homolog.yml, docker-compose.prod.yml, scripts homolog:*), grave docs/devops/110-homologacao-vm.md com: o que já existe e serve; o que falta (arquivo de Compose ou variante para a VM com nome de projeto, portas, volumes e rede próprios; banco separado e papéis; arquivos /etc/metricas-dspd-hml/ de variáveis; dados: fictícios ou cópia da produção sem pessoa, e qual recomenda; coletas na homologação ou não; como a VM puxa a branch homolog do GitDev; como não colidir com a produção em porta, nome, volume e timers); o passo a passo exato para o dono rodar na VM; o que é do DBA; o que o time precisa mudar no repositório (em lotes por arquivo); riscos e como desligar. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 45d7a4cba4ab396ec0db697edb2b58a9775ab438e3c9b05a775c93438e54c0a7 (10 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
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
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-homologacao-vm.md`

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
