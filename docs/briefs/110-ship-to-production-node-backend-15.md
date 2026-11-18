Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l3-pacotes   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: codigo   Cobre: E2.53

## Objetivo
Volta 1 dos pacotes com os achados dos três portões, numa volta só.

## Entregar
- "E2.53 (node-backend): volta 1 dos pacotes com os achados dos três portões: A1 bloqueante da segurança (publishConfig.registry do GitDev nos 3 package.json, sem token), A1 bloqueante do review e A4 da segurança (roteiro sem private), A2 (path do coletor no mock), A3 da segurança (prepack com build)." (E2.53)
- (E2.53, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3 (sobre 26eb2852), só com Edit, cumpra os pareceres gravados ali: docs/security/110-l3-pacotes.md A1 bloqueante (nos 3 package.json de packages/, publishConfig.registry apontando para o registro npm do projeto no GitDev, https://gitdev02.redeunifique.com.br/api/v4/projects/protheus%2Fmetricas-dspd/packages/npm/, sem token, para que um publish nunca vá ao registro público), A3 (script prepack que roda o build antes de empacotar) e A4; docs/reviews/110-l3-pacotes.md A1 bloqueante (docs/architecture/110-prova-passo2-pacotes.md, linhas 11 e 102, deixa de dizer que o private foi mantido e passa a dizer que saiu por ordem do dono e que o registry do GitDev é o que impede o publish público) e A2 (tirar o path de metricas/coletor de packages/mock/tsconfig.build.json); e anote no roteiro que a publicação só pode ser feita com pnpm publish, nunca npm publish (A3 do QA). Não escreva a palavra coletor em nenhum package.json. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox. Sem commit.
- arquivos: packages/, docs/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 6458f9b1d511982eeb97f6375ff638fafcffb68db63142d68a7e073b3bc41f6f (13 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e packages/metricas/package.json`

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
