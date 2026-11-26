Agente destino: forge:ux-designer
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E1.2

## Objetivo
Ajustar a especificação e o protótipo das tabelas à decisão 1b do dono (P-114-1).

## Entregar
- "E1.2 (ux-designer): ajuste da especificação e do protótipo pela decisão 1b do dono (P-114-1), com as condições do time." (E1.2)
- (E1.2) Decisão do dono P-114-1 = 1b (todas as colunas ordenam, inclusive horas, nas 4 tabelas com pessoa), no bloco Decisões do pedido, com a aplicação do time: ordem padrão por nome ao abrir; ordenar por horas só por clique da pessoa; sem barra na célula, sem número de posição e sem destaque de primeiro ou último nessas tabelas. Atualize docs/ux/114-tabelas-modernas.md (critérios de aceite e a seção das tabelas com pessoa) e o protótipo docs/ux/prototipos/114-tabelas/index.html (a cena da tabela com pessoa passa a ser a 1b com as condições; tire a comparação A e C). Decisões de menor peso pelo time (registre na especificação): não guardar a escolha de linhas entre visitas; densidade compacta fica para depois. Só documentos, sem testes nem instalação, sem commit.
- (E1.2) (E1) aqui, desenho. (E2) aqui, desenho. (E3) aqui, protótipo. (E4) aqui, desenho.
- arquivos: docs/ux/114-tabelas-modernas.md, docs/ux/prototipos/114-tabelas/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E1.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até e18cd874c7341ed9245d648dbee94a95448f393631581e87c7e3745a000416e7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/ux/114-tabelas-modernas.md · existe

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
