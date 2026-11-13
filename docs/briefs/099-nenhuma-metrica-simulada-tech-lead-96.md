Agente destino: forge:tech-lead
Pedido: 099-nenhuma-metrica-simulada
Tipo: review
Branch: feature/099-k308-d7-528   Base: develop   Base-sha: e5092e05d1c63bdc75d4308683a8f4e73b4a3931
Etapa: review   Cobre: E3.164
Revisar-sha: 58f4f927ef812766513049a4f25b4e24056ac4a8

## Objetivo
Code review do K-308 do pedido 099 (Decisão 25 = 25a): etapas sintéticas D-7 do Acelerato com o dia útil de 8 h 48, projetor que escolhe o calendário pelo critério 099:D-7-528, comando ac:reprojetar-etapas e versão nova do critério, pelo item 7 da ADR 0027 revista.

## Entregar
- "E3.164 (tech…" (E3.164)
- (E3.164) Review do diff de feature/099-k308-d7-528 contra a develop (head 58f4f927; commits 4a72bd67 e 58f4f927). Confira contra a ADR 0027 itens 7 e 7.8; avalie a exceção de fronteira em server/tests/acelerato-estatico.test.ts (projetor.ts e reprojecao-etapas.ts importam ../referencia/; ADR 0013 §9) e a suposição do autor (turnos vazios na referência valem como TURNOS_SUSTENTACAO): se for regra de negócio, diga que vira pergunta ao dono. Nenhum cálculo de tempo fora da biblioteca compartilhada (T2.5); histórico nunca sobrescrito fora do que a ADR permite. O lint-alterados desta branch não cobre server/ (K-317): use o lint do CI do head (gh run list --commit) ou pnpm run lint. Worktree em disco /home/rodrigoisensee/MetricasDSPD-052g; parecer em docs/reviews/ conforme o forge-check, commit só do seu parecer (o security-engineer escreve em docs/security/ em paralelo sem commit) e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-k308-d7-528, sem -u nem force, git fora do sandbox, host github.com. Não abra PR. Um comando pesado por vez na máquina (antes: pgrep -a node | grep -E 'eslint|vitest|tsc|playwright'; espere se houver de outra worktree); vitest com --maxWorkers=2; nada em /tmp; mais de 10 minutos, pare e relate.
- (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até dc6939ec8af562ba90e845bd719ac8a8fb701c96249824a8358b608ecdbdf2c4 (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0026, ADR 0028, ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra
- "E2.1 (react-…" · outra
- "E2.2 (softwa…" · outra
- "E2.3 (tech-l…" · outra
- "E2.4 (qa-eng…" · outra
- "E2.5 (tech-l…" · outra
- "E2.6 (react-…" · outra
- "E2.7 (tech-l…" · outra
- "E2.8 (qa-eng…" · outra
- "E2.9 (tech-l…" · outra
- "E2.10 (react…" · outra
- "E2.11 (node-…" · outra
- "E2.12 (tech-…" · outra
- "E2.13 (qa-en…" · outra
- "E2.14 (tech-…" · outra
- "E2.15 (react…" · outra
- "E2.16 (ux-de…" · outra
- "E2.17 (ux-de…" · outra
- "E2.18 (react…" · outra
- "E2.19 (ux-de…" · outra
- "E2.20 (react…" · outra
- "E2.21 (secur…" · outra
- "E2.22 (ux-de…" · outra
- "E2.23 (ux-de…" · outra
- "E2.24 (ux-de…" · outra
- "E3.1 (devops…" · outra
- "E3.2 (securi…" · outra
- "E3.3 (tech-l…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (devops…" · outra
- "E3.6 (securi…" · outra
- "E3.7 (qa-eng…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (devops…" · outra
- "E3.10 (qa-en…" · outra
- "E3.11 (qa-en…" · outra
- "E3.12 (react…" · outra
- "E3.13 (react…" · outra
- "E3.14 (react…" · outra
- "E3.15 (node-…" · outra
- "E3.16 (softw…" · outra
- "E3.17 (softw…" · outra
- "E3.18 (react…" · outra
- "E3.19 (node-…" · outra
- "E3.20 (node-…" · outra
- "E3.21 (softw…" · outra
- "E3.22 (qa-en…" · outra
- "E3.23 (softw…" · outra
- "E3.24 (devop…" · outra
- "E3.25 (node-…" · outra
- "E3.26 (ux-de…" · outra
- "E3.27 (tech-…" · outra
- "E3.28 (tech-…" · outra
- "E3.29 (tech-…" · outra
- "E3.30 (qa-en…" · outra
- "E3.31 (secur…" · outra
- "E3.32 (node-…" · outra
- "E3.33 (node-…" · outra
- "E3.34 (qa-en…" · outra
- "E3.35 (tech-…" · outra
- "E3.36 (secur…" · outra
- "E3.37 (tech-…" · outra
- "E3.38 (qa-en…" · outra
- "E3.39 (secur…" · outra
- "E3.40 (tech-…" · outra
- "E3.41 (qa-en…" · outra
- "E3.42 (tech-…" · outra
- "E3.43 (node-…" · outra
- "E3.44 (tech-…" · outra
- "E3.45 (qa-en…" · outra
- "E3.46 (react…" · outra
- "E3.47 (tech-…" · outra
- "E3.48 (qa-en…" · outra
- "E3.49 (tech-…" · outra
- "E3.50 (node-…" · outra
- "E3.51 (tech-…" · outra
- "E3.52 (node-…" · outra
- "E3.53 (tech-…" · outra
- "E3.54 (qa-en…" · outra
- "E3.55 (tech-…" · outra
- "E3.56 (softw…" · outra
- "E3.57 (node-…" · outra
- "E3.58 (node-…" · outra
- "E3.59 (react…" · outra
- "E3.60 (node-…" · outra
- "E3.61 (node-…" · outra
- "E3.62 (node-…" · outra
- "E3.63 (tech-…" · outra
- "E3.64 (qa-en…" · outra
- "E3.65 (secur…" · outra
- "E3.66 (tech-…" · outra
- "E3.67 (tech-…" · outra
- "E3.68 (qa-en…" · outra
- "E3.69 (node-…" · outra
- "E3.70 (qa-en…" · outra
- "E3.71 (react…" · outra
- "E3.72 (node-…" · outra
- "E3.73 (tech-…" · outra
- "E3.74 (qa-en…" · outra
- "E3.75 (ux-de…" · outra
- "E3.76 (secur…" · outra
- "E3.77 (ux-de…" · outra
- "E3.78 (tech-…" · outra
- "E3.79 (qa-en…" · outra
- "E3.80 (tech-…" · outra
- "E3.81 (qa-en…" · outra
- "E3.82 (react…" · outra
- "E3.83 (tech-…" · outra
- "E3.84 (react…" · outra
- "E3.85 (tech-…" · outra
- "E3.86 (qa-en…" · outra
- "E3.87 (ux-de…" · outra
- "E3.88 (tech-…" · outra
- "E3.89 (tech-…" · outra
- "E3.90 (tech-…" · outra
- "E3.91 (qa-en…" · outra
- "E3.92 (tech-…" · outra
- "E3.93 (node-…" · outra
- "E3.94 (tech-…" · outra
- "E3.95 (qa-en…" · outra
- "E3.96 (tech-…" · outra
- "E3.97 (qa-en…" · outra
- "E3.98 (ux-de…" · outra
- "E3.99 (node-…" · outra
- "E3.100 (qa-e…" · outra
- "E3.101 (tech…" · outra
- "E3.102 (soft…" · outra
- "E3.103 (reac…" · outra
- "E3.104 (reac…" · outra
- "E3.105 (tech…" · outra
- "E3.106 (qa-e…" · outra
- "E3.107 (tech…" · outra
- "E3.108 (qa-e…" · outra
- "E3.109 (assi…" · outra
- "E3.110 (agil…" · outra
- "E3.111 (node…" · outra
- "E3.112 (node…" · outra
- "E3.113 (reac…" · outra
- "E3.114 (tech…" · outra
- "E3.115 (qa-e…" · outra
- "E3.116 (tech…" · outra
- "E3.117 (qa-e…" · outra
- "E3.118 (secu…" · outra
- "E3.119 (tech…" · outra
- "E3.120 (qa-e…" · outra
- "E3.121 (secu…" · outra
- "E3.122 (tech…" · outra
- "E3.123 (tech…" · outra
- "E3.124 (node…" · outra
- "E3.125 (tech…" · outra
- "E3.126 (qa-e…" · outra
- "E3.127 (reac…" · outra
- "E3.128 (tech…" · outra
- "E3.129 (tech…" · outra
- "E3.130 (qa-e…" · outra
- "E3.131 (tech…" · outra
- "E3.132 (qa-e…" · outra
- "E3.133 (reac…" · outra
- "E3.134 (tech…" · outra
- "E3.135 (qa-e…" · outra
- "E3.136 (node…" · outra
- "E3.137 (node…" · outra
- "E3.138 (node…" · outra
- "E3.139 (reac…" · outra
- "E3.140 (soft…" · outra
- "E3.141 (tech…" · outra
- "E3.142 (secu…" · outra
- "E3.143 (qa-e…" · outra
- "E3.144 (tech…" · outra
- "E3.145 (secu…" · outra
- "E3.146 (qa-e…" · outra
- "E3.147 (tech…" · outra
- "E3.148 (secu…" · outra
- "E3.149 (qa-e…" · outra
- "E3.150 (tech…" · outra
- "E3.151 (qa-e…" · outra
- "E3.153 (reac…" · outra
- "E3.154 (tech…" · outra
- "E3.155 (tech…" · outra
- "E3.156 (tech…" · outra
- "E3.157 (node…" · outra
- "E3.158 (tech…" · outra
- "E3.159 (qa-e…" · outra
- "E3.160 (tech…" · outra
- "E3.161 (secu…" · outra
- "E3.162 (qa-e…" · outra
- "E3.163 (node…" · outra
- "E3.165 (secu…" · outra
- "E3.166 (qa-e…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-k308-d7-528` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
