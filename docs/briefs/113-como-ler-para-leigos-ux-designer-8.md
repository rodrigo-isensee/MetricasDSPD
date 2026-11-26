Agente destino: forge:ux-designer
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-revisao-graficos   Base: develop   Base-sha: a7716db93f214c3dee78dccf3f34f4eab21ba01d
Etapa: codigo   Cobre: E18.1

## Objetivo
K-605, revisão geral dos gráficos para leigos (documento).

## Entregar
- "E18.1 (ux-designer): K-605, revisão geral dos gráficos para leigos (documento)." (E18.1)
- (E18.1) (E18) aqui, só o documento. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. (E17) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k605-graficos (branch docs/113-revisao-graficos) (base origin/develop a7716db9; código do front, só leitura, em /home/rodrigoisensee/MetricasDSPD-wt/front-113-dica, gitlab-front/develop a46d8477 (outro repositório)). Pedido do dono (21:36): revisão geral de todos os gráficos de todos os painéis (Operacional, Tático, Estratégico, Sustentação, Apontamento, Complementares) para melhorar e clarificar a leitura para leigos. Entregue SÓ o documento docs/ux/113-revisao-graficos.md nesta worktree, para o dono validar antes de qualquer código: (1) inventário de cada gráfico: o que pergunta, tipo, séries, legenda, eixos, dica do mouse e frase-resumo, lido do código do front (web/src/features e web/src/components/charts); (2) critérios únicos de leitura, a partir do que o dono pediu hoje: uma pergunta por gráfico respondida na frase de cima; poucas séries; cores sólidas e distintas; dica com o total e depois o detalhe; eixos com unidade em palavras; nenhuma sigla sem explicação no Como ler; percentis na régua de cada 100 com tempo típico, prazo seguro e limite do normal; mês em andamento sempre marcado; amostra pequena explicada (decisão 11a); (3) achados priorizados pelo impacto na leitura, com proposta concreta por gráfico (trocar tipo, cortar séries, mudar rótulo, mudar a frase), começando pelos que o dono citou: O9 (seis linhas de P50 e P85), O5 (mediana x razão agregada), S5 (evolução só com setembro), S3 (frase x barra), Horas por tipo (Sem tipo); (4) a proposta de lotes pequenos por gráfico ou família. Nenhuma proposta muda cálculo nem cria métrica individual; dúvida de regra vira pergunta ao dono com recomendação, uma por vez.  Sem commit (o assistente commita).
- arquivos: docs/ux/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E18.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 772f507f9b5f96aad9a36462e4df444a4c0766a2ab7c91cd2b0cbd301a764cae (24 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0020, ADR 0039

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8 · outras delegações
- E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E11.1, E11.2, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12 · outras delegações
- E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E16.1, E16.2, E16.3, E17.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k605-graficos/docs/ux` · existe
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
