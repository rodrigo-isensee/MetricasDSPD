---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b1
commit: 7745fb49bd10dda849025e930925d941378491f1
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-25
---

# Review de segurança: 113-como-ler-para-leigos, regularidade B1 (E18.223, revalidação E18.245)

Revalidação por delta. Li `3cab5c94..7745fb49` (12 arquivos; `forge-check parecer delta`: 7 no domínio, que são o dicionário, o classificador, a forma do termo em `dicionario.ts`, a migração 0049 com o espelho SQL, o consolidado e o checksum). A primeira rodada (`3cab5c94`) está resumida abaixo, porque este parecer ainda não foi commitado. Não abri o `.env` nem a lista do RH, e não li nenhum nome.

Resultado: aprovado. O A2 foi resolvido pela 58a. O A1 (L-13) continua aberto até o dono gravar o aceite. O texto final está na seção do aceite, já com o `commit:` do head. Pelo `R-REVIEW`, o A1 fecha antes do merge, com o aceite gravado.

Suíte: sem PR e sem pipeline, não afirmo CI verde. A suíte inteira fica com o CI do PR. Rodei os testes do domínio numa cópia do `7745fb49` feita por `git archive`, com 2 workers. `apontamento-ausencia`, `apontamento-dicionario` e `qa-regularidade-b1` passaram (151 de 151), e `classificarApontamento.test.ts` também (95 de 95).

## Gatilhos

Gatilhos: dado pessoal (subgrupo Ausência visto por pessoa na aba pela 51b), banco (migração 0049 troca um CHECK da referência), fronteira do coletor (classificação do comentário de apontamento).

## Achados

- A1 (recomendado) docs/architecture/fontes/apontamento-dicionario.json:19 · L-13: frases de trabalho com termo de Ausência ainda caem em Ausência no 7745fb49 (23 exemplos sondados abaixo). Texto final do aceite pronto nesta página; fecha quando o dono o ler e o assistente o gravar com commit igual a este parecer.

## Estado dos achados da rodada anterior

- **A1:** aberto, à espera do aceite do dono. O texto está pronto (seção abaixo). O comentário de `apontamento-dicionario.test.ts:98-99` sobre "ausência de log" ainda diz que a pergunta vai "ao tech-lead". Quando o aceite estiver gravado, ele deve citar o aceite do dono (cartão do `node-backend`, junto com o A1).
- **A2:** resolvido no `7745fb49` pela 58a. O dicionário (`apontamento-dicionario.json:19`) trocou `compensac` por `compensacao horas` e `compensacoes horas`, e `atestad` por `==atestado`, `==atestados`, `atestado medico` e `atestados medicos`. `=abono` e `=abonos` viraram os pares `abono falta` e `abono hora`, com os plurais. Sondas: "compensação financeira do contrato", "compensação de saldo", "abono salarial", "abono pecuniário" e "atestado de capacidade técnica" saíram de Ausência. Testes: `apontamento-dicionario.test.ts`, lista de falsos positivos.

## Delta conferido (sem achado)

