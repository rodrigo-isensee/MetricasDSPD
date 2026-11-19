Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: codigo   Cobre: E1.39

## Objetivo
Vocabulário: o lote 2 do back caiu em dois pontos desta branch.

## Entregar
- "E1.39 (node-backend): vocabulário, prettier e contagem do teste pg no lote 2." (E1.39)
- (E1.39, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (head 5f594ec8). No lote de integração do assistente (log /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/8d6fd14f-fc90-4151-b4fc-19ec09d74f34/scratchpad/110-lote2/pg.log e pronto.log) caíram: (1) prettier --check em packages/metricas/src/acelerato/ei-sust.test.ts (formatação); (2) server/tests/dominio-acelerato.pg.test.ts 'o arquivo real do repositório entra pelo papel de referência (categoria 135 ...)': espera 135 categorias, o arquivo tem 169. Corrija os dois (rode prettier --write no ei-sust.test.ts; ajuste a contagem e o título do teste pg para 169) e procure outros números de categoria fixos em server/tests/*.pg.test.ts. Não dá para rodar o .pg aqui sem banco: confira por leitura e rode prettier --check da raiz (pnpm run format:check) e o lint do server; cole os rc. Sem commit, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. (E3) e (E4) ficam fora. Sem commit.
- arquivos: packages/metricas/ server/tests/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.39` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38 · outras delegações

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
