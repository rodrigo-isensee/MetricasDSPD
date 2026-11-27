Agente destino: forge:tech-lead
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.49

## Objetivo
Revalida o review dos textos do Tático.

## Entregar
- "E2.49 (tech-lead): revalida o review dos textos do Tático depois da volta E2.45 (rotuloProjeto sem ramo morto)." (E2.49)
- (E2.49) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico (branch fix/115-k660-textos-tatico, head 7398fe2 (outro repositório), antes 16c81b4 (outro repositório)): a volta E2.45 reescreveu web/src/features/tatico/rotuloProjeto.ts com dois Set (vistos e repetidos) para tirar o ?? 0 morto que derrubava a cobertura de ramos do lote; mesmo comportamento, vitest do arquivo com 100% de ramos. As falhas de e2e do lote foram carga (passaram sozinhas). Revalidação só do delta. A worktree tem node_modules. Antes de cada vitest espere num laço o load1 abaixo de 9; --maxWorkers=1. Review: comportamento igual (rotuloProjeto devolve o mesmo para nomes únicos, repetidos e Sem projeto), sem teto estourado, typecheck, eslint e prettier no diff. Parecer atualizado em docs/reviews/115-k660-textos-tatico.md na worktree.
- (E2.49) Os outros lotes do front ficam fora. (E1) (E3) nada aqui.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.49` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 81ad09b0ff1c1f3066e4890ea932c764680cb52d64bd9adfe7c8a7f5d448ac65 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.50 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
