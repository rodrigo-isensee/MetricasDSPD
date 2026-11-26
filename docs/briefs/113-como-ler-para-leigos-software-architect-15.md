Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-campos-sem-dado   Base: develop   Base-sha: 2d6a06255b5ae44d5965fe51fd13962b40af1a08
Etapa: codigo   Cobre: E18.32

## Objetivo
diagnóstico: O14 em branco, O27 aguardando carga e S10 sem dados sem filtro, na homolog.

## Entregar
- "E18.32 (software-architect): diagnóstico: O14 em branco, O27 aguardando carga e S10 sem dados sem filtro, na homolog." (E18.32)
- (E18.32) (E18) aqui, O14, O27 e S10 sem dado na homolog. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. (E17) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/campos-sem-dado (branch docs/113-campos-sem-dado) (base develop 2d6a0625). Bugs do dono gravados no pedido (24/11 ~21h35 a ~21h45), com prioridade. (1) O14 Origem da demanda: gráfico em branco, texto 4.100 demandas do período sem origem informada, maior que a base de 3.315 entregues e 2.385 criadas; ele quer também um totalizador por origem. Hipótese: o campo personalizado 49 (Origem da Demanda) não chega aos cards na homolog ou a leitura quebrou; e a conta usa base diferente. (2) O27 Causa raiz: Sem dado real, Aguardando a carga do campo Causa Raiz (campo 48 já no bm:ref-sync); ache se é o mesmo caminho do campo personalizado ou só o O27 marcado sem dado real. (3) S10 Fila de atribuição (Acelerato): sem dados sem filtro; coleta de hoje leu 52 chamados e 242 etapas; desde a subida conta só Incidente. Ache se o recorte só Incidente zerou o S10, se a etapa de atribuição existe nos incidentes, se a marca de critério corta a janela, ou outra causa. Leia o14.ts, o27.ts, packages/metricas/src/acelerato/s10.ts, o coletor e o projetor dos campos personalizados, server/src/modulos/metricas/parte-sem-dado.ts. Escreva docs/architecture/113-campos-sem-dado.md: causa provável de cada um com arquivo e linha, consultas só de leitura (sem coluna de pessoa) que o assistente roda na homolog para confirmar, a correção (código, comando no pod na forma node --import tsx src/entradas/..., ou pergunta ao dono com recomendação se mexer em regra), lotes e previsão. Não rode testes (máquina carregada). Sem código. Grave com Write. Carga: a máquina é compartilhada com lotes de integração; o dono liberou a máquina (23/11 21:30): não espere a carga baixar, rode já; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E18.32` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 2ceb276dc5ad65dd4ecbc8cbb227b4ee1d3f645b6c1cf688f8a73cc7aba23759 (39 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0039, ADR 0023, ADR 0020, ADR 0003, ADR 0033

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E3.20, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7 · outras delegações
- E8.8, E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E10.17, E10.18, E10.19, E10.20, E10.21, E10.22, E10.23, E10.24, E10.25, E10.26, E10.27, E10.28, E10.29, E10.30, E10.31, E10.32, E10.33, E10.34, E10.35, E10.36, E10.37 · outras delegações
- E10.38, E10.39, E10.40, E10.41, E10.42, E10.43, E10.44, E10.45, E10.46, E10.47, E11.1, E11.2, E11.3, E11.4, E11.5, E11.6, E11.7, E11.8, E11.9, E11.10, E11.11, E11.12, E11.13, E11.14, E11.15, E11.16, E11.17, E11.18, E11.19, E11.20, E11.21, E11.22, E11.23, E11.24, E11.25, E11.26, E11.27, E11.28, E11.29, E11.30 · outras delegações
- E11.31, E11.32, E11.33, E11.34, E11.35, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E12.9, E12.10, E12.11, E12.12, E12.13, E12.14, E12.15, E12.16, E12.17, E12.18, E12.19, E12.20, E12.21, E12.22, E12.23, E12.24, E12.25, E12.26, E12.27, E12.28, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7 · outras delegações
- E13.8, E13.9, E13.10, E13.11, E13.12, E13.20, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E15.14, E15.15, E15.16, E15.17, E15.18, E15.19, E15.20, E15.21, E15.22, E15.23, E15.24, E15.25, E15.26, E15.27, E16.1, E16.2, E16.3, E16.4 · outras delegações
- E16.5, E16.6, E16.7, E16.8, E16.9, E16.10, E16.11, E16.12, E16.13, E16.14, E16.15, E16.16, E16.17, E16.18, E16.19, E16.20, E16.21, E16.22, E16.23, E16.24, E16.25, E16.26, E16.27, E16.28, E16.29, E16.30, E16.31, E16.32, E16.33, E16.34, E17.1, E17.2, E17.3, E17.4, E17.5, E17.6, E17.7, E17.8, E17.9, E17.10 · outras delegações
- E17.11, E17.12, E18.1, E18.2, E18.3, E18.4, E18.5, E18.6, E18.7, E18.8, E18.10, E18.11, E18.12, E18.13, E18.14, E18.16, E18.17, E18.18, E18.19, E18.20, E18.21, E18.22, E18.23, E18.24, E18.25, E18.26, E18.27, E18.28, E18.29, E18.30, E18.31 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/campos-sem-dado/packages/metricas/src/businessmap/o14.ts` · existe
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
