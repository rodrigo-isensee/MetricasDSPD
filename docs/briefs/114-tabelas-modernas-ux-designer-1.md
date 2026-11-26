Agente destino: forge:ux-designer
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E1.1

## Objetivo
Proposta de tabelas mais modernas (linhas por página, ordenar por coluna, layout com mais recursos) com protótipo para o dono validar.

## Entregar
- "E1.1 (ux-designer): discovery das tabelas: inventário das tabelas dos painéis, proposta de layout moderno, escolha de linhas por página e ordenação por coluna, protótipo para o dono validar; respeita a regra de não ranking individual." (E1.1)
- (E1.1) Ordem do dono de 26/11 (bloco Decisões do pedido). Inventário das tabelas dos painéis no repositório do front (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/front-113-k651, develop do front 039a6ac2 (outro repositório); a tabela comum com rolagem interna do K-625 já existe ali). Para cada tabela: painel, card, colunas, se tem dado de pessoa.
- (E1.1) Proposta única para o componente comum: escolha de linhas visíveis (padrão 10, como o K-651; opções sugeridas por você), ordenação ao clicar no título da coluna (crescente, decrescente, volta ao padrão) com teclado e leitor de tela (aria-sort), cabeçalho fixo, e o layout mais moderno com os recursos que você julgar (densidade, zebra ou divisórias, alinhamento de números, destaque de linha ao passar, estado vazio, barras dentro da célula, chips, responsivo a 375 px). Mostre antes e depois.
- (E1.1) Regra inviolável do CLAUDE.md: nenhuma métrica serve para avaliação individual; nada de ranking individual como visão principal. Nas tabelas com pessoa (ex.: Capacidade por pessoa, Apontamento), proponha como a ordenação fica sem virar ranking (ex.: ordem padrão por nome, sem ordenar por coluna de valor), como opção e com recomendação; a decisão vai ao dono.
- (E1.1) Protótipo navegável em HTML estático em docs/ux/prototipos/114-tabelas/ (neste repositório) e a especificação em docs/ux/114-tabelas-modernas.md. Sem commit.
- (E1.1) (E1) aqui, desenho. (E2) aqui, desenho. (E3) aqui, protótipo. (E4) aqui, desenho do componente comum.
- arquivos: docs/ux/114-tabelas-modernas.md, docs/ux/prototipos/114-tabelas/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: inteiro (é curto)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- (o pedido não tem outra etapa)

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/ux/114-tabelas-modernas.md` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
