Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/110-adr-apontamento-hosts   Base: develop   Base-sha: 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a
Etapa: codigo   Cobre: E2.74

## Objetivo
As ADRs passam a dizer que a aba Apontamento aceita os nomes oficiais de cada ambiente (P-110-27).

## Entregar
- "E2.74 (software-architect): revisão da ADR 0020 rev. 4 (R4-5) e da ADR 0018 (D-1) para a P-110-27." (E2.74)
- (E2.74, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-adr-hosts (branch docs/110-adr-apontamento-hosts, head 709e15e2), só com Edit/Write: revise a ADR 0020 (revisão 4, item R4-5, lista fechada de Host e Origin contra DNS rebinding) e a ADR 0018 (D-1, loopback até o SSO) em docs/architecture/adr/ para a decisão P-110-27 = A: além de localhost, 127.0.0.1, ::1 e APONTAMENTO_REDE_LOCAL, a aba aceita os nomes da variável APONTAMENTO_HOSTS, cadastrada por ambiente e lida em runtime, com comparação exata (sem sufixo nem curinga) para Host e Origin; o proxy do DevOps repassa o Host original; sem login por enquanto, só rede interna (P-110-14); nomes de pessoa seguem desligados em produção. Registre como nova revisão datada, com o porquê (421 em homologação no cluster) e o risco residual (sem SSO, quem está na rede interna vê a aba), sem apagar o histórico. O código está sendo feito em paralelo na branch feature/110-apontamento-hosts; não toque em server/. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/adr/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 807419bc3c6d55f0af17892d6f9922bc553e3f44490809e7ec73570f92295b06 (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033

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
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"
- "E2.56"
- "E2.57"
- "E2.58"
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"
- "E2.65"
- "E2.66"
- "E2.67"
- "E2.68"
- "E2.69"
- "E2.70"
- "E2.71"
- "E2.72"
- "E2.73"
- "E2.75"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/110-adr-apontamento-hosts` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch docs/110-adr-apontamento-hosts --base develop --base-sha 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a --etapa codigo` · espera: rc=0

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
