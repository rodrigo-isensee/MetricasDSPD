Agente destino: forge:qa-engineer
Pedido: 117-preferencias-exibidas
Tipo: qa
Etapa: qa   Cobre: E2.4

## Objetivo
QA do B1 do 117 no head 57bafb58 (outro repositório).

## Entregar
- "E2.4 (qa-engineer): QA do B1 do 117 no head 57bafb58." (E2.4)
- (E2.4) Lote B1 de docs/architecture/117-preferencias-exibidas.md (neste repositório; aprovado na E1.6): packages/contratos/src/exibicao.ts (LUGARES, marcacaoExibicaoSchema estrito na escrita, corpoMarcacaoExibicaoSchema do PUT, MARCACAO_PADRAO, lerMarcacaoExibicao tolerante, lugarEfetivo único), index.ts e exibicao.test.ts (15 casos). Worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-117 (branch feature/117-b1-exibicao-contrato, commits c24c1427 (outro repositório) e 57bafb58 (outro repositório), base develop do back c41d51b9 (outro repositório)). Decisões do dono no bloco Decisões. NÃO rode o pnpm run pronto inteiro; vitest de packages/contratos com --maxWorkers=1; mutantes numa cópia própria. Parecer na worktree, sem commit. QA: os casos do desenho (vazio = catálogo, id de outro painel, percepcao, chave e lugar desconhecidos, retirado mapeado, revisao inválida) na escrita e na leitura. Parecer em docs/qa/.
- (E2.4) (E1) aqui, contrato. (E2) nada aqui.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0008, ADR 0003
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1-117/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
