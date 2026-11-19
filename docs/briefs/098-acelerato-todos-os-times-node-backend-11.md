Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: codigo   Cobre: E1.31

## Objetivo
Vocabulário dos times novos do Acelerato, parte 2: etapas com as decisões Q1 e Q2 do dono.

## Entregar
- "E1.31 (node-backend): vocabulário parte 2: etapas com Q1 e Q2 do dono." (E1.31)
- (E1.31, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (a parte 1, E1.30, está sendo commitada pelo assistente; não a desfaça). Decisões do dono hoje (pedido 098): Q1 = A, etapas novas de trabalho (Em Desenvolvimento, Em Preparação, Code Review, Em Testes e parecidas, Projeto em Execução, Validação DSPD SSVO) contam como tempo do time; entrada (Nova GMUD, To-Do) como fila inicial, igual a Novo; fim (Projeto Concluído, Não Aprovado / Cancelado) para o relógio, igual a Concluído. Q2 = A, Aguardando Atualização, Aguardando RDM, Aguardando Teste e Aguardando Execução não pausam o prazo e ficam como espera não decidida, igual a Aguardando Mudança e Aguardando Aprovação. Fontes: /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/098-de-para-categorias-etapas.md (§2.2 e §5) e as saídas por byte /home/rodrigoisensee/pedidos-assistente/fila692-ASSISTENTE-etapas-historico.txt e fila692-ASSISTENTE-status-bytes.txt (use a grafia exata da coluna hex; confira também 'Em Analise'). Faça: (1) acelerato-dominio.json com os nomes de etapa e status do recorte que caem nas famílias da Q1 e da Q2, grafia exata; nome que não couber em nenhuma família fica fora e listado no relatório; (2) as classes em packages/metricas (totalizadores.ts e ETAPAS_DA_BIBLIOTECA em server/src/modulos/acelerato/normalizador.ts) se a família pedir; (3) entrada de critério com data 2026-11-19 e as métricas afetadas, e o changelog; (4) testes. Não mexa em natureza nem em workflow (Q3 e V4 abertas). Rode os testes que tocar, um por vez, e o pnpm run pronto de packages/metricas e do server, um de cada vez; cole os rc. Sem commit, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. (E3) e (E4) ficam fora. Sem commit.
- arquivos: docs/architecture/fontes/ packages/metricas/ server/ changelog.d/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.31` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até 18be3815685bcc4a43d9ee11638995c528f8a1c067077c8f1ac16e187da71df9 (16 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032, ADR 0023
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-vocabulario-times-novos` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 098-acelerato-todos-os-times --branch fix/098-vocabulario-times-novos --base develop --base-sha 35f819b8ee4a333d73206370d865afca28bf5a26 --etapa codigo` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
