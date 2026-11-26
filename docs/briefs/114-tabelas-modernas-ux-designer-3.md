Agente destino: forge:ux-designer
Pedido: 114-tabelas-modernas
Tipo: review
Etapa: review   Cobre: E2.5

## Objetivo
Revisão de UX do L1 das tabelas no head 352f959a (outro repositório).

## Entregar
- "E2.5 (ux-designer): revisão de UX do L1 das tabelas no head 352f959a (outro repositório)." (E2.5)
- (E2.5) Lote L1 de docs/architecture/114-tabelas-modernas.md e da especificação docs/ux/114-tabelas-modernas.md (neste repositório): SeletorLinhas (5, 10 padrão, 25, 50, Todas) e rodapé Mostrando N de T no TabelaDados, some com 5 linhas ou menos, não aparece com limite, linhasVisiveis fixo nem ordemFixa; docs/tecnica/tabela-dados.md. Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, commit 352f959a (outro repositório), base develop do front a8f62b82 (outro repositório)). NÃO rode o pnpm run pronto inteiro; vitest dos arquivos tocados com --maxWorkers=1; mutantes numa cópia própria. Parecer na worktree, sem commit. Revisão de UX pelo código contra o protótipo aprovado: rótulo, rodapé, posição do seletor, 375 px. Parecer em docs/ux/revisoes/. Prova de arquivo pode ser por Glob.
- (E2.5) (E1) aqui, linhas visíveis. (E2) nada aqui. (E3) nada aqui. (E4) aqui, componente comum.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
