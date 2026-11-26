Agente destino: forge:software-architect
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E1.2

## Objetivo
Desenho da marcação para todos: cada métrica aparece no painel ou fica em Métricas complementares, guardada no servidor.

## Entregar
- "E1.2 (software-architect): desenho da marcação para todos (painel ou Métricas complementares) guardada no servidor, pela decisão P-117-1, com o ajuste mínimo da especificação de UX." (E1.2)
- (E1.2) Decisão do dono P-117-1 no bloco Decisões (26/11 12:23): o protótipo da UX (docs/ux/117-preferencias-exibidas.md e docs/ux/prototipos/117-preferencias/) não serve; ele quer só uma marcação simples por métrica na aba Preferências: aparece no painel (padrão) ou fica escondida dentro de Métricas complementares; vale PARA TODOS (definida uma vez, todos veem igual), guardada no servidor; sem seletor por pessoa nem etiqueta Escolha sua. Leia o front (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661, develop do front a8f62b82 (outro repositório); preferências em localStorage, porta FontePreferencias, catálogo packages/contratos/src/cartoes.ts campo grupo, núcleo montado à mão em cada página) e o back (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back, develop e2216dd4 (outro repositório)). Desenhe: onde a marcação fica no servidor (tabela ou referência versionada; hoje a API é só leitura?), quem pode mudar (o painel não tem login: isso é pergunta de segurança e ao dono, com opções e recomendação, por exemplo a marcação versionada no repositório mudada pelo time a pedido do dono, ou uma rota de escrita protegida), contrato, como o front passa a montar o painel pela marcação, e os lotes (node-backend, react-frontend, um comportamento por lote, até 10 arquivos, testes e oráculo). Ajuste a especificação de UX ao pedido simples (uma caixa por métrica, sem os extras), na mesma pasta, marcando o que saiu. Regras invioláveis valem. Saída: docs/architecture/117-preferencias-exibidas.md neste repositório. Só documento, sem commit.
- (E1.2) (E1) aqui, desenho. (E2) aqui, onde fica guardado.
- arquivos: docs/architecture/117-preferencias-exibidas.md, docs/ux/117-preferencias-exibidas.md

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E1.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ebd6e510606a7b2dc7b9765a1ca74655bdaf471197b624f0224e616fe62cacfa (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/ux/117-preferencias-exibidas.md · existe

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
