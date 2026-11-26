Agente destino: forge:node-backend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-amostra-pequena-l2   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E10.6

## Objetivo
K-592 L2, biblioteca calcula a partir de 1 item.

## Entregar
- "E10.6 (node-backend): K-592 L2, biblioteca calcula a partir de 1 item." (E10.6)
- (E10.6) (E10) aqui, só o lote L2 (biblioteca). (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k592-l2 (branch feature/113-amostra-pequena-l2) (a partir do L1, head b6a0eeb2). Decisões 4a e 11a do dono: a estatística aparece a partir de 1 item, com o aviso amostra pequena e o n, em todas as métricas (11a responde também a P-K592-2: entra tudo, inclusive histograma e Monte Carlo). Siga o lote L2 do ADR 0039 (/home/rodrigoisensee/MetricasDSPD-wt/k592-min20/docs/architecture/adr/0039-amostra-pequena-abaixo-de-20.md, seção 6): em packages/metricas/src/core, estatistica, taxa, pctDiasUteis, percentis e resumoComMedia calculam de PISO_AMOSTRA a 19 e preenchem valor e pct no estado insuficiente; espera.ts e montecarlo.ts conforme a 11a; com 0 item nada muda (sem valor). Inclua o recomendado A1 do review do L1: valor com n 0 recusado (contrato e biblioteca) e o A2: teste que recusa pct não numérico. NÃO toque em histograma.ts nem em faixasDiasCiclo (outra branch, K-594; o histograma abaixo de 20 entra depois do merge dela, como cartão). Nenhum número a partir de 20 muda (teste de igualdade). Testes em regras.test.ts e nos de propriedade; pnpm -r run typecheck sem erro; fotografias e openapi se mudarem. Antes de testar confira que há node_modules (o assistente instala); se não houver, pare e avise. Testes 2 workers, carga abaixo de 4. Não commite. O back não sobe hoje. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/, packages/contratos/src/, docs/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E10.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 3b5db011da3b90f66615e5cc1e8237b8b3a776a9ff5bf5b5215e8b63681b1e72 (14 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E9.1 · outras delegações
- E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E11.1, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E16.1, E16.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k592-l2/packages/metricas/src/core/estatistica.ts` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
