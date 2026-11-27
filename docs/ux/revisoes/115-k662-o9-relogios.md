# Revisão de UX: K-662, textos do O9 (decisão 32a), pedido 115, E2.28

Base: branch fix/115-k662-o9-relogios, commits 2054d401 e b3c5da56. Revisão pelo código (`lido`); a tela não foi aberta no navegador.

## Parecer
Aprovado com ressalvas. O rótulo, a frase de leitura, o selo, a nota "Como se calcula/Como ler" e as abas do O9 agora dizem a mesma regra: Cliente = do pedido; Equipe = da saída da fila (backlog); Ciclo = do compromisso. Nenhum resto de "desde que o trabalho começou" sobrou no O9. Versões de `metricas` e `mock` em 0.6.0 (`web/package.json:37-38`, lido), o que fecha o D10 do QA.

## Achados
- A1 (recomendado) web/src/content/termos.ts:201 · o glossário diz "Lead time da equipe: do compromisso da equipe até a entrega", mas no O9 a Equipe é "da saída da fila" e o compromisso é o Ciclo. O leigo vê dois significados para "Equipe" no mesmo painel (consistência com o glossário). Acertar o termo ou deixar de usá-lo para o O9.
- A2 (recomendado) web/src/content/termos.ts:198 · "Cycle time: do início efetivo à entrega", mas o "Ciclo" do O9 e o "Ciclo" do T2 contam de pontos diferentes (compromisso no O9; início do trabalho no T2/T3). Decisão de vocabulário do dono: ou o glossário registra as duas contagens ou os rótulos mudam.
- A3 (recomendado) web/src/features/operacional/notas.ts:76 e web/src/content/catalogo-metricas.ts:94 · a meta ainda fala "lead time do cliente" e "cycle time" (jargão em inglês, sem relação clara com os três nomes que a tela usa). Sugestão: "Reduzir a distância entre o tempo do pedido (Cliente) e o do compromisso (Ciclo)".
- A4 (recomendado) web/src/features/operacional/notas.ts:75 · "Como ler" compara Cliente com Equipe e Equipe com Ciclo, mas o selo do cartão mede só Cliente menos Ciclo ("Antes do compromisso"). Uma frase ligando os dois ajuda quem lê só o selo.

## Revalidação E2.37 (volta E2.30), head 42c60f3 (era b3c5da56), pelo diff, `lido`
Veredito: aprovado. A1 resolvido (termos.ts: lead-equipe = saída da fila, relógio da Equipe no O9). A3 resolvido (meta e pergunta do catálogo e da nota com Cliente/Ciclo, sem jargão). A4 resolvido (nota "Como ler" liga o selo a Cliente menos Ciclo). Teste notas-o9.test.ts cobre os quatro pontos.
A2 (duas contagens do Ciclo): o glossário agora registra as duas (compromisso no O9; início do trabalho nos demais), o que cumpre a primeira opção do achado; nenhum bloqueio. Pergunta ao dono: recomendada, não obrigatória, de baixa prioridade. Como o mesmo nome "Ciclo" segue com dois pontos de partida, o dono decide se mantém o vocabulário com o glossário explicando ou se renomeia o relógio do O9 (por exemplo "Compromisso"). Entra na fila de decisões, sem travar a entrega.

## O que está bom
- Frase de leitura (CartaoO9.tsx:43) com os três relógios e a soma "N dos M dias passam antes do compromisso"; singular tratado só na amostra pequena, sem plural fixo.
- Abas e legendas sem cor como único sinal; rótulos curtos nos gráficos e completos na tabela.
