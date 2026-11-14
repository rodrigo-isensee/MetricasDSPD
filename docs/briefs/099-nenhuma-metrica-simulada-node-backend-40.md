Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-k314-b1   Base: develop   Base-sha: 699af53e1b686e6ce7150211292f1378f6005d71
Etapa: codigo   Cobre: E3.180

## Objetivo
K-314 B1 (servidor): cada prazo do S1 passa a ter a unidade de exibição do PROC (min, h ou dia), gravada sem sobrescrever o histórico, pelo plano técnico aprovado, como o dono decidiu na Q-099-11.

## Entregar
- "E3.180 (node…" (E3.180)
- (E3.180) Na worktree /home/rodrigoisensee/MetricasDSPD-052b (branch feature/099-k314-b1, em 699af53e; três rascunhos antigos do 060 sem rastreio ficam fora do commit): git fetch origin e git merge origin/develop (merge, sem rebase). Implemente o B1 do plano docs/architecture/features/099-k314-unidade-exibicao.md (no PR 400; leia pela branch origin/docs/099-k314-unidade-exibicao se ainda não estiver na develop) e o parecer de review dele (docs/reviews/099-k314-unidade-exibicao.md na mesma branch): migração 0037 (confira de novo que o número está livre na develop e nas branches abertas) com exibir_pa e exibir_r nulos nas linhas antigas e os CHECK; carregador do ac:ref-sync que tira a unidade do texto_proc por expressão fechada, confere a quantidade e recusa o arquivo inteiro; mudar só a unidade fecha e abre vigência, sem UPDATE e sem versão de critério; leitura; biblioteca só repassando a unidade (cálculo em horas, T2.5); contrato do S1 com exibirEm aditivo; OpenAPI, snapshot e data-model; teste dos alvos do mock contra o arquivo. Testes .pg rodam na CI. Antes do push: format:check, lint-alterados, typecheck-alterados e a cobertura do server com --maxWorkers=2, um por vez. Commit e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-k314-b1). Um pesado por vez na máquina (pgrep -a node), nada em /tmp, mais de 10 minutos num comando pare e relate.
- (E4) Nada aqui.
- arquivos: server/src/, server/tests/, server/migrations/, packages/metricas/, packages/contratos/, docs/api/, docs/architecture/, docs/architecture/fontes/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até dc6939ec8af562ba90e845bd719ac8a8fb701c96249824a8358b608ecdbdf2c4 (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0013, ADR 0026, ADR 0028, ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E2.1 …" · outra
- "E2.2 …" · outra
- "E2.3 …" · outra
- "E2.4 …" · outra
- "E2.5 …" · outra
- "E2.6 …" · outra
- "E2.7 …" · outra
- "E2.8 …" · outra
- "E2.9 …" · outra
- "E2.10 …" · outra
- "E2.11 …" · outra
- "E2.12 …" · outra
- "E2.13 …" · outra
- "E2.14 …" · outra
- "E2.15 …" · outra
- "E2.16 …" · outra
- "E2.17 …" · outra
- "E2.18 …" · outra
- "E2.19 …" · outra
- "E2.20 …" · outra
- "E2.21 …" · outra
- "E2.22 …" · outra
- "E2.23 …" · outra
- "E2.24 …" · outra
- "E3.1 …" · outra
- "E3.2 …" · outra
- "E3.3 …" · outra
- "E3.4 …" · outra
- "E3.5 …" · outra
- "E3.6 …" · outra
- "E3.7 …" · outra
- "E3.8 …" · outra
- "E3.9 …" · outra
- "E3.10 …" · outra
- "E3.11 …" · outra
- "E3.12 …" · outra
- "E3.13 …" · outra
- "E3.14 …" · outra
- "E3.15 …" · outra
- "E3.16 …" · outra
- "E3.17 …" · outra
- "E3.18 …" · outra
- "E3.19 …" · outra
- "E3.20 …" · outra
- "E3.21 …" · outra
- "E3.22 …" · outra
- "E3.23 …" · outra
- "E3.24 …" · outra
- "E3.25 …" · outra
- "E3.26 …" · outra
- "E3.27 …" · outra
- "E3.28 …" · outra
- "E3.29 …" · outra
- "E3.30 …" · outra
- "E3.31 …" · outra
- "E3.32 …" · outra
- "E3.33 …" · outra
- "E3.34 …" · outra
- "E3.35 …" · outra
- "E3.36 …" · outra
- "E3.37 …" · outra
- "E3.38 …" · outra
- "E3.39 …" · outra
- "E3.40 …" · outra
- "E3.41 …" · outra
- "E3.42 …" · outra
- "E3.43 …" · outra
- "E3.44 …" · outra
- "E3.45 …" · outra
- "E3.46 …" · outra
- "E3.47 …" · outra
- "E3.48 …" · outra
- "E3.49 …" · outra
- "E3.50 …" · outra
- "E3.51 …" · outra
- "E3.52 …" · outra
- "E3.53 …" · outra
- "E3.54 …" · outra
- "E3.55 …" · outra
- "E3.56 …" · outra
- "E3.57 …" · outra
- "E3.58 …" · outra
- "E3.59 …" · outra
- "E3.60 …" · outra
- "E3.61 …" · outra
- "E3.62 …" · outra
- "E3.63 …" · outra
- "E3.64 …" · outra
- "E3.65 …" · outra
- "E3.66 …" · outra
- "E3.67 …" · outra
- "E3.68 …" · outra
- "E3.69 …" · outra
- "E3.70 …" · outra
- "E3.71 …" · outra
- "E3.72 …" · outra
- "E3.73 …" · outra
- "E3.74 …" · outra
- "E3.75 …" · outra
- "E3.76 …" · outra
- "E3.77 …" · outra
- "E3.78 …" · outra
- "E3.79 …" · outra
- "E3.80 …" · outra
- "E3.81 …" · outra
- "E3.82 …" · outra
- "E3.83 …" · outra
- "E3.84 …" · outra
- "E3.85 …" · outra
- "E3.86 …" · outra
- "E3.87 …" · outra
- "E3.88 …" · outra
- "E3.89 …" · outra
- "E3.90 …" · outra
- "E3.91 …" · outra
- "E3.92 …" · outra
- "E3.93 …" · outra
- "E3.94 …" · outra
- "E3.95 …" · outra
- "E3.96 …" · outra
- "E3.97 …" · outra
- "E3.98 …" · outra
- "E3.99 …" · outra
- "E3.100 …" · outra
- "E3.101 …" · outra
- "E3.102 …" · outra
- "E3.103 …" · outra
- "E3.104 …" · outra
- "E3.105 …" · outra
- "E3.106 …" · outra
- "E3.107 …" · outra
- "E3.108 …" · outra
- "E3.109 …" · outra
- "E3.110 …" · outra
- "E3.111 …" · outra
- "E3.112 …" · outra
- "E3.113 …" · outra
- "E3.114 …" · outra
- "E3.115 …" · outra
- "E3.116 …" · outra
- "E3.117 …" · outra
- "E3.118 …" · outra
- "E3.119 …" · outra
- "E3.120 …" · outra
- "E3.121 …" · outra
- "E3.122 …" · outra
- "E3.123 …" · outra
- "E3.124 …" · outra
- "E3.125 …" · outra
- "E3.126 …" · outra
- "E3.127 …" · outra
- "E3.128 …" · outra
- "E3.129 …" · outra
- "E3.130 …" · outra
- "E3.131 …" · outra
- "E3.132 …" · outra
- "E3.133 …" · outra
- "E3.134 …" · outra
- "E3.135 …" · outra
- "E3.136 …" · outra
- "E3.137 …" · outra
- "E3.138 …" · outra
- "E3.139 …" · outra
- "E3.140 …" · outra
- "E3.141 …" · outra
- "E3.142 …" · outra
- "E3.143 …" · outra
- "E3.144 …" · outra
- "E3.145 …" · outra
- "E3.146 …" · outra
- "E3.147 …" · outra
- "E3.148 …" · outra
- "E3.149 …" · outra
- "E3.150 …" · outra
- "E3.151 …" · outra
- "E3.153 …" · outra
- "E3.154 …" · outra
- "E3.155 …" · outra
- "E3.156 …" · outra
- "E3.157 …" · outra
- "E3.158 …" · outra
- "E3.159 …" · outra
- "E3.160 …" · outra
- "E3.161 …" · outra
- "E3.162 …" · outra
- "E3.163 …" · outra
- "E3.164 …" · outra
- "E3.165 …" · outra
- "E3.166 …" · outra
- "E3.167 …" · outra
- "E3.168 …" · outra
- "E3.169 …" · outra
- "E3.170 …" · outra
- "E3.171 …" · outra
- "E3.172 …" · outra
- "E3.173 …" · outra
- "E3.174 …" · outra
- "E3.175 …" · outra
- "E3.176 …" · outra
- "E3.177 …" · outra
- "E3.178 …" · outra
- "E3.179 …" · outra
- "E3.181 …" · outra
- "E3.182 …" · outra
- "E3.183 …" · outra
- "E3.184 …" · outra
- "E3.185 …" · outra
- "E3.186 …" · outra
- "E3.187 …" · outra
- "E3.188 …" · outra
- "E3.189 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-k314-b1` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 099-nenhuma-metrica-simulada --branch feature/099-k314-b1 --base develop --base-sha 699af53e1b686e6ce7150211292f1378f6005d71 --etapa codigo` · espera: rc=0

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
