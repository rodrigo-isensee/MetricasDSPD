Agente destino: forge:ux-designer
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E1.1

## Objetivo
Discovery da escolha exibida x complementar na aba Preferências.

## Entregar
- "E1.1 (ux-designer): discovery da escolha exibida x complementar em Preferências: o que existe hoje (métricas ativas, bloco Métricas complementares), proposta e protótipo para o dono validar; perguntas ao dono se houver." (E1.1)
- (E1.1) Ordem do dono de 26/11 no bloco Decisões do pedido. Leia no front (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661, develop do front a8f62b82 (outro repositório)) como funcionam hoje a aba Preferências (métricas ativas), o bloco recolhido Métricas complementares e onde a escolha é guardada (navegador, servidor). Proponha como a pessoa escolhe, para cada métrica ativa, exibida no painel ou em Métricas complementares (controle, agrupamento por painel, padrão de cada métrica, restaurar padrão, acessibilidade e 375 px), com protótipo HTML estático em docs/ux/prototipos/117-preferencias/ e especificação em docs/ux/117-preferencias-exibidas.md neste repositório, com critérios de aceite. Se houver dúvida que só o dono responde (vale por pessoa ou para todos; padrão), escreva a pergunta com opções e recomendação, sem decidir. Só documento, sem commit. Prova de arquivo pode ser por Glob.
- (E1.1) (E1) aqui, desenho. (E2) aqui, onde fica guardado.
- arquivos: docs/ux/117-preferencias-exibidas.md, docs/ux/prototipos/117-preferencias/

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- (o pedido não tem outra etapa)

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/117-preferencias-exibidas.md · existe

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
