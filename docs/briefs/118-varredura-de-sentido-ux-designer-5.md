Agente destino: forge:ux-designer
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E6.30

## Objetivo
Revisão de UX do grupo FF (só leitura).

## Entregar
- "E6.30 (ux-designer): revisão de UX do grupo FF no head 3569f8b (outro repositório) (só leitura)." (E6.30)
- (E6.30) (E5) Grupo FF (front do Apontamento) em 3569f8b (outro repositório), commits sobre a develop do front b4c8465 (outro repositório), na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-ff (branch fix/118-ff-apontamento): K-730 cabeçalho com 1 a 3 pessoas (decisão do dono P-S4-1; contagem de kpis.pessoasAtivas); K-721 frase do AP-TIPO e AP-SUBGRUPO nomeia a sem classificação quando lidera; K-723 De e Até preenchidos e máximo no fim da janela; K-724 Mostrando todos volta ao padrão ao mudar o recorte; K-725 tipo na URL com o slug do Operacional quando o rótulo coincide (casamento por rótulo sem acento: julgue se é inferência de regra, o que o projeto proíbe); K-726 aviso do Copiar link reescrito no CabecalhoPainel compartilhado. Atenção: tabelas e textos com pessoa seguem a ADR 0020 e a P-114-1; nada de ranking nem comparação. Você não roda comandos: o diff está em /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/ux-ff.diff. Confira linguagem de leigo, o cabeçalho com poucas pessoas, a frase da sem classificação e o aviso do Copiar link. Revisão em docs/ux/revisoes/118-ff.md (neste repositório MetricasDSPD). Sem commit.
- (E6.30) Nada além da revisão. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.30` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13, E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19 · outras delegações
- E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-ff/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
