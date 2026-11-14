Agente destino: forge:ux-designer
Pedido: 099-nenhuma-metrica-simulada
Tipo: review
Branch: docs/099-ux-k297-k314   Base: develop   Base-sha: 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6
Etapa: review   Cobre: E3.171
Revisar-sha: 124d1d5c82f85da5dfd599070b7ccfd1cdcfc1a6

## Objetivo
Dois ajustes de especificação de UX do pedido 099: o texto do Catálogo que conta as métricas (K-297) e a unidade em que cada prazo do S1 aparece com o dia útil de 8 h 48 (K-314).

## Entregar
- "E3.171 (ux-d…" (E3.171)
- (E3.171) Na worktree /home/rodrigoisensee/MetricasDSPD-056 (branch docs/099-ux-k297-k314, em 124d1d5c = develop). K-297: o parágrafo do Catálogo (docs/ux/099-textos-sem-simulado.md:32) diz 45 métricas do briefing mais 1 de percepção; o código tem 65 linhas e 62 códigos (60 métricas, EI e PV1; leia web/src/features/catalogo/ para conferir). Reescreva o texto da especificação para bater com o que a tela mostra, sem inventar número: se a contagem certa depender de critério do produto, escreva a pergunta ao dono com a sua recomendação. K-314: com o dia de 8 h 48, P1 a P3 aparecem em horas úteis e P4 e P5 em dias; o primeiro atendimento de P4 (4 h no PROC) sai 0,5 dia útil e o de P5 (1 dia útil) em dias com casas. Decida, pela regra J2 da especificação do S1 (procure em docs/ux/ do 099), se cada prazo deve aparecer na unidade do PROC; se for decisão de produto, escreva a pergunta ao dono com recomendação. Escreva tudo em /home/rodrigoisensee/MetricasDSPD-056/docs/ux/099-k297-k314.md (e, se preciso, ajuste docs/ux/099-textos-sem-simulado.md), sem commit: o tech-lead commita depois. No relatório: o que decidiu, o que vira pergunta ao dono (uma por item, com a recomendação) e o que o react-frontend precisa mudar.
- (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até dc6939ec8af562ba90e845bd719ac8a8fb701c96249824a8358b608ecdbdf2c4 (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0013, ADR 0026, ADR 0028, ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/099-ux-k297-k314` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
