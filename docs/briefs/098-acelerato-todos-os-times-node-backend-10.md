Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: codigo   Cobre: E1.30

## Objetivo
Vocabulário dos times novos do Acelerato, parte 1: categorias, grafias de status e prioridade PADRÃO = P4.

## Entregar
- "E1.30 (node-backend): vocabulário parte 1: categorias, grafias de status e PADRÃO = P4." (E1.30)
- (E1.30, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (base 35f819b8). Fontes: /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/098-de-para-categorias-etapas.md (§1.1: as 29 categorias novas em JSON pronto, TESTADEV444 fora; as 4 grafias de status que já são nomes aceitos: BackLog, Aguardando aprovação, Em validação, Em Analise, só depois de conferir por byte com fila689) e 098-d3-vocabulario.md; saídas reais em /home/rodrigoisensee/pedidos-assistente/fila688-ASSISTENTE-prioridades.txt e fila689-ASSISTENTE-categorias.txt. Decisão do dono às 17:00 (P-098-V1 = A): as prioridades 'SSSC - PADRAO', 'PROJETO NOVA ERA - PADRÃO' e 'CONTABILIDADE - PADRÃO' valem P4, como NORMAL. Faça: (1) docs/architecture/fontes/acelerato-dominio.json com as 29 categorias, as grafias de status conferidas e as três prioridades PADRÃO, grafia exata (espaço final incluído se houver); (2) o mapa PADRÃO -> P4 em server/src/modulos/acelerato/normalizador.ts (prioridadeDaEscala, perto de FAMILIAS_D12/NIVEL_PARA_P), nome exato, sem normalizar; (3) a mudança de critério (T2.6): entrada em CRITERIOS_ACELERATO com data 2026-11-19 e as métricas afetadas (S1, S2, S3, S4, S10 e espera invisível), e o fragmento changelog.d/fix-098-vocabulario-times-novos.md com 'Mudanças de critério de cálculo'; (4) testes: cada PADRÃO vira P4, outro texto parecido segue nulo, categoria nova reconhecida, TESTADEV444 fora. Não mexa em etapas novas (Q1 a Q3 do dono ainda abertas) nem em natureza. Rode os testes que tocar, um por vez, e o pnpm run pronto do server; cole os rc. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. (E3) e (E4) ficam fora. Sem commit.
- arquivos: docs/architecture/fontes/ server/ changelog.d/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.30` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até 356cb63eddc5b566e1e7e48468cc8d20a162f810edda4a4a910684b5a3c1a390 (14 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032, ADR 0023
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29 · outras delegações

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
