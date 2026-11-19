Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-a2-recorte-todos-os-times   Base: develop   Base-sha: d6b64938bd2c9b52e734432ce198a1215f6154f4
Etapa: codigo   Cobre: E1.19

## Objetivo
Volta do lote A2 pela decisão do dono P-110-40 (19/11 09:03): tirar os marcadores REMOVER EQUIPE e 00. Geral do recorte do Acelerato.

## Entregar
- "E1.19 (node-backend): volta do A2 pela P-110-40, sem REMOVER EQUIPE e 00. Geral no recorte." (E1.19)
- (E1.19, E2) (E1) nada aqui. (E2) (E1.19) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-a2 (mudanças da E1.18 ainda sem commit; continue sobre elas): tire as equipes REMOVER EQUIPE e 00. Geral do recorte em docs/architecture/fontes/acelerato-dominio.json (ficam 20 equipes nas organizações 3 e 13), ajuste o motivo da versao_criterio citando a decisão P-110-40 do pedido /home/rodrigoisensee/Metricas/MetricasDSPD/docs/pedidos/110-ship-to-production.md dentro dos 500 caracteres, e os testes que esperavam 22 (dominio-acelerato-real e apoio-l9c) com um teste que falha se uma das duas voltar. Rode, um de cada vez, os testes tocados, tsc e eslint do server, e cole os rc. (E3) e (E4) ficam fora deste brief. Sem commit (o assistente commita), sem push, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/ docs/architecture/fontes/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.19` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18 · outras delegações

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
