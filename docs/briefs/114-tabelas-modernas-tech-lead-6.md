Agente destino: forge:tech-lead
Pedido: 114-tabelas-modernas
Tipo: review
Etapa: review   Cobre: E2.20

## Objetivo
Revalida a L1 e prepara as empilhadas.

## Entregar
- "E2.20 (tech-lead): revalida o review da L1 depois da volta E2.19 e prepara as branches empilhadas L2 a L4a para o lote." (E2.20)
- (E2.20) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, head f4fd477 (outro repositório)): a volta E2.19 juntou a develop do front 0ac6217 (outro repositório) no merge c0325f3 (outro repositório) e mudou só testes: dez-maiores.test.tsx e sem-projeto-fixo.test.tsx passaram a achar a região por data-testid projetos-mostrando, porque o cartão AP-PROJETO tem agora três regiões role=status (projetos-mostrando do 097, a contagem do SeletorLinhas novo e uma sr-only). Revalide: (1) o delta (merge sem perda das duas pontas, testes ainda exigem o que o CA-35 e o K-341 pedem); (2) se três regiões de anúncio no mesmo cartão é aceitável para leitor de tela ou vira achado (decisão do dono P-114-P1 = 1a: o seletor de linhas substitui o Expandir); (3) as branches empilhadas L2 a L4a: diga a ordem e os passos para elas receberem a develop nova e este commit de teste antes do lote (o autor sugere merge da develop mais cherry-pick de f4fd477 (outro repositório)), e se o lote deve levar a ponta L4a com tudo. Vitest só com load1 abaixo de 9, --maxWorkers=1. Parecer atualizado no review da L1 na worktree (docs/reviews/114-l1-linhas-visiveis.md ou o nome que já existe), commit e push fora do sandbox.
- (E2.20) Nada novo de código. (E1) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.20` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
