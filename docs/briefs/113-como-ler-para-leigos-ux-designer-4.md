Agente destino: forge:ux-designer
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-o3-grafico   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E12.1

## Objetivo
K-594, gráfico do Tempo de ciclo (O3) mais claro.

## Entregar
- "E12.1 (ux-designer): K-594, gráfico do Tempo de ciclo (O3) mais claro." (E12.1)
- (E12.1) (E12) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k594-o3 (branch docs/113-o3-grafico) (base origin/develop ce224f15). URGENTE (homolog do dono hoje): o dono acha ilegível o gráfico do Tempo de ciclo (O3, web/src/features/operacional/components/CartaoO3.tsx no front, só leitura em /home/rodrigoisensee/MetricasDSPD-wt/front-113-o1) e quer um gráfico de leitura mais clara para leigos. Leia o gráfico atual e os componentes de gráfico que já existem em web/src/components/charts e proponha em docs/ux/113-o3-grafico.md, em no máximo 15 minutos: o problema de leitura do atual, o gráfico novo (preferindo reusar um componente existente, por exemplo barras de quantos itens terminaram em cada faixa de dias, com as linhas tempo típico P50 e prazo seguro P85 marcadas e rotuladas em palavras simples), o que some, o que fica (tabela, percentis, amostra), o texto de leitura de uma frase e os critérios de aceite. Sem mudar cálculo nem número; Story, frente e projeto nunca no mesmo histograma; nenhuma frase fala de pessoa. Você não tem Bash.  Sem commit (o assistente commita).
- arquivos: docs/ux/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E12.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 33fb51734351c1fea6cc27f42d79251338a2a7c0e201566d7194caa3d98d3ebf (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E4.1, E4.2, E4.3, E4.4, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E8.1, E9.1, E9.2, E10.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k594-o3/docs/ux/design-system.md` · existe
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
