Agente destino: forge:qa-engineer
Pedido: 052-integracao-businessmap
Tipo: codigo
Branch: fix/k191-e2e-target-size   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E2.147

## Objetivo
Um teste de ponta a ponta do Operacional falha às vezes sem motivo no critério de tamanho de alvo de toque (acessibilidade). Descobrir se é a tela ou o teste, e acabar com a instabilidade sem afrouxar a regra.

## Entregar
- "E2.147 (qa-engineer): K-191, e2e L3-01 (operacional-lote3.spec.ts) instável no axe target-size em leia-junto-o15: reproduzir, dizer se é layout ou teste e corrigir o teste (ou passar o layout ao react-frontend), na branch fix/k191-e2e-target-size." (E2.147)
- (E2.147, E4) K-191, teste do painel operacional (E4). (E3), (E5) e (E6) nada aqui: outras etapas. Na worktree /home/rodrigoisensee/MetricasDSPD-052g, branch fix/k191-e2e-target-size (da develop atual, só local). O e2e L3-01 (e2e/tests/operacional-lote3.spec.ts, perto da linha 22) falhou no axe target-size no alvo leia-junto-o15 no PR 180 e passou no rerun (run 41210173397). Reproduza contra o preview do mock, várias vezes e com viewport e carga diferentes (um spec só, com --repeat-each; Playwright do e2e; comando pesado: antes, confira FORA do sandbox com ps -eo pid,etime,cmd e espere se houver vitest, eslint, tsc ou playwright de outro agente). Diga se é layout (o alvo fica menor que 24x24 ou encostado em outro em algum momento, por exemplo durante animação ou antes da fonte carregar) ou teste (o axe roda antes do estado final). Se for teste, corrija esperando o estado final, sem desligar a regra target-size nem aumentar timeout à toa. Se for layout, não mexa no componente: descreva a causa com evidência para virar cartão do react-frontend. Banco local proibido. Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k191-e2e-target-size). Não abra PR. Nada em /tmp fora do scratchpad.
- arquivos: e2e/tests/

