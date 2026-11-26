Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E3.1

## Objetivo
Cartas de teste exploratório na homolog para o assistente executar (E5).

## Entregar
- "E3.1 (qa-engineer): cartas de teste exploratório por sessão (Operacional e Tático primeiro, depois Sustentação e Apontamento) para o assistente executar na homolog, e depois a triagem do que ele viu em defeitos com passos e evidência." (E3.1)
- (E3.1) (E5) Pedido do dono (bloco Decisões de 26/11 14:11). Você não alcança a homolog: escreva cartas de teste por sessão (missão, onde ir, o que variar, o que observar, o que anotar) em docs/qa/118-exploratorio.md, Operacional e Tático primeiro, depois Sustentação e Apontamento. Cubra: filtros (período, equipe, setor, tipo, projeto, combinações, limpar), Como ler, Ver como tabela, Recolher/Mostrar, Mais métricas, links entre cartões, tela pequena, recarregar a URL filtrada, voltar e avançar do navegador. O que procurar: número absurdo, cartão vazio sem motivo, erro, texto errado ou contraditório, filtro que zera tudo, total que não bate entre cartões, lentidão. O assistente executa só leitura, sem nome de pessoa, sem exportar; peça a ele, em cada carta, a forma de devolver (passos, URL sem dado pessoal, o que viu). Use como insumo o que já foi capturado em /home/rodrigoisensee/pedidos-assistente/varredura-118/ e simulacao-118/ para não repetir. Só documento, sem commit.
- (E3.1) A triagem do que o assistente devolver vem num passo seguinte. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E3.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 4112790b86bc2e678d25a2ab670a2bc9a5847556ee62239d506a9a5bdd15f8e8 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
