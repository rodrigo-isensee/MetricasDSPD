Agente destino: forge:tech-lead
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E3.221

## Objetivo
O S1 da Sustentação usa a mesma régua do primeiro atendimento que o Acelerato usa.

## Entregar
- "E3.221 (tech-lead): S1, a Q-RO-12 não explicou o sla_pa_tempo_min (corrido bate em cerca de 40%, útil da ferramenta em quase nada): desenhar a consulta só de leitura da terceira hipótese (outro marco inicial ou outro evento de parada) para o assistente rodar esta noite." (E3.221)
- (E3.221, E3) (E4) nada aqui. Só leitura e arquivos fora do repositório; sem commit nem PR. Leia /home/rodrigoisensee/respostas-assistente/resposta-consultas-099.md (seção 6, Q-RO-12, e seção 5, Q-RO-11) e a saída crua em /home/rodrigoisensee/saida-acelerato.txt. Nenhuma das duas hipóteses explica o campo sla_pa_tempo_min do Acelerato (MySQL ACELERATO_CHAMADOS): o tempo corrido da criação ao primeiro comentário bate em cerca de 40% e o tempo útil da ferramenta em quase nada. Com as colunas da lista lida (listas-fechadas.ts, ADR 0023), desenhe uma consulta só de leitura, só contagens por prioridade, que teste uma terceira hipótese e, se couber, uma quarta (outro marco inicial, outro evento de parada, pausas, calendário próprio). Sem dado de pessoa na saída. Escreva em /home/rodrigoisensee/pedidos-assistente/consulta-q-ro-12b.txt no formato da c5-consulta-setor.txt. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 4e5c53ceea3fb4895905acc0283d006e4359d0dacb39b0e4fabf17c778787978 (39 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0013, ADR 0003, ADR 0026, ADR 0028, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (s…" · outra
- "E2.1 (r…" · outra
- "E2.2 (s…" · outra
- "E2.3 (t…" · outra
- "E2.4 (q…" · outra
- "E2.5 (t…" · outra
- "E2.6 (r…" · outra
- "E2.7 (t…" · outra
- "E2.8 (q…" · outra
- "E2.9 (t…" · outra
- "E2.10 (r…" · outra
- "E2.11 (n…" · outra
- "E2.12 (t…" · outra
- "E2.13 (q…" · outra
- "E2.14 (t…" · outra
- "E2.15 (r…" · outra
- "E2.16 (u…" · outra
- "E2.17 (u…" · outra
- "E2.18 (r…" · outra
- "E2.19 (u…" · outra
- "E2.20 (r…" · outra
- "E2.21 (s…" · outra
- "E2.22 (u…" · outra
- "E2.23 (u…" · outra
- "E2.24 (u…" · outra
- "E3.1 (d…" · outra
- "E3.2 (s…" · outra
- "E3.3 (t…" · outra
- "E3.4 (q…" · outra
- "E3.5 (d…" · outra
- "E3.6 (s…" · outra
- "E3.7 (q…" · outra
- "E3.8 (t…" · outra
- "E3.9 (d…" · outra
- "E3.10 (q…" · outra
- "E3.11 (q…" · outra
- "E3.12 (r…" · outra
- "E3.13 (r…" · outra
- "E3.14 (r…" · outra
- "E3.15 (n…" · outra
- "E3.16 (s…" · outra
- "E3.17 (s…" · outra
- "E3.18 (r…" · outra
- "E3.19 (n…" · outra
- "E3.20 (n…" · outra
- "E3.21 (s…" · outra
- "E3.22 (q…" · outra
- "E3.23 (s…" · outra
- "E3.24 (d…" · outra
- "E3.25 (n…" · outra
- "E3.26 (u…" · outra
- "E3.27 (t…" · outra
- "E3.28 (t…" · outra
- "E3.29 (t…" · outra
- "E3.30 (q…" · outra
- "E3.31 (s…" · outra
- "E3.32 (n…" · outra
- "E3.33 (n…" · outra
- "E3.34 (q…" · outra
- "E3.35 (t…" · outra
- "E3.36 (s…" · outra
- "E3.37 (t…" · outra
- "E3.38 (q…" · outra
- "E3.39 (s…" · outra
- "E3.40 (t…" · outra
- "E3.41 (q…" · outra
- "E3.42 (t…" · outra
- "E3.43 (n…" · outra
- "E3.44 (t…" · outra
- "E3.45 (q…" · outra
- "E3.46 (r…" · outra
- "E3.47 (t…" · outra
- "E3.48 (q…" · outra
- "E3.49 (t…" · outra
- "E3.50 (n…" · outra
- "E3.51 (t…" · outra
- "E3.52 (n…" · outra
- "E3.53 (t…" · outra
- "E3.54 (q…" · outra
- "E3.55 (t…" · outra
- "E3.56 (s…" · outra
- "E3.57 (n…" · outra
- "E3.58 (n…" · outra
- "E3.59 (r…" · outra
- "E3.60 (n…" · outra
- "E3.61 (n…" · outra
- "E3.62 (n…" · outra
- "E3.63 (t…" · outra
- "E3.64 (q…" · outra
- "E3.65 (s…" · outra
- "E3.66 (t…" · outra
- "E3.67 (t…" · outra
- "E3.68 (q…" · outra
- "E3.69 (n…" · outra
- "E3.70 (q…" · outra
- "E3.71 (r…" · outra
- "E3.72 (n…" · outra
- "E3.73 (t…" · outra
- "E3.74 (q…" · outra
- "E3.75 (u…" · outra
- "E3.76 (s…" · outra
- "E3.77 (u…" · outra
- "E3.78 (t…" · outra
- "E3.79 (q…" · outra
- "E3.80 (t…" · outra
- "E3.81 (q…" · outra
- "E3.82 (r…" · outra
- "E3.83 (t…" · outra
- "E3.84 (r…" · outra
- "E3.85 (t…" · outra
- "E3.86 (q…" · outra
- "E3.87 (u…" · outra
- "E3.88 (t…" · outra
- "E3.89 (t…" · outra
- "E3.90 (t…" · outra
- "E3.91 (q…" · outra
- "E3.92 (t…" · outra
- "E3.93 (n…" · outra
- "E3.94 (t…" · outra
- "E3.95 (q…" · outra
- "E3.96 (t…" · outra
- "E3.97 (q…" · outra
- "E3.98 (u…" · outra
- "E3.99 (n…" · outra
- "E3.100 (q…" · outra
- "E3.101 (t…" · outra
- "E3.102 (s…" · outra
- "E3.103 (r…" · outra
- "E3.104 (r…" · outra
- "E3.105 (t…" · outra
- "E3.106 (q…" · outra
- "E3.107 (t…" · outra
- "E3.108 (q…" · outra
- "E3.109 (assist…" · etapa de outra delegação; continua no pedido
- "E3.110 (a…" · outra
- "E3.111 (n…" · outra
- "E3.112 (n…" · outra
- "E3.113 (r…" · outra
- "E3.114 (t…" · outra
- "E3.115 (q…" · outra
- "E3.116 (t…" · outra
- "E3.117 (q…" · outra
- "E3.118 (s…" · outra
- "E3.119 (t…" · outra
- "E3.120 (q…" · outra
- "E3.121 (s…" · outra
- "E3.122 (t…" · outra
- "E3.123 (t…" · outra
- "E3.124 (n…" · outra
- "E3.125 (t…" · outra
- "E3.126 (q…" · outra
- "E3.127 (r…" · outra
- "E3.128 (t…" · outra
- "E3.129 (t…" · outra
- "E3.130 (q…" · outra
- "E3.131 (t…" · outra
- "E3.132 (q…" · outra
- "E3.133 (r…" · outra
- "E3.134 (t…" · outra
- "E3.135 (q…" · outra
- "E3.136 (n…" · outra
- "E3.137 (n…" · outra
- "E3.138 (n…" · outra
- "E3.139 (r…" · outra
- "E3.140 (s…" · outra
- "E3.141 (t…" · outra
- "E3.142 (s…" · outra
- "E3.143 (q…" · outra
- "E3.144 (t…" · outra
- "E3.145 (s…" · outra
- "E3.146 (q…" · outra
- "E3.147 (t…" · outra
- "E3.148 (s…" · outra
- "E3.149 (q…" · outra
- "E3.150 (t…" · outra
- "E3.151 (q…" · outra
- "E3.153 (r…" · outra
- "E3.154 (t…" · outra
- "E3.155 (t…" · outra
- "E3.156 (t…" · outra
- "E3.157 (n…" · outra
- "E3.158 (t…" · outra
- "E3.159 (q…" · outra
- "E3.160 (t…" · outra
- "E3.161 (s…" · outra
- "E3.162 (q…" · outra
- "E3.163 (n…" · outra
- "E3.164 (t…" · outra
- "E3.165 (s…" · outra
- "E3.166 (q…" · outra
- "E3.167 (t…" · outra
- "E3.168 (n…" · outra
- "E3.169 (t…" · outra
- "E3.170 (q…" · outra
- "E3.171 (u…" · outra
- "E3.172 (t…" · outra
- "E3.173 (t…" · outra
- "E3.174 (t…" · outra
- "E3.175 (q…" · outra
- "E3.176 (t…" · outra
- "E3.177 (s…" · outra
- "E3.178 (t…" · outra
- "E3.179 (n…" · outra
- "E3.180 (n…" · outra
- "E3.181 (t…" · outra
- "E3.182 (q…" · outra
- "E3.183 (n…" · outra
- "E3.184 (t…" · outra
- "E3.185 (q…" · outra
- "E3.186 (n…" · outra
- "E3.187 (t…" · outra
- "E3.188 (u…" · outra
- "E3.189 (q…" · outra
- "E3.190 (s…" · outra
- "E3.191 (n…" · outra
- "E3.192 (t…" · outra
- "E3.193 (t…" · outra
- "E3.194 (s…" · outra
- "E3.195 (q…" · outra
- "E3.196 (n…" · outra
- "E3.197 (s…" · outra
- "E3.198 (r…" · outra
- "E3.199 (t…" · outra
- "E3.200 (t…" · outra
- "E3.201 (n…" · outra
- "E3.202 (t…" · outra
- "E3.203 (q…" · outra
- "E3.204 (n…" · outra
- "E3.205 (q…" · outra
- "E3.206 (t…" · outra
- "E3.207 (r…" · outra
- "E3.208 (t…" · outra
- "E3.209 (q…" · outra
- "E3.210 (n…" · outra
- "E3.211 (t…" · outra
- "E3.212 (q…" · outra
- "E3.213 (t…" · outra
- "E3.214 (t…" · outra
- "E3.215 (t…" · outra
- "E3.216 (d…" · outra
- "E3.217 (n…" · outra
- "E3.218 (n…" · outra
- "E3.219 (n…" · outra
- "E3.220 (r…" · outra
- "E3.222 (n…" · outra
- "E3.223 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/consulta-q-ro-12b.txt` · espera: rc=0
- PQ-2 (cmd): `forge-check kanban` · espera: rc=0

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