## Ler
- comece por `forge-check proximo 052-integracao-businessmap` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/052-integracao-businessmap.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 052-integracao-businessmap até 0000ac52d265b4db3a5e7e8d547d5db6667dc859fd99c7ef9c45cc272a8156ab (84 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/052-integracao-businessmap.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0022, ADR 0016, ADR 0015, ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.0 (tech-l…" · outra
- "E1.1 (softwa…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (ux-des…" · outra
- "E1.4 (dono…" · outra
- "E1.5 (tech-l…" · outra
- "E1.6 (softwa…" · outra
- "E1.7 (securi…" · outra
- "E1.8 (ux-des…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (softwa…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (softwa…" · outra
- "E1.13 (tech-l…" · outra
- "E1.14 (tech-l…" · outra
- "E1.15 (node-b…" · outra
- "E1.16 (securi…" · outra
- "E1.17 (tech-l…" · outra
- "E1.18 (qa-eng…" · outra
- "E1.19 (tech-l…" · outra
- "E1.20 (dono…" · outra
- "E1.21 (softwa…" · outra
- "E1.22 (softwa…" · outra
- "E1.23 (dono…" · outra
- "E1.24 (tech-l…" · outra
- "E1.25 (qa-eng…" · outra
- "E1.26 (tech-l…" · outra
- "E1.27 (softwa…" · outra
- "E1.28 (softwa…" · outra
- "E1.29 (tech-l…" · outra
- "E2.1 (tech-l…" · outra
- "E2.2 (node-b…" · outra
- "E2.3 (securi…" · outra
- "E2.4 (tech-l…" · outra
- "E2.5 (qa-eng…" · outra
- "E2.6 (tech-l…" · outra
- "E2.7 (node-b…" · outra
- "E2.8 (securi…" · outra
- "E2.9 (tech-l…" · outra
- "E2.10 (tech-l…" · outra
- "E2.11 (node-b…" · outra
- "E2.12 (securi…" · outra
- "E2.13 (tech-l…" · outra
- "E2.14 (qa-eng…" · outra
- "E2.15 (node-b…" · outra
- "E2.16 (securi…" · outra
- "E2.17 (tech-l…" · outra
- "E2.18 (qa-eng…" · outra
- "E2.19 (node-b…" · outra
- "E2.20 (securi…" · outra
- "E2.21 (tech-l…" · outra
- "E2.22 (qa-eng…" · outra
- "E2.23 (node-b…" · outra
- "E2.24 (node-b…" · outra
- "E2.25 (securi…" · outra
- "E2.26 (tech-l…" · outra
- "E2.27 (qa-eng…" · outra
- "E2.28 (node-b…" · outra
- "E2.29 (qa-eng…" · outra
- "E2.30 (tech-l…" · outra
- "E2.31 (tech-l…" · outra
- "E2.32 (node-b…" · outra
- "E2.33 (securi…" · outra
- "E2.34 (tech-l…" · outra
- "E2.35 (qa-eng…" · outra
- "E2.36 (tech-l…" · outra
- "E2.37 (node-b…" · outra
- "E2.38 (securi…" · outra
- "E2.39 (tech-l…" · outra
- "E2.40 (node-b…" · outra
- "E2.41 (qa-eng…" · outra
- "E2.42 (securi…" · outra
- "E2.43 (tech-l…" · outra
- "E2.44 (tech-l…" · outra
- "E2.45 (node-b…" · outra
- "E2.46 (node-b…" · outra
- "E2.47 (securi…" · outra
- "E2.48 (tech-l…" · outra
- "E2.49 (qa-eng…" · outra
- "E2.50 (tech-l…" · outra
- "E2.51 (node-b…" · outra
- "E2.52 (softwa…" · outra
- "E2.53 (tech-l…" · outra
- "E2.54 (securi…" · outra
- "E2.55 (tech-l…" · outra
- "E2.56 (node-b…" · outra
- "E2.57 (qa-eng…" · outra
- "E2.58 (dono o…" · outra
- "E2.59 (tech-l…" · outra
- "E2.60 (securi…" · outra
- "E2.61 (qa-eng…" · outra
- "E2.62 (tech-l…" · outra
- "E2.63 (node-b…" · outra
- "E2.64 (tech-l…" · outra
- "E2.65 (securi…" · outra
- "E2.66 (tech-l…" · outra
- "E2.67 (softwa…" · outra
- "E2.68 (tech-l…" · outra
- "E2.69 (node-b…" · outra
- "E2.70 (react-…" · outra
- "E2.71 (softwa…" · outra
- "E2.72 (tech-l…" · outra
- "E2.73 (securi…" · outra
- "E2.74 (ux-des…" · outra
- "E2.75 (qa-eng…" · outra
- "E2.76 (react-…" · outra
- "E2.77 (node-b…" · outra
- "E2.78 (tech-l…" · outra
- "E2.79 (securi…" · outra
- "E2.80 (qa-eng…" · outra
- "E2.81 (tech-l…" · outra
- "E2.82 (tech-l…" · outra
- "E2.83 (node-b…" · outra
- "E2.84 (securi…" · outra
- "E2.85 (tech-l…" · outra
- "E2.86 (qa-eng…" · outra
- "E2.87 (tech-l…" · outra
- "E2.88 (qa-eng…" · outra
- "E2.90 (qa-eng…" · outra
- "E2.91 (securi…" · outra
- "E2.92 (node-b…" · outra
- "E2.93 (node-b…" · outra
- "E2.94 (node-b…" · outra
- "E2.95 (tech-l…" · outra
- "E2.96 (node-b…" · outra
- "E2.97 (tech-l…" · outra
- "E2.98 (securi…" · outra
- "E2.99 (qa-eng…" · outra
- "E2.100 (tech-l…" · outra
- "E2.101 (securi…" · outra
- "E2.102 (tech-l…" · outra
- "E2.103 (qa-eng…" · outra
- "E2.104 (tech-l…" · outra
- "E2.105 (securi…" · outra
- "E2.106 (qa-eng…" · outra
- "E2.107 (node-b…" · outra
- "E2.108 (node-b…" · outra
- "E2.109 (tech-l…" · outra
- "E2.110 (securi…" · outra
- "E2.111 (tech-l…" · outra
- "E2.112 (securi…" · outra
- "E2.113 (qa-eng…" · outra
- "E2.114 (tech-l…" · outra
- "E2.115 (node-b…" · outra
- "E2.116 (qa-eng…" · outra
- "E2.117 (node-b…" · outra
- "E2.118 (tech-l…" · outra
- "E2.119 (securi…" · outra
- "E2.120 (qa-eng…" · outra
- "E2.121 (tech-l…" · outra
- "E2.122 (tech-l…" · outra
- "E2.123 (node-b…" · outra
- "E2.124 (tech-l…" · outra
- "E2.125 (qa-eng…" · outra
- "E2.127 (node-b…" · outra
- "E2.128 (qa-eng…" · outra
- "E2.129 (qa-eng…" · outra
- "E2.130 (securi…" · outra
- "E2.131 (qa-eng…" · outra
- "E2.132 (qa-eng…" · outra
- "E2.133 (qa-eng…" · outra
- "E2.134 (securi…" · outra
- "E2.135 (node-b…" · outra
- "E2.136 (node-b…" · outra
- "E2.137 (node-b…" · outra
- "E2.138 (qa-eng…" · outra
- "E2.139 (qa-eng…" · outra
- "E2.140 (securi…" · outra
- "E2.141 (tech-l…" · outra
- "E2.142 (node-b…" · outra
- "E2.143 (qa-eng…" · outra
- "E2.144 (securi…" · outra
- "E2.145 (tech-l…" · outra
- "E2.146 (node-b…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k191-e2e-target-size` igual ao head local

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
