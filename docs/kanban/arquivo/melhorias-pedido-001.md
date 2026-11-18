# Experimentos do pedido 001 (arquivo)

Arquivado em 2026-11-17 pelo agile-coach (pedido 108, E1.8, R-DECISAO, sem regra nova). Motivo comum: nenhuma tinha métrica do forge-placar, Mudança código:/texto: nem datas; o forge-placar comparar --antes 2026-10-09 --depois 2026-10-09 voltou inconclusivo (janelas sem delegação). A decisão usa o resultado da retro docs/retrospectivas/2026-10-10-001.md.

| ID | Hipótese | Mudança | Métrica | Critério de reversão | Início | Revisão | Resultado |
|---|---|---|---|---|---|---|---|
| M-001 | Limites menores onde há um único agente (QA 2, Aguardando validação 2) evitam fila e PRs acumulados | QA de 3 para 2; Aguardando sua validação de sem limite para 2 | Tempo médio na coluna (valores individuais até 20 itens); nº de cartões parados em QA e Aguardando | a definir | 2026-10-09 | Fim do pedido 001 | Em curso |
| M-002 | Dividir cartões grandes reduz idade do WIP e antecipa feedback do code review | K-004 em A1 (dados) e A2 (shell); fase B em 8 cartões por conjunto de métricas | Idade dos cartões em Em andamento; devoluções do Code review/QA | a definir | 2026-10-09 | Fim do pedido 001 | Em curso |
| M-003 | Tirar reuniões e cartões de processo do WIP libera vagas reais e limpa as métricas de fluxo | Faixa "Processo" fora do WIP e das métricas | WIP real de entrega no resumo; ausência de cartão de processo nos cálculos | a definir | 2026-10-09 | Fim do pedido 001 | Em curso |
| M-004 | Bloqueantes detectáveis por máquina deixam de chegar ao review | Portão `npm run pronto` + `npm run gate` antes do review | Bloqueantes "a máquina deveria ter pegado" por cartão | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-005 | Regras do briefing executáveis evitam erro de regra de negócio | Matriz `REGRAS_METRICA` + testes de propriedade | Bloqueantes de regra de negócio no review | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-006 | Lote pequeno reduz retrabalho e tempo de review | 1 cartão / 3–5 métricas / ~30 min | Bloqueantes por cartão; duração do review; rodadas | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-007 | Parecer imutável e controle de instâncias evitam perda de achados | Arquivo por rodada; checagem de atividade antes de relançar | Adendos; instâncias duplicadas | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-008/M-009 | Molde aprovado e checklist reduzem achados de UX | O4 de referência + checklist por cartão | Achados de UX altos/médios por painel | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-010 | QA em paralelo e por cartão evita gargalo | Aceitação antes; verificação de 15 min em paralelo ao review | Espera por QA; itens "verificar" | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-011 | Reunião curta por entrega mantém melhoria contínua | Ata por entrega | Atas por entrega | a definir | 2026-10-09 20:46 | Fim do 001 | — |
| M-012 | Instâncias paralelas na fase B encurtam o calendário sem subir o retrabalho | 3 instâncias de react-frontend (exceção ao WIP 1 por agente, aprovada pelo usuário) | Tempo até as 3 entregas; devoluções por integração | a definir | 2026-10-09 23:03 | Fim do 001 | Funcionou com ressalva (ver retro 001) |
| M-013 | Contar PRs, não cartões, no limite de Aguardando sua validação | Esclarecimento de política (proposto) | Cartões × limite no quadro | a definir | 2026-10-10 | Próximo pedido | Proposto |

## Decisão por proposta

- M-001: manter como política vigente (QA 2; o limite conta PRs, ver M-013). Evidência: retro 001, QA nunca passou de 1 cartão em fila. Sem métrica do placar: arquivada, não reaberta.
- M-002: manter como prática (cartões divididos). Evidência: retro 001, 0 devoluções por cartão da fase B no review r1. Arquivada.
- M-003: manter (faixa Processo fora do WIP). Evidência: retro 001, funcionou. Arquivada.
- M-004: manter o portão pronto; a lacuna (typecheck do e2e, CLS mobile) ficou para pedido próprio. Evidência: retro 001, parcial. Arquivada.
- M-005: manter a matriz de regras; parcial (1 bloqueante de regra, O7). Arquivada.
- M-006: manter lote pequeno. Evidência: retro 001, bloqueantes por cartão fase A 14, fase B 0 a 2. Arquivada.
- M-007: manter (parecer por rodada). Evidência: retro 001, 0 duplicações na fase B. Arquivada.
- M-008/M-009: manter o molde e o checklist; parcial (UX B3 0 altos, B12 2 altos). Arquivada.
- M-010: manter QA em paralelo. Evidência: retro 001, QA B3 em 24 min. Arquivada.
- M-011: reverter: ata por entrega não cumprida (só a ata nº 1 na retro 001). Arquivada.
- M-012: manter a exceção só com aprovação do dono caso a caso (WIP 1 por agente segue a regra). Evidência: retro 001, funcionou com ressalva. Arquivada.
- M-013: arquivar sem medir: esclarecimento de política proposto, sem métrica nem prazo; o limite de Aguardando conta PRs (ver M-001). Nunca entrou em curso.
