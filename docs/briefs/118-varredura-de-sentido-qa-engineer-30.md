Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E6.48

## Objetivo
QA do grupo FB.

## Entregar
- "E6.48 (qa-engineer): QA do grupo FB." (E6.48)
- (E6.48) (E5) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-fb (branch fix/118-fb-filtros-navegacao, head 171c565 (outro repositório) sobre a develop do front b4c8465 (outro repositório)), 4 commits, um por cartão: K-681 (063a836 (outro repositório)) cartão recolhido mantém o aviso Não afetado por; K-687 (a23ec9a (outro repositório)) destinoComRecorte em lib/destinoCartao.ts: Leia junto leva o recorte (busca inteira entre Operacional e Sustentação; só os filtros que o destino oferece para Tático e Estratégico) e Ver todos os tipos da Visão geral abre na aba do segmento; K-691 (97e298e (outro repositório)) avisos de equipe fora do setor e De/Até sem período personalizado; K-689 (171c565 (outro repositório)) diálogo de Período fecha ao escolher e o de múltipla escolha diz que as marcações contam como um passo do Voltar (o autor escolheu dizer a regra em vez de mudar o histórico, deliberado desde o K-565). Regra inviolável: BusinessMap e Acelerato nunca se misturam; confira que levar o recorte do Operacional à Sustentação não faz filtro do fluxo agir na Sustentação (decisão do dono P-K671-1 vale para T7, T9 e EI-FL2). Atenção: o e2e SIS-CONS-02 (Leia junto) caiu num lote vizinho; o K-687 mexe nesses links. Antes de cada vitest confira uptime e só rode com o load1 abaixo de 9, com laço que espera; --maxWorkers=1. QA: vermelho na base e verde no head por cartão; mutantes nas guardas novas (destinoComRecorte, avisos, fechamento do diálogo); rode o e2e intensivo-sistemico.spec.ts SIS-CONS-02 com 1 worker no head. Parecer em docs/qa/118-fb.md na worktree.
- (E6.48) Período 4s no Estratégico fica fora. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.48` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.49 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-fb/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
