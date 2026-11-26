---
pedido: 113-como-ler-para-leigos
commit: 7745fb49bd10dda849025e930925d941378491f1
aceite: sim
---
Aceito, para a classificação dos apontamentos (subgrupo Ausência, regularidade B1, pedido 113), o risco L-13 do parecer docs/security/113-regularidade-b1.md, no tamanho que sobra depois da minha decisão 58a.

Com a 58a, compensação só conta como ausência em "compensação de horas", abono só em "abono de falta" e "abono de horas", e atestado só em "atestado médico" ou quando o comentário inteiro é só a palavra "atestado" (ou "atestados"). Assim, "entreguei atestado" ou "atestado hoje" não contam como ausência. Os outros termos ficam como estão: férias, folga, afastamento, licença maternidade, licença paternidade, licença médica, feriado, ponte e ausência. Todo comentário de apontamento com um desses termos é classificado como Ausência, mesmo quando descreve trabalho, e a Ausência vence qualquer outra palavra do mesmo comentário.

Frases de trabalho que continuam caindo em Ausência (exemplos testados no classificador):
- ajuste no cadastro de feriados do sistema
- tela de feriados municipais
- importar feriados nacionais na agenda
- ausência de log no servidor
- investigar ausencia de dados na fila
- ausência de retorno da API
- afastamento entre colunas do layout
- relatório de afastamentos para o RH
- ponte de rede entre as VLANs
- configurar ponte do docker
- ponte H no circuito da catraca
- folga no cronograma do projeto
- calcular folga da sprint
- deixar folga de memória no pod
- licença médica no módulo do RH (feature)
- tela de licença maternidade no portal do colaborador
- regra de ferias no sistema de RH
- ajuste no calendário de férias do portal
- compensação de horas extras no relatório do RH
- abono de horas no relatório do ponto
O mesmo vale para trabalho em qualquer sistema de RH, de ponto ou de calendário que use essas palavras no comentário.

Efeito: a hora apontada com uma dessas frases aparece como hora de Ausência da pessoa na aba Apontamento (decisão 51b), com o nome na homologação. Na tela Regularidade, o dia todo dessa pessoa sai da conta, como se fosse um dia de ausência. Quem lê a tela pode achar que houve uma falta, licença ou afastamento que não existiu. O erro recai sobre a própria pessoa, e a tela não mostra qual palavra causou a classificação.

Efeito no critério (vi) da R10 (ADR 0020): hoje o (vi) manda rever a classificação diante de qualquer hora de trabalho classificada como Ausência. Com este aceite, decido estreitar o (vi): os exemplos acima e o mesmo uso dessas palavras já são conhecidos e não disparam o (vi) sozinhos. O (vi) continua valendo para qualquer outro caso, como descrito no item (2) abaixo.

Reabrir (voltar à escolha entre aceitar e estreitar mais os termos) se acontecer qualquer um destes casos:
(1) alguém contestar um dia ou uma hora marcada como Ausência que foi trabalho;
(2) a conferência do dono no BusinessMap, que é o critério de reversão (vi) da R10 (ADR 0020), achar em Ausência uma frase de trabalho com um termo ou um sentido que não está entre os exemplos acima;
(3) a lista de termos de Ausência mudar;
(4) valer um critério de reabertura do aceite de 2026-11-25 (login da ADR 0009 ou painel acessível fora da rede interna).

Registro: 2026-11-25, por escrito na sessão do assistente, depois de ler este texto inteiro; gravado pelo assistente a pedido expresso do dono.
