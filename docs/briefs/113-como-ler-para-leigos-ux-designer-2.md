Agente destino: forge:ux-designer
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-como-ler-demais   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E8.1

## Objetivo
K-586, textos para leigos do Tático, Estratégico e Sustentação.

## Entregar
- "E8.1 (ux-designer): K-586, textos para leigos do Tático, Estratégico e Sustentação." (E8.1)
- (E8.1) (E8) aqui, só Tático, Estratégico e Sustentação. (E1) (E2) (E3) mesma regra. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k586-demais (branch docs/113-como-ler-demais) (base origin/develop ce224f15). Urgente para o dono. Outro ux-designer faz em paralelo o painel Operacional (docs/ux/113-como-ler-leigos.md, ainda em escrita); você faz os painéis Tático, Estratégico e Sustentação em docs/ux/113-como-ler-leigos-demais.md. Regra do dono para cada cartão: (1) todo termo técnico do gráfico, da legenda ou da frase-resumo (P50, P85, P95, mediana, percentil, razão agregada, vazão, WIP, lead time, ciclo, compromisso, dias úteis etc.) explicado no Como ler em frase simples, com exemplo usando os números do próprio gráfico (ex.: P85 = 85 de cada 100 demandas ficaram prontas em até X dias; é o prazo seguro para prometer); (2) o que é medido em uma ou duas frases: o que conta, onde começa e onde termina; (3) explicação no próprio cartão, não em página separada; (4) rótulos do dia a dia junto do termo técnico (normalmente com P50, quase sempre com P85). Para cada cartão: texto atual e proposto. Leia os textos atuais no front, só leitura, em /home/rodrigoisensee/MetricasDSPD-wt/front-f6b-e2e (web/src/content/catalogo-metricas.ts e termos.ts, web/src/features/complementares/notas.ts e os cartões de cada painel). Não mude cálculo nem número; nenhuma frase fala de pessoa. Você não tem Bash: o forge-check docs fica com o assistente.  Sem commit (o assistente commita).
- arquivos: docs/ux/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E8.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 7beca96c97bce648d552738e97ae1e1327b9697ee61031ed3b3f13f48f21b650 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1, E5.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k586-demais/docs/ux/design-system.md` · existe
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
