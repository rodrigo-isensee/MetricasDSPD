Agente destino: forge:ux-designer
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-como-ler-leigos   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E1.1

## Objetivo
K-586, discovery: textos do Operacional para leigos.

## Entregar
- "E1.1 (ux-designer): inventário dos textos Como ler e Como é calculado de cada cartão do Operacional no repositório do front, glossário dos termos e proposta de texto para leigos, para o dono validar." (E1.1)
- (E1.1) (E1) (E2) (E3) cobertos aqui. (E4) nada aqui. (E5) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k586-como-ler (branch docs/113-como-ler-leigos) (base origin/develop ce224f15). O dono quer que um leigo entenda sozinho cada cartão do painel Operacional (inclusive os de sustentação mostrados nele, decisão 1a): o Como ler e o Como é calculado hoje não se explicam e citam P50, P85 e P95 sem dizer o que são. Leia os textos atuais no repositório do front, só leitura, em /home/rodrigoisensee/MetricasDSPD-wt/front-f6b-e2e (web/src/content/catalogo-metricas.ts e termos.ts, web/src/features/complementares/notas.ts, web/src/components/ui/LegendaPercentis.tsx e NotaMetodologica.tsx, cartões em web/src/features/operacional). Escreva docs/ux/113-como-ler-leigos.md com: (1) cada cartão do Operacional com o texto atual e o proposto de Como ler e de Como é calculado, frases curtas, sem jargão, com um exemplo de número; (2) um glossário único (P50, P85, P95, janela de 12 semanas, dias úteis, amostra mínima de 20 e o que mais aparecer), com exemplo do dia a dia; (3) onde o glossário aparece na tela, sem mudar layout. Não mude cálculo nem número; nenhuma frase fala de pessoa. O dono valida o documento antes da implementação. Você não tem Bash: o forge-check docs fica com o assistente.  Sem commit (o assistente commita).
- arquivos: docs/ux/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 7beca96c97bce648d552738e97ae1e1327b9697ee61031ed3b3f13f48f21b650 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E4.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k586-como-ler/docs/ux/design-system.md` · existe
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
