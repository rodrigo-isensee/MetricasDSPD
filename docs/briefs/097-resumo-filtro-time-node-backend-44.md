Agente destino: forge:node-backend
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: feature/097-k335-setor-fluxo   Base: develop   Base-sha: 55308e88480204cdeb5cefbf67338980aed8a0bb
Etapa: codigo   Cobre: E4.135

## Objetivo
O filtro Setor recorta de fato os números das telas do fluxo.

## Entregar
- "E4.135 (node-backend): K-335, L10b do plano 097-plano-e5-e7: o filtro Setor recorta as métricas do fluxo pelo quadro atual do card (resultado da C5: 0 cards mudaram de quadro); na feature/097-k335-setor-fluxo, da develop." (E4.135)
- (E4.135, E4) K-335 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -c feature/097-k335-setor-fluxo origin/develop; confira com git branch --show-current antes de cada commit. Siga o L10b de docs/analises/097-plano-e5-e7.md: slugSetor no índice, selecionar e semSetor em comum.ts, e o recorte por Setor em O1, O2, O20, O21, T11, T14, na varredura e no EI, com o setor pelo quadro atual do card (decisão a partir da consulta C5 do dono: 0 cards mudaram de quadro, então não há versão do card na data). O dicionário de setores do K-332 já está na develop. Todo cálculo fica na biblioteca compartilhada (T2.5); nada de pessoa; nenhuma comparação entre setores; BusinessMap e Acelerato separados (o Setor é só do BusinessMap). Contrato e openapi se a consulta mudar; docs da API; CHANGELOG. Testes com e sem setor, Sem setor, mutantes das guardas (restaure copiando o original); cobertura 100% dos pacotes tocados nos arquivos tocados. Commits pequenos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/097-k335-setor-fluxo; se recusado, git fetch e git merge --no-edit, sem rebase. Não espere o CI em laço (cota da API do GitHub compartilhada): consulte uma vez com gh run list --branch feature/097-k335-setor-fluxo --limit 1 e diga o estado. Rode localmente só os arquivos tocados; banco local proibido (o .pg roda no CI). Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: packages/metricas/src/, server/src/, server/tests/, packages/contratos/src/, docs/api/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até abe5075c0736437cb3d6115d26c1cbf985afe312510d51a38304ec3b9556dba8 (29 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.135 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (ux-des…" · outra
- "E1.2 (softwa…" · outra
- "E1.3 (ux-des…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (tech-l…" · outra
- "E1.6 (react-…" · outra
- "E1.7 (softwa…" · outra
- "E1.8 (react-…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (securi…" · outra
- "E2.3 (react-…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (tech-l…" · outra
- "E3.3 (qa-eng…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (ux-des…" · outra
- "E3.6 (react-…" · outra
- "E3.7 (react-…" · outra
- "E4.1 (node-b…" · outra
- "E4.2 (node-b…" · outra
- "E4.3 (node-b…" · outra
- "E4.4 (node-b…" · outra
- "E4.5 (node-b…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (react-…" · outra
- "E4.8 (react-…" · outra
- "E4.9 (node-b…" · outra
- "E4.10 (node-b…" · outra
- "E4.11 (node-b…" · outra
- "E4.12 (react-…" · outra
- "E4.13 (tech-l…" · outra
- "E4.14 (tech-l…" · outra
- "E4.15 (qa-eng…" · outra
- "E4.16 (react-…" · outra
- "E4.17 (tech-l…" · outra
- "E4.18 (react-…" · outra
- "E4.19 (tech-l…" · outra
- "E4.20 (node-b…" · outra
- "E4.21 (tech-l…" · outra
- "E4.22 (qa-eng…" · outra
- "E4.23 (tech-l…" · outra
- "E4.24 (qa-eng…" · outra
- "E4.27 (tech-l…" · outra
- "E4.28 (qa-eng…" · outra
- "E4.29 (tech-l…" · outra
- "E4.30 (qa-eng…" · outra
- "E4.31 (ux-des…" · outra
- "E4.32 (tech-l…" · outra
- "E4.33 (tech-l…" · outra
- "E4.34 (react-…" · outra
- "E4.35 (react-…" · outra
- "E4.36 (react-…" · outra
- "E4.37 (tech-l…" · outra
- "E4.38 (ux-des…" · outra
- "E4.39 (qa-eng…" · outra
- "E4.40 (tech-l…" · outra
- "E4.41 (qa-eng…" · outra
- "E4.42 (tech-l…" · outra
- "E4.43 (qa-eng…" · outra
- "E4.44 (tech-l…" · outra
- "E4.45 (ux-des…" · outra
- "E4.46 (tech-l…" · outra
- "E4.47 (react-…" · outra
- "E4.48 (react-…" · outra
- "E4.49 (tech-l…" · outra
- "E4.50 (ux-des…" · outra
- "E4.51 (qa-eng…" · outra
- "E4.52 (tech-l…" · outra
- "E4.53 (ux-des…" · outra
- "E4.54 (qa-eng…" · outra
- "E4.55 (tech-l…" · outra
- "E4.56 (tech-l…" · outra
- "E4.57 (qa-eng…" · outra
- "E4.58 (qa-eng…" · outra
- "E4.59 (react-…" · outra
- "E4.60 (tech-l…" · outra
- "E4.61 (qa-eng…" · outra
- "E4.62 (node-b…" · outra
- "E4.63 (tech-l…" · outra
- "E4.64 (qa-eng…" · outra
- "E4.65 (node-b…" · outra
- "E4.66 (react-…" · outra
- "E4.67 (softwa…" · outra
- "E4.68 (node-b…" · outra
- "E4.69 (react-…" · outra
- "E4.70 (react-…" · outra
- "E4.71 (ux-des…" · outra
- "E4.72 (node-b…" · outra
- "E4.73 (tech-l…" · outra
- "E4.74 (qa-eng…" · outra
- "E4.75 (ux-des…" · outra
- "E4.76 (tech-l…" · outra
- "E4.77 (qa-eng…" · outra
- "E4.78 (ux-des…" · outra
- "E4.79 (node-b…" · outra
- "E4.80 (tech-l…" · outra
- "E4.81 (securi…" · outra
- "E4.82 (qa-eng…" · outra
- "E4.83 (tech-l…" · outra
- "E4.84 (tech-l…" · outra
- "E4.85 (node-b…" · outra
- "E4.86 (tech-l…" · outra
- "E4.87 (qa-eng…" · outra
- "E4.88 (react-…" · outra
- "E4.89 (react-…" · outra
- "E4.90 (react-…" · outra
- "E4.91 (tech-l…" · outra
- "E4.92 (node-b…" · outra
- "E4.93 (tech-l…" · outra
- "E4.94 (qa-eng…" · outra
- "E4.95 (tech-l…" · outra
- "E4.96 (qa-eng…" · outra
- "E4.97 (ux-des…" · outra
- "E4.98 (qa-eng…" · outra
- "E4.99 (tech-l…" · outra
- "E4.100 (qa-eng…" · outra
- "E4.101 (tech-l…" · outra
- "E4.102 (securi…" · outra
- "E4.103 (qa-eng…" · outra
- "E4.104 (react-…" · outra
- "E4.105 (node-b…" · outra
- "E4.106 (node-b…" · outra
- "E4.107 (ux-des…" · outra
- "E4.108 (react-…" · outra
- "E4.109 (tech-l…" · outra
- "E4.110 (qa-eng…" · outra
- "E4.111 (react-…" · outra
- "E4.112 (tech-l…" · outra
- "E4.113 (qa-eng…" · outra
- "E4.114 (node-b…" · outra
- "E4.115 (node-b…" · outra
- "E4.116 (qa-eng…" · outra
- "E4.117 (tech-l…" · outra
- "E4.118 (react-…" · outra
- "E4.119 (tech-l…" · outra
- "E4.120 (qa-eng…" · outra
- "E4.121 (ux-des…" · outra
- "E4.122 (node-b…" · outra
- "E4.123 (react-…" · outra
- "E4.124 (tech-l…" · outra
- "E4.125 (qa-eng…" · outra
- "E4.126 (ux-des…" · outra
- "E4.127 (tech-l…" · outra
- "E4.128 (qa-eng…" · outra
- "E4.129 (react-…" · outra
- "E4.130 (react-…" · outra
- "E4.131 (tech-l…" · outra
- "E4.132 (qa-eng…" · outra
- "E4.133 (ux-des…" · outra
- "E4.134 (tech-l…" · outra
- "E4.136 (react-…" · outra
- "E4.137 (react-…" · outra
- "E5.1 (react-…" · outra
- "E5.2 (react-…" · outra
- "E5.3 (react-…" · outra
- "E5.4 (ux-des…" · outra
- "E6.1 (node-b…" · outra
- "E6.2 (tech-l…" · outra
- "E6.3 (qa-eng…" · outra
- "E6.4 (tech-l…" · outra
- "E6.5 (node-b…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E8.1 (ux-des…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-k335-setor-fluxo` igual ao head local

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
