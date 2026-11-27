Agente destino: forge:qa-engineer
Pedido: 114-tabelas-modernas
Tipo: qa
Etapa: qa   Cobre: E2.31

## Objetivo
Revalida o QA do L4a2 e do L4b. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m.

## Entregar
- "E2.31 (qa-engineer): revalida o QA do L4a2 e do L4b depois da volta única." (E2.31)
- (E2.31) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b (branch local feature/114-l4b-tatico-estrategico; história reescrita na volta E2.29 sobre 76757bf (outro repositório): L4a2 0f9523e (outro repositório), L4b1 Tático 454988c (outro repositório), L4b2 complementares 268cddc (outro repositório), pareceres 90d66a3 (outro repositório)). A volta: testes de Bloqueados na visão diária; teste de privacidade do T14 pelo nome acessível dos cabeçalhos (mesma lista, mesmo tamanho); testes novos em T4, T1, T10, T13, T12, T14, E6, E7, E9 e O2 (10 de 14 mutantes mortos); legendas dizem a ordem de abertura (UX A1); O2 ordena Situação e Bloqueado (UX A2); T5 sem barra na coluna Itens (UX A4, docs/tecnica/tabela-dados.md). O autor declara 4 mutantes equivalentes: T1, T10 e T13 sem ordemFixa (nenhuma coluna ordena e até 5 linhas) e T4 sem amostraInsuficiente (as linhas insuficientes já têm null, que vai ao fim). Teste leve (até 3 arquivos, --maxWorkers=1; lote integrado rodando); node_modules por link temporário do front-115-textos-tatico (raiz, web e e2e), removido no fim. Commit fora do sandbox; a branch segue local, sem push. QA: seus A1 a A3 fechados; julgue os 4 equivalentes lendo o código (aceite ou rejeite com o motivo); rode você uma amostra dos 10 mortos numa cópia em subpasta própria do scratchpad. Parecer atualizado em docs/qa/114-l4b.md desta worktree.
- (E2.31) Sem mudar decisão de produto. (E1) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.31` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.32 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
