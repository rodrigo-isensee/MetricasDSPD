Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-a2-recorte-todos-os-times   Base: develop   Base-sha: d6b64938bd2c9b52e734432ce198a1215f6154f4
Etapa: codigo   Cobre: E1.18

## Objetivo
Lote A2 do pedido 098: Acelerato com todos os times (recorte das organizações 3 e 13), pedido do dono de 11/11 e decisão 6.

## Entregar
- "E1.18 (node-backend): lote A2, recorte do Acelerato com as organizações 3 e 13 (decisão 6), retomado no GitDev em 19/11." (E1.18)
- (E1.18, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-a2 (com node_modules), implemente o lote A2 de /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/features/098-plano.md com o recorte e o dicionário de /home/rodrigoisensee/Metricas/MetricasDSPD/docs/analises/098-recorte-e-dicionario.md: o recorte do Acelerato passa das 3 equipes atuais (server/src/modulos/acelerato/coletor.ts:57 e controle.ts CAMPOS_RECORTE) para as organizações 3 e 13 (a 8 fica fora, decisão 6 do dono em 12/11), com a marca 098:recorte-todos-os-times; as 22 chaves de equipe do tipo 23 no dicionário; sem misturar BusinessMap e Acelerato; carga incremental sem sobrescrever histórico; nada de pessoa além da allow-list (CLAUDE.md). Testes que falham antes e passam depois; se precisar de migração, use o próximo número livre depois das que existem na develop e diga. Rode, um de cada vez, os testes tocados, lint e format:check, e cole os rc. Até 150 linhas fora testes. (E1.18) é este lote; (E3) e (E4) do pedido 098 ficam fora deste brief. Sem commit (o assistente commita), sem push, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/ docs/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.18` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/098-a2-recorte-todos-os-times` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 098-acelerato-todos-os-times --branch feature/098-a2-recorte-todos-os-times --base develop --base-sha d6b64938bd2c9b52e734432ce198a1215f6154f4 --etapa codigo` · espera: rc=0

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
