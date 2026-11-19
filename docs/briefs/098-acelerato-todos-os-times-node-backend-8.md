Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-a2-recorte-todos-os-times   Base: develop   Base-sha: d6b64938bd2c9b52e734432ce198a1215f6154f4
Etapa: codigo   Cobre: E1.23

## Objetivo
Diagnóstico urgente: a coleta do Acelerato com o recorte novo falhou na homologação com fora-do-recorte.

## Entregar
- "E1.23 (node-backend): diagnóstico do fora-do-recorte na coleta da homologação depois do A2." (E1.23)
- (E1.23, E2) (E1) nada aqui. (E2) (E1.23) Só leitura no código da worktree /home/rodrigoisensee/MetricasDSPD-wt/098-a2 (o mesmo que está na develop e na homologação). Na homologação, depois do deploy do A2, o dono rodou node dist/entradas/coleta.js ac --reconhecer-mudanca e a saída foi: log nível 50 codigo fora-do-recorte, entidade chamado, id_origem 3214, coleta do Acelerato falhou, exit 1. Ache em server/src/modulos/acelerato (coletor.ts, controle.ts, sql.ts, normalizador) onde fora-do-recorte é lançado, em que condição, e o que leva um chamado a cair nela na releitura com o recorte novo: por exemplo o ref_dominio da base ainda com o recorte antigo porque o ac:ref-sync não rodou ou falhou, a ordem dos três comandos, um chamado de organização ou equipe que saiu do recorte (REMOVER EQUIPE, 00. Geral, organização 8) mas já estava no staging, ou um defeito. Diga a causa mais provável, como confirmar pela saída dos comandos (sem dado de pessoa), e a correção: operação (comando e ordem) ou código (o que muda, com teste). Não escreva código ainda; grave o diagnóstico em docs/analises/098-fora-do-recorte.md na worktree. (E3) e (E4) ficam fora. Sem commit, sem pnpm, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/analises/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.23` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22 · outras delegações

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
