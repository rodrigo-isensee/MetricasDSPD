# K-665: os lotes B1 e B2 do pedido 117 cobrem a escolha exibida ou complementar?

Etapa E6.251, 2026-11-27. Conferência por leitura (`lido`) de `docs/architecture/117-preferencias-exibidas.md` seção 8 (lotes) e de `docs/pedidos/117-preferencias-exibidas.md` (histórico); nada foi rodado.

## Resposta

**Não cobrem.** O K-665 pede que a pessoa escolha, na aba Preferências, para cada métrica ativa, se ela fica no painel ou em Métricas complementares. B1 e B2 são a base, sem tela e sem rota:

| Lote | O que entrega                                         | Cobre o K-665?                                                                                       |
| ---- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| B1   | contrato da marcação (`exibicao.ts`) e `lugarEfetivo` | Não: só o formato e a regra de qual é o lugar                                                        |
| B2   | orçamento de C4 pela marcação (`idsDoC4`)             | Não: só prova que o pior caso cabe no orçamento (fechada 160 ms de 300; aberta 173 ms de 450, E2.10) |

## O que falta para fechar o cartão (ordem do desenho)

- Servidor: B3a (`GET /exibicao`), B3b-1 (papel `dspd_exibicao`) e B3b-2 (`PUT /exibicao`, com o código de edição, ADR 0040).
- Painéis: F1 a F6 (ler a marcação, registro, `SecaoPainel` pelo lugar efetivo) e F7a/F7b (Métricas complementares e links pelo lugar).
- A escolha em si, na aba Preferências: **F8a** (caixa "Em Métricas complementares" por métrica, só leitura) e **F8b** (desbloqueio com o código e gravação). Só o F8b entrega o "poder escolher".

Critérios do K-665 que cada lote fecha, pela especificação `docs/ux/117-preferencias-exibidas.md`: CA-1, CA-2 e CA-5 no F7a; CA-6 e CA-7 no F7b; CA-3 e CA-4 no F8a; CA-8 a CA-12 no F8b.

## Observação sobre a decisão do dono

Pela P-117-1 (26/11 12:23) a escolha vale para todos e fica no servidor, não por pessoa. O K-665 só se fecha quando o F8b estiver em homologação e o dono validar a caixa (o roteiro é do QA, depois do F8).

## Recomendação

Manter o K-665 aberto, com a anotação "B1 e B2 entregues; faltam B3a, B3b-1, B3b-2 e F1 a F8b". Não fechar com a evidência dos dois lotes.
