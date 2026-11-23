Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-wip-diagnostico   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E4.1

## Objetivo
K-587, diagnóstico do WIP zerado no Operacional.

## Entregar
- "E4.1 (software-architect): K-587, diagnóstico do WIP zerado no Operacional." (E4.1)
- (E4.1) (E4) diagnóstico aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E5) nada aqui. (E6) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k587-wip (branch docs/113-wip-diagnostico) (só leitura; base origin/develop ce224f15). O dono vê o cartão Trabalho em progresso e limite (O1) do Operacional com 0 itens em andamento, havendo trabalho em andamento (decisão 2a), e diz que o limite é de 2 itens por pessoa do time. Só leitura, sem mudar arquivo: siga o O1 de ponta a ponta (cálculo em packages/metricas, rota e serviço do server, coleta do BusinessMap e o que define em andamento, e a tela no front em /home/rodrigoisensee/MetricasDSPD-wt/front-f6b-e2e) e diga a causa provável do zero (cálculo, dado faltando na coleta, filtro, corte de dados de 2025 da ADR 0037 ou configuração), com arquivo e linha. Diga de onde vem hoje o limite e de onde viria o número de pessoas de cada time para limite = 2 por pessoa, sem dado individual (só a contagem, nunca nomes; ver as regras invioláveis do CLAUDE.md). Se a correção depender de regra de negócio, escreva a pergunta ao dono com opções. Responda só no relatório.  Sem commit (o assistente commita).
- arquivos: nenhum (só relatório)

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E4.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 7beca96c97bce648d552738e97ae1e1327b9697ee61031ed3b3f13f48f21b650 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k587-wip/docs/ux/design-system.md` · existe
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