- **Forma "só a palavra" (`==atestado`), casada sem expressão regular.** `classificarApontamento.ts:227-231` compara `palavras.length === 1 && palavras[0] === termo` (igualdade simples). O prefixo deixa de fora qualquer termo que comece com `=` (`:202`), então `==atestado` nunca vira prefixo. Pela leitura do time, "sozinho" quer dizer "o comentário é só a palavra": "atestado", "Atestado." e "ATESTADOS" casam, e "atestado hoje", "entreguei atestado" e "atestado de horas" não casam. A leitura é do dono e está escrita no texto do aceite.
- **Preposição no par.** `paresDe` (`:171-177`) acrescenta "a b" quando a palavra do meio é exatamente `de` (constante do código, não do dado). Continua sendo um `Set.has` linear. Sonda de tempo: 1000 classificações de um comentário de 2699 caracteres que alterna "abono de" levaram 346 ms. "das", "do" e duas palavras no meio não casam ("compensação das horas", "abono do dia", "compensação de banco de horas").
- **CHECK da 0049 e forma do arquivo.** `0049_bm_ref_apontamento_termo_forma.ts:13`, `deploy/sql/0049_*.sql:7` e `consolidado.sql:1756` trazem `^(={0,2}[a-z0-9]{2,40}|[a-z0-9]{2,40} [a-z0-9]{2,40})$`, igual a `FORMA_DO_TERMO` (`dicionario.ts:44`). O teste que compara as duas formas continua valendo, e o checksum da 0049 foi atualizado. A expressão é ancorada, sem quantificador aninhado e com repetição limitada, e a coluna continua `varchar(40)`. `===ponte` e `==` sozinho são recusados (`apontamento-dicionario.test.ts:193`). A migração continua só com `DROP` e `ADD CONSTRAINT`, sem GRANT, e a carga só abre linhas: 29 termos e 1 subgrupo, nada fechado e nenhum `UPDATE` (`apontamento-ausencia.test.ts:48` e `:119`).
- **M-R7, M-R1 e AB-R5 sem regressão.** `registro.ts` e `grants.ts` não mudam. AB-R5 agora usa "Atestado médico" com o marcador, e a saída continua só com subgrupo, máscara, contagem e versão. A mudança de critério tem data, na versão `2026-11-25-v5` e no changelog (T2.6).
- **Mutantes** (cópia por `git archive` em pasta de `mktemp -d`): "só a palavra" trocado por palavra inteira morreu (1 falha); preposição desligada morreu (2); qualquer palavra no meio do par morreu (2). Nos três, os testes do `server` passaram, porque resolvem `@metricas-dspd/metricas` pela worktree e não pela cópia. Isso é limite da sonda, não lacuna de teste: o pacote os mata.

## Primeira rodada (3cab5c94), resumo

Conferido sem achado: M-R7 (o comentário é descartado depois da classificação e a saída não traz o termo), M-R1 e AB-R2 (o `dspd_api_apontamento` lê só `codigo, rotulo`; a migração não tem GRANT), AB-R8 (nenhum objeto novo), R4-2 (sem expressão regular do dado), prioridade 0, nenhum nome de pessoa nos testes, e AB-R10 e T2.6 (versão de critério com data; a exposição por pessoa é a aceita no L-11, `7074394d`).

**A1. L-13.** Severidade média, pela finalidade e pela qualidade do dado (LGPD art. 6º, V), não por técnica. Esforço P. Dono: Jarvis, que leva o texto ao dono; depois o `node-backend` ajusta o comentário do teste. Não há atacante. Quem aponta trabalho com um desses termos aparece com horas de Ausência na matriz por pessoa (51b), e o dia sai da conta na Regularidade (B2). A prioridade 0 faz a Ausência vencer qualquer outro termo do mesmo comentário. O dono escolheu na 58a estreitar compensação, atestado e abono e aceitar o resto. Falta o aceite escrito.

## Texto proposto do aceite complementar do L-13 (E18.235)

O dono lê este texto inteiro antes de gravar. Nenhum agente grava o arquivo de aceite: o assistente o grava só depois que o dono ler e aprovar. As frases foram rodadas no classificador real do `7745fb49`, com o dicionário v5: as 23 listadas caem em Ausência, e as quatro que saíram pela 58a não caem. O item (2) do "Reabrir" estreita o critério de reversão (vi) da R10 (ADR 0020). Mudar o alcance de um critério da ADR é decisão do dono, e o texto diz isso de forma explícita.

```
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

Registro: <data>, por escrito na sessão do assistente, depois de ler este texto inteiro; gravado pelo assistente a pedido expresso do dono.
```

Saíram da lista da rodada anterior, porque não caem mais em Ausência no `7745fb49`: as 3 frases com atestado (pela leitura "só a palavra") e as 4 de compensação e abono que o dono quis tirar (compensação financeira, compensação de saldo, abono salarial e abono pecuniário).

## Riscos aceitos e ferramentas

Nenhum risco novo aceito neste parecer. Os riscos L-2, L-3, L-11 e L-12 seguem com o aceite do dono (`7074394d`). O L-13 espera o aceite do dono, com o texto acima. Quando o aceite estiver gravado com `commit:` igual ao deste parecer, o parecer passa a `riscos-aceitos`.

Ferramentas: `gitleaks`, `osv-scanner`, `semgrep`, `zizmor` e `actionlint` não estão no PATH desta estação, o que fica registrado como lacuna. O delta não tem dependência, workflow nem segredo. Mutantes e sondas rodaram numa cópia por `git archive`, apagável.
