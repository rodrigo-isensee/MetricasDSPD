Agente destino: forge:qa-engineer
Pedido: 116-setor-no-acelerato
Tipo: qa
Etapa: qa   Cobre: E2.4

## Objetivo
QA do B1 do pedido 116 no head a9c50453 (outro repositório).

## Entregar
- "E2.4 (qa-engineer): QA do B1 do pedido 116 (lista setor_equipe) no head a9c50453." (E2.4)
- (E2.4) Lote B1 de docs/architecture/116-setor-no-acelerato.md (neste repositório) com o conteúdo da decisão do dono P-116-2: setor_equipe no acelerato-dominio.json (14 pares; 6 equipes sem setor), validação em dominio-acelerato.ts (lista fechada dos 6 setores do BusinessMap só como nomes, P-116-1 = 4a), fora dos hashes da coleta. Worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-116 (branch feature/116-b1-setor-equipe, commit a9c50453 (outro repositório), base develop do back ec5090c5 (outro repositório)). BusinessMap e Acelerato nunca se misturam (nenhuma leitura de dspd_bm). NÃO rode o pnpm run pronto inteiro; vitest de tests/dominio-acelerato com --maxWorkers=1; mutantes numa cópia própria. Parecer na worktree, sem commit. QA: os 14 pares, as 6 equipes fora, rótulo fora da lista recusado, código de equipe inexistente recusado, recorte e vocabulário iguais. Parecer em docs/qa/.
- (E2.4) (E1) aqui, lista. (E2) aqui, origem do dado. (E3) nada aqui.

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E2.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até 5913fb967ba7804f0c3494a9badfc76db12fad471d0f9070e68de92be5341a39 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1-116/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
