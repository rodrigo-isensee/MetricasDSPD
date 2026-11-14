Agente destino: forge:ux-designer
Pedido: 099-nenhuma-metrica-simulada
Tipo: volta
Branch: docs/099-ux-k297-k314   Base: develop   Base-sha: 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6
Revisar-sha: 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6
Etapa: review   Cobre: E3.171
Volta-de: docs/briefs/099-nenhuma-metrica-simulada-ux-designer-11.md sha256 630b574080de6dde6053fcfeb8661f8b34d94618ffcd05b4fee58e5bc6686cf9

## Objetivo
Dois ajustes de especificação de UX do pedido 099: o texto do Catálogo que conta as métricas (K-297) e a unidade em que cada prazo do S1 aparece com o dia útil de 8 h 48 (K-314).

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review dos documentos, arquivo 099-k297-k314-ux.md da pasta de reviews, que existe só na branch (commit e80877e)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E3.171, E4).
- (review e80877e A1) Letras da pergunta 1 invertidas em relação à Decisão 30 do pedido (lá a = 62 códigos, b = 65 linhas); a linha 72 manda mudar o contador com "(b)", e a resposta b do pedido mudaria o que não devia. [docs/ux/099-k297-k314.md:62]
- (review e80877e A2) Diz que o parágrafo já está na página sem "45"; em 124d1d5c CatalogoPage.tsx:26 ainda diz 45, e o texto sem número (na branch fix/k297-catalogo-sem-numero, fora da develop) difere do Texto decidido da linha 15. [docs/ux/099-k297-k314.md:72]
- (E3.171) Worktree /home/rodrigoisensee/MetricasDSPD-056 (branch docs/099-ux-k297-k314, head e80877ef). Para o A2: o K-297 já foi implementado e aprovado em 12/11 na branch fix/k297-catalogo-sem-numero (leia o código pelo git show da ponta dessa branch, origin/fix/k297-catalogo-sem-numero); alinhe o Texto decidido do documento a esse texto aprovado, ou diga por que o seu é melhor (aí vira volta do front). A pergunta 30 do pedido: (a) 62 códigos, recomendada; (b) 65 linhas. Edite só os arquivos de UX, sem commit (o tech-lead commita). No relatório: o que mudou em cada achado.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review e80877e A3) "Não consegui reconstruir o 45" contradiz linhas.ts:35 e o Histórico do pedido (2026-11-12 06:04: 62 = 45 do briefing + 16 complementares + PV1). [docs/ux/099-k297-k314.md:12] · entra: tire a frase ou cite a origem do 45 (linhas.ts:35 e o Histórico)
- (review e80877e A4) O literal da Q-099-11 ("cada prazo na unidade escrita no PROC") pode já responder a pergunta 2 e choca com "minutos continuam proibidos"; citar o literal na pergunta. [docs/ux/099-k297-k314.md:46] · entra, confirmado pelo Jarvis: a Q-099-11 = A responde; a pergunta 31 foi retirada do pedido; reescreva o K-314 como decidido (cada prazo na unidade do PROC), sem pergunta, com a mediana e o P85 na unidade do alvo e o campo de unidade de exibição no contrato como ponto para o arquiteto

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
- "E3.164 (tech…" · outra
- "E3.165 (secu…" · outra
- "E3.166 (qa-e…" · outra
- "E3.167 (tech…" · outra
- "E3.168 (node…" · outra
- "E3.169 (tech…" · outra
- "E3.170 (qa-e…" · outra
- "E3.172 (tech…" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até dc6939ec8af562ba90e845bd719ac8a8fb701c96249824a8358b608ecdbdf2c4 (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0013, ADR 0026, ADR 0028, ADR 0020

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/099-ux-k297-k314` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0
- PQ-3 (cmd, do autor): `forge-check entrega 099-nenhuma-metrica-simulada --branch docs/099-ux-k297-k314 --base develop --base-sha 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6 --etapa codigo --desde 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6` · espera: rc=0
- PQ-4 (cmd, do autor): `bin/forge-mutante --cobertura --base 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
