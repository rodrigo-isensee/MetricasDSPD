Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k174-lote2   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E1.16

## Objetivo
K-174, lote 2 do plano: horasUteisEntre sem percorrer os dias do meio, com igualdade bit a bit.

## Entregar
- "E1.16 (node-backend): K-174, lote 2 do plano (horasUteisEntre sem percorrer os dias do meio)." (E1.16)
- (E1.16, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k174-lote2 (repositório do back, branch fix/112-k174-lote2, a partir da develop), implemente exatamente o lote 2 do plano aprovado do K-174 (docs/architecture/112-k174-docs-contratos-carga.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/arq-112, seção Lote 2, com as condições de exatidão, a guarda final combinarParcelas testada contra BigInt, os limites de 8,64e15 e de 1440 minutos, os casos fixos S1 a S5, os sorteios com valores extremos e a tabela de mutantes, incluindo o do limite de 8,64e15 que não é equivalente): em packages/metricas/src/core/calendario.ts, os dias d0 e d1 seguem pelo laço atual e os dias do meio somam diasUteis vezes msDoDiaCheio quando todas as condições valem; fora delas, volta ao laço. O resultado tem de ser igual bit a bit (Object.is) ao laço atual em todos os casos; nenhuma métrica muda; todo cálculo de tempo segue pela biblioteca T2.5. Guarde a cópia do laço antigo só no teste, para a comparação. Rode cada mutante da tabela e diga quais caem. Rode typecheck, eslint e prettier nos tocados e o vitest de packages/metricas com --maxWorkers=2, com cobertura de 100%, e meça o geracaoMs do gerarBaseMock antes e depois. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/core/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.16` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E2.1, E2.2, E2.3, E2.4 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd packages/metricas && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k174-lote2/packages/metricas/src/core/calendario.ts` · existe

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
