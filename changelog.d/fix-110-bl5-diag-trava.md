### Corrigido

- Diagnóstico do BusinessMap: quando a última tentativa falha por erro de rede, a mensagem final cita essa falha, e não mais um "limite de 429 esgotado" de uma tentativa anterior; o quadro sem campos permitidos aparece como "(raiz, sem campos permitidos)" (pedido 110, K-186, E2.278).
- Ferramenta do time: a trava que impede duas suítes de teste ao mesmo tempo na estação distingue vaga ocupada de erro, tem teto de espera configurável e registra cada espera em log. Nada muda nos painéis (pedido 110, K-175 e K-176, E2.278).
