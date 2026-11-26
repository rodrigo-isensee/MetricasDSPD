Agente destino: forge:tech-lead
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-coleta-homolog-diag   Base: develop   Base-sha: 980d2fdff0b570c550b75c47af0f014cbf3972d8
Etapa: codigo   Cobre: E11.18

## Objetivo
causa e destrave da coleta do BusinessMap na homolog com o resultado da consulta.

## Entregar
- "E11.18 (tech-lead): causa e destrave da coleta do BusinessMap na homolog com o resultado da consulta." (E11.18)
- (E11.18) (E11) aqui, coleta do BusinessMap na homolog, segunda rodada. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. (E17) nada aqui. (E18) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/hml-diag (branch docs/113-coleta-homolog-diag) (ponta da homolog do back aa973827, com o seu diagnóstico docs/engineering/113-coleta-homolog-bm.md ainda sem commit). O dono rodou as consultas. Consulta 2: banco com 0044, 0046 e o GRANT. Consulta 1 em /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/7932c089-4cc2-481d-98ea-dd0c3bdd2a75/scratchpad/113-coleta-homolog-consulta1.log (sem dado de pessoa): desde 20/11, 06:00 coleta_incremental PARCIAL (lê 900 a 1930 cards; falha só card_24_discarded=indisponivel; desde 23/11 também referencia=referencia-motivo), projeção ok, apontamento às vezes parcial e carga_toque parcial ou falha por limite-requisicoes, e uma SEGUNDA coleta_incremental logo depois (06:14 a 06:18) que cai na hora com referencia e tags em limite-requisicoes; essa é a Falha da tela. Atualize o seu documento com uma seção 5, curta: (a) quem dispara a segunda coleta (agendador, reexecução após parcial, job.ts) e por quê; (b) por que card_24_discarded responde indisponível desde 20/11 (cartões arquivados do quadro 24: volume, página, tempo, teto de páginas do K-431?); (c) referencia-motivo: quais chaves e o que o dono decide (processo ou correção, U-1; é decisão de regra do dono, não inferir); (d) se a marca d'água avança com parcial (os dados estão entrando?) e o que a tela mostra; (e) o destrave exato no pod (comandos node dist/entradas/...) e (f) os cartões de código, um por defeito, com o arquivo. Tudo em palavras simples no topo da seção para o dono. Nada de promoção nem de mudança de código. Carga: a máquina é compartilhada com lotes de integração; o dono liberou a máquina (23/11 21:30): não espere a carga baixar, rode já; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/engineering/113-coleta-homolog-bm.md

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E11.18` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até d2485ac0b9c594d572f3cf932dce533fd39dcd1d2c55d1abb0aee0a0d66dc888 (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0020, ADR 0039
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8 · outras delegações
- E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E10.17, E10.18, E10.19, E10.20, E11.1, E11.2, E11.3, E11.4, E11.5, E11.6, E11.7, E11.8, E11.9, E11.10, E11.11, E11.12, E11.13, E11.14, E11.15, E11.16, E11.17, E12.1 · outras delegações
- E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E12.9, E12.10, E12.11, E12.12, E12.13, E12.14, E12.15, E12.16, E12.17, E12.18, E12.19, E12.20, E12.21, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5 · outras delegações
- E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E15.14, E15.15, E15.16, E15.17, E15.18, E15.19, E15.20, E15.21, E15.22, E15.23, E16.1, E16.2, E16.3, E16.4, E16.5, E16.6, E16.7, E16.8, E16.9, E16.10, E16.11, E16.12, E16.13, E16.14, E17.1, E17.2, E17.3, E17.4, E17.5, E17.6, E17.7, E17.8 · outras delegações
- E17.9, E17.10, E17.11, E17.12, E18.1, E18.2, E18.3, E18.4, E18.5, E18.6, E18.7, E18.8, E18.10, E18.11 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/hml-diag/server/src/modulos/businessmap/coleta.ts` · existe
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
