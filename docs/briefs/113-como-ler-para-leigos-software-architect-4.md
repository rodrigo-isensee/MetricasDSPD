Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-acelerato-recorte   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E15.2

## Objetivo
análise das contagens da coleta e do Sem tipo nas horas.

## Entregar
- "E15.2 (software-architect): análise das contagens da coleta e do Sem tipo nas horas." (E15.2)
- (E15.2) (E15) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k113-recorte (branch docs/113-acelerato-recorte) (só leitura; base origin/develop ce224f15). Só leitura, resposta só no relatório. (1) A coleta do Acelerato na homolog (coleta 25) contou fora_dominio_workflow 1166 e natureza_sem_prefixo 1045 (e chamado_sem_etapas 373, fora_dominio_tipo_prioridade 214): diga o que cada contagem significa no código (server/src/modulos/acelerato), se afeta algum número publicado e se pede ação (lista de domínio desatualizada, ref-sync, decisão do dono), considerando a decisão 7a (só Incidente) e o desenho docs/architecture/113-acelerato-so-incidente.md na worktree k597-incidente. (2) Horas por tipo no Apontamento: cerca de 17 por cento das horas têm type_id nulo em fato_apontamento e aparecem como Sem tipo. Diga as causas possíveis no código (recoleta, card sem tipo no BusinessMap, subtarefa ou worklog sem card, junção na projeção), com arquivo e linha, e a consulta só de contagem (sem id nem nome) que separa as causas. Você não tem Bash.  Sem commit (o assistente commita).
- arquivos: nenhum (só relatório)

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E15.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até a8bd73ee275ad36f7536a52a7d90f99cddb59f6a830daca4db73352dec77d43c (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039, ADR 0023

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E8.1, E9.1, E9.2, E10.1, E12.1, E13.1, E14.1, E15.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k113-recorte/docs/briefing-execucao-metricas.md` · existe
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
