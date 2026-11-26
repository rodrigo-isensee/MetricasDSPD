Agente destino: forge:software-architect
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E1.1

## Objetivo
Inventário dos agrupamentos por cartão e roteiro só de leitura da API da homolog.

## Entregar
- "E1.1 (software-architect): inventário dos agrupamentos por cartão a partir do código, com a definição de cada um, e um roteiro só de leitura da API da homolog (lista de URLs GET por cartão e o que conferir) para o assistente rodar." (E1.1)
- (E1.1) Ordem do dono no bloco Decisões do pedido (depois do erro do AP-PROJETO, K-668: a bateria conferiu a conta e não o significado). Leia o código (back: worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back, develop e2216dd4 (outro repositório); front: /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661, develop a8f62b82 (outro repositório)) e escreva docs/architecture/118-varredura-de-sentido.md neste repositório com: (1) para CADA cartão de todos os painéis (Operacional, Tático, Estratégico, Sustentação, Apontamento, Visão geral, Espera invisível, Métricas complementares) cada agrupamento ou dimensão (projeto, tipo, equipe, setor, sistema, área, prioridade, classe, etapa, motivo e outros), a definição que o código usa hoje (de onde vem: campo, tabela, filtro, regra), e se essa definição está escrita em decisão do dono, no briefing ou numa ADR, ou se é suposição do código; (2) um roteiro só de leitura para o assistente rodar contra a API da homolog (lista de URLs GET por cartão, com os parâmetros de período padrão, e o que extrair de cada resposta: quantos grupos, os 10 maiores com a fatia, quanto vai para Outros ou Sem), sem .env, sem banco direto, sem dado de pessoa no que for gravado (nomes de pessoas nunca entram; só contagens e rótulos de grupo que não sejam pessoa); (3) a lista dos agrupamentos que já parecem suspeitos só pela leitura do código. Só documento, sem commit. Regras invioláveis valem (nenhuma visão por pessoa; BusinessMap e Acelerato nunca se misturam).
- (E1.1) (E1) aqui, inventário. (E2) aqui, roteiro da API. (E3) aqui, suspeitos. (E4) aqui, só leitura.
- arquivos: docs/architecture/118-varredura-de-sentido.md

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- (o pedido não tem outra etapa)

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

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
