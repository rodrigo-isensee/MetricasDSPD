Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-aviso-e-sem-tipo   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E15.12

## Objetivo
K-598 aviso dos chamados fora do recorte e K-599 Sem tipo nas horas.

## Entregar
- "E15.12 (software-architect): K-598 aviso dos chamados fora do recorte e K-599 Sem tipo nas horas." (E15.12)
- (E15.12) (E15) e (E16) aqui, só desenho. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k598-k599 (branch docs/113-aviso-e-sem-tipo) (base origin/develop ce224f15). Desenhe em docs/architecture/113-aviso-e-sem-tipo.md nesta worktree dois itens pequenos. (1) K-598, decisão 8a do dono: manter o recorte da Sustentação nas 2 organizações do DSPD (ADR 0023 item 5) e mostrar na Sustentação o aviso de quantos chamados SSSC das equipes do DSPD ficaram fora (a coleta achou 628); diga de onde vem esse número hoje (tabela, consulta, contrato), se a API já o entrega ou o que falta no back, no contrato e no front, sem dado de pessoa, só contagem, Acelerato sem mistura com BusinessMap, e como ele convive com a regra só Incidente (7a): o aviso conta só incidentes? (se for regra de negócio, vire pergunta ao dono com recomendação). (2) K-599: nas horas por tipo do Apontamento, cerca de 15 por cento das horas ficam Sem tipo: 10,3 por cento em cards cujo último registro coletado não tem type_id (causa provável: coluna da migração 0029 criada sem preencher o passado; releitura só até 12 meses) e 5,2 por cento com type_id sem categoria (tipo não mapeado na referência). Proponha o preenchimento do passado sem sobrescrever histórico (carga incremental) e o mapeamento dos tipos faltantes (lista vem do dono ou da referência?), com consultas só de contagem para o assistente confirmar na homolog. Lotes de até 150 linhas, testes e o que review, QA e segurança devem olhar. Você não tem terminal: provas por comando ficam como não executadas. Não leia .env. Não commite. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E15.12` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 8ca38a747d56bb5710268b295ec278b015db5eac47fa35f2a74a296641fc3c35 (15 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8 · outras delegações
- E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E11.1, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12, E14.1, E14.2, E14.3, E15.1, E15.2 · outras delegações
- E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E16.1, E16.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k598-k599/docs/architecture/adr` · existe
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
