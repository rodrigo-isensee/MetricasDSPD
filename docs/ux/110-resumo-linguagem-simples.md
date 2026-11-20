---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.354
agente: ux-designer
---

# E2.354 (pedido 110): textos do Resumo em linguagem simples

Pedido do dono, com print do cartão S1 na homologação, literal: "esse tipo de frase nao pode ter, precisa ser explicado o que é, nao consigo entender o que isso quer dizer".

Base: leitura do código em `web/src/features/operacional/resumo/` (`modelo.ts`, `NumeroChave.tsx`, `BlocoFluxo.tsx`, `BlocoSustentacao.tsx`, `BlocoResumo.tsx`, `TendenciaFluxo.tsx`, `TendenciaSustentacao.tsx`), `operacional/atencao.ts`, `components/ui/Calibracao.tsx`, `StatusMeta.tsx`, `content/termos.ts` e `docs/ux/110-percentis-autoexplicativos.md` (`lido`; nada medido). Continuam valendo as regras do CLAUDE.md: nenhuma avaliação individual nem comparação entre times; BusinessMap e Acelerato nunca se misturam; abaixo de 20 itens não se publica estatística; janela de 12 semanas; média nunca sozinha. Esta etapa só troca texto: nenhum cálculo, nenhum número, nenhuma regra de meta muda.

## 1. Diagnóstico: por que o cartão do S1 não se entende

O cartão atual diz "Prioridades com mediana de restauração acima do alvo / 0 de 3 prioridades avaliadas / Base: 151 chamados fechados / Meta: mediana dentro do alvo de cada prioridade / Em calibração: sem avaliação de meta / Ver S1 na Sustentação". Problemas:

| # | Problema | Onde |
|---|---|---|
| D1 | Jargão sem explicação: "mediana", "restauração", "alvo", "calibração", "S1", "SLA", "P85", "P95", "WIP", "P1+P2". | título, meta, selo, link |
| D2 | O número "0 de 3" diz quantas *avaliadas*, não o que é contado nem se 0 é bom ou ruim. | linha do número |
| D3 | "Base" não diz de que período nem que são chamados *já resolvidos*. | base |
| D4 | A meta repete o título com outras palavras ("mediana dentro do alvo"). | meta |
| D5 | O selo "Em calibração" não diz o que a pessoa deve concluir (é bom? é ruim?). | selo |
| D6 | O código de cartão (S1, O3...) é interno; o link o expõe ("Ver S1 na Sustentação"). | link |
| D7 | Nenhum cartão diz se o resultado é bom ou ruim. | todos |

## 2. Regras de redação (valem para todo texto abaixo)

1. Frase que um gestor sem formação técnica entende na primeira leitura; no máximo 2 frases por campo.
2. Nenhuma sigla ou código solto na superfície visível: nada de S1, S2, S3, O2, O3, O4, O12, P85, P95, P1+P2, SLA, WIP sem explicar na própria frase. O código do cartão continua só em `data-testid` e na Ajuda.
3. Troca de vocabulário: "mediana" = "metade dos chamados"; "P85" = "prazo seguro (85 de cada 100)"; "restauração" = "resolver o chamado"; "alvo" = "prazo combinado"; "vencido" = "atrasado"; "WIP" = "em andamento"; "calibração" = "período de ajuste".
4. Todo cartão diz o que o número quer dizer e se é bom ou ruim, em texto (nunca só cor): "Quanto menor, melhor", "O esperado é zero", "Só acompanhar: não é meta".
5. Termo que for inevitável ganha dica curta, lida de `termos.ts` (nunca texto à mão no componente, CA-6 do E2.324). Ids novos propostos na seção 5.
6. Tom de acompanhamento do processo, nunca de cobrança de pessoas: o sujeito da frase é o item, o chamado ou a prioridade, nunca uma pessoa ou um time.
7. Unidade sempre escrita ("dias úteis", "itens", "chamados"); nada de "k de m".

## 3. Texto atual e texto novo, cartão a cartão

Convenção: `{n}`, `{tipo}`, `{J}` (= `textoJanela(JANELA_PERCENTIS_PADRAO)`, "12 semanas") vêm dos dados e dos parâmetros únicos, nunca digitados.

### 3.1 Cabeçalho dos dois blocos (`BlocoResumo`)

| Campo | Atual | Novo |
|---|---|---|
| Título do bloco Fluxo | Fluxo de projeto · BusinessMap | Projetos em andamento · BusinessMap |
| Título do bloco Sustentação | Sustentação · Acelerato | Chamados de suporte · Acelerato |
| Linha de fonte | Fonte: BusinessMap · Dados até 10/11/2026 · Janela móvel de 12 semanas | Fonte: BusinessMap · atualizado até 10/11/2026 · os números usam as últimas {J} (dica: `janela`) |
| Faixa "Pede atenção" (título) | Pede atenção · Fluxo de projeto (BusinessMap) | Pede atenção · Projetos (BusinessMap) |
| Faixa "Pede atenção" (título, Sustentação) | Pede atenção · Sustentação (Acelerato) | Pede atenção · Chamados de suporte (Acelerato) |
| Faixa vazia, fluxo | Nada pede atenção no fluxo de projeto agora. | Nada pede atenção nos projetos agora. |
| Faixa vazia, Sustentação | Nada pede atenção na Sustentação nas últimas {J}. | Nada pede atenção nos chamados de suporte nas últimas {J}. |
| Janela da faixa | Janela: últimas {J} | Olhando as últimas {J} |

O nome "BusinessMap" e "Acelerato" permanece: é o nome da ferramenta de origem e garante que as duas fontes nunca se confundam.

### 3.2 Nota das janelas do alerta (Sustentação)

| Atual | Novo |
|---|---|
| Mesmo alerta, janelas diferentes: aqui as últimas {J}; na visão Sustentação, o período do filtro (padrão 6 meses). Por isso o resultado pode diferir. Link: Ver na Sustentação | Esta faixa olha as últimas {J}; a aba Sustentação olha o período escolhido no filtro (padrão: 6 meses). Por isso os resultados podem ser diferentes. Link: Abrir a aba Sustentação |

### 3.3 Cartão "S1" (o do print) · Sustentação

| Campo | Atual | Novo |
|---|---|---|
| Título | Prioridades com mediana de restauração acima do alvo | Prioridades em que os chamados demoram mais que o prazo combinado |
| Número | 0 de 3 prioridades avaliadas | 0 de 3 prioridades fora do prazo (dica em "fora do prazo": `prazo-combinado`) |
| Leitura (linha nova, abaixo do número) | não existe | Se 0: "Bom: em nenhuma das 3 prioridades a metade dos chamados passou do prazo." Se k>0: "Atenção: em {k} de {m} prioridades, a metade dos chamados demorou mais que o prazo combinado." |
| Base | Base: 151 chamados fechados | Calculado com 151 chamados já resolvidos nas últimas {J}. Só entram prioridades com 20 chamados ou mais (dica: `minimo-20`). |
| Meta | Meta: mediana dentro do alvo de cada prioridade | Esperado: em cada prioridade, metade dos chamados é resolvida dentro do prazo combinado. Quanto menos prioridades fora do prazo, melhor. |
| Selo, em calibração | Em calibração: sem avaliação de meta | Período de ajuste: ainda não dizemos se está bom ou ruim (dica: `calibracao`) |
| Selo, dentro | Dentro da meta | Dentro da meta (sem mudança) |
| Selo, fora | Fora da meta | Fora da meta: pede atenção |
| Sem 20 chamados em nenhuma prioridade | Nenhuma prioridade com 20 chamados ou mais na janela. Estatística não publicada. | Nenhuma prioridade tem chamados suficientes (mínimo de 20 nas últimas {J}) para uma conta confiável. Por isso não mostramos este número. |
| Link | Ver S1 na Sustentação | Ver o prazo de resolução por prioridade, na aba Sustentação |

Dica de "prazo combinado": termo novo `prazo-combinado` ("O tempo máximo esperado para resolver um chamado daquela prioridade. Cada prioridade tem o seu."). "Resolver" aqui é o que o sistema chama de restauração validada (termos.ts, `mttr`): o chamado foi resolvido e a solução confirmada.

### 3.4 Cartão "S2" · Sustentação

| Campo | Atual | Novo |
|---|---|---|
| Título | Prioridades com aderência ao SLA abaixo de 90% | Prioridades em que menos de 90% dos chamados cumprem o prazo |
| Número | 1 de 3 prioridades avaliadas | 1 de 3 prioridades abaixo de 90% (dica: `sla`) |
| Leitura | não existe | Se 0: "Bom: em todas as 3 prioridades, 90% ou mais dos chamados foram atendidos e resolvidos no prazo." Se k>0: "Atenção: em {k} de {m} prioridades, menos de 90% dos chamados foram atendidos ou resolvidos no prazo." |
| Base | Base: 151 chamados fechados | Calculado com 151 chamados já resolvidos nas últimas {J}. Só entram prioridades com 20 chamados ou mais. |
| Meta | Meta: aderência de 90% ou mais em cada prioridade | Esperado: em cada prioridade, pelo menos 90 de cada 100 chamados dentro do prazo. |
| Selos e vazio | iguais ao S1 | iguais ao S1 (3.3) |
| Link | Ver S2 na Sustentação | Ver o cumprimento do prazo por prioridade, na aba Sustentação |

Dica `sla` (já existe em `termos.ts`) mantida: "Prazo de atendimento e de restauração dos chamados da Sustentação, definido pela matriz Impacto × Urgência." Pede revisão de redação (seção 5, ajuste 2) porque usa "restauração" e "Impacto × Urgência".

### 3.5 Cartão "S3" · Sustentação

| Campo | Atual | Novo |
|---|---|---|
| Título | Volume de chamados na janela | Chamados abertos nas últimas {J} |
| Número | 151 chamados abertos | 151 chamados abertos (sem mudança) |
| Segunda linha | P1+P2: 18% (27 de 151) | Urgentes (prioridades 1 e 2): 18% (27 de 151) (dica: `prioridades-urgentes`). Abaixo de 20 chamados: "Urgentes: 7 de 14 (o percentual só aparece com 20 chamados ou mais)" |
| Base | Base: 151 chamados abertos | Todos os chamados abertos no período, de qualquer prioridade. |
| Meta | Meta: proporção de P1+P2 estável | Só acompanhar, sem meta de quantidade: o que importa é a parcela de urgentes não crescer. Mais chamados não é bom nem ruim por si só. |
| Selo | Em calibração: sem avaliação de meta | Período de ajuste: ainda não dizemos se está bom ou ruim |
| Link | Ver S3 na Sustentação | Ver os chamados abertos por mês, na aba Sustentação |

Hipótese (a confirmar, seção 6, P-1): "P1 e P2" são as duas prioridades mais urgentes. O código lido não define P1 e P2 em nenhum texto visível.

### 3.6 Cartão "O3" · Projetos (o "P85")

| Campo | Atual | Novo |
|---|---|---|
| Título | P85 do tempo de ciclo · Story | Prazo seguro de entrega · {tipo} (dica: `p85`) |
| Número | 9 dias úteis | 9 dias úteis |
| Leitura (linha nova) | não existe | 85 de cada 100 itens do tipo {tipo} foram entregues em até 9 dias úteis, contando do início do trabalho à entrega. Quanto menor, melhor. |
| Segunda linha | P50: 5 dias úteis | Tempo típico: metade dos itens saiu em até 5 dias úteis |
| Base | Base: 151 itens concluídos; empate com Bug | Calculado com 151 itens entregues nas últimas {J}, só do tipo mais frequente ({tipo}). Se houver empate: "Bug tem a mesma quantidade." |
| Meta | Meta: reduzir o P85 em 20% no semestre | Objetivo do semestre: reduzir este prazo em 20%. |
| Poucos itens | Poucos itens (n=14). Estatística não publicada. | Poucos itens entregues (14) para uma conta confiável: o mínimo é 20. Por isso não mostramos o prazo. |
| Link | Ver O3 na Semanal | Ver o tempo de entrega por tipo, na aba Semanal |

Nenhuma comparação entre tipos nem entre times: o texto cita só o tipo predominante, como o cálculo já faz.

### 3.7 Cartão "O4" · Projetos (vazão)

| Campo | Atual | Novo |
|---|---|---|
| Título | Vazão da última semana fechada | Entregas da última semana completa |
| Número | 7 itens concluídos | 7 itens entregues |
| Leitura (linha nova) | não existe | Mostra o ritmo de entrega. Não é meta: serve para ver se o ritmo está estável. |
| Segunda linha | Faixa das semanas da janela: 4 a 9 por semana | Nas últimas {J}, o ritmo variou de 4 a 9 itens por semana. Sem faixa: "Poucas semanas com dados (n=14): ainda não mostramos a variação." |
| Base | Base: 84 itens concluídos | Calculado com 84 itens entregues nas últimas {J}. |
| Meta | (nenhuma) | (nenhuma; a leitura acima diz que não é meta) |
| Link | Ver O4 na Semanal | Ver as entregas semana a semana, na aba Semanal |

### 3.8 Cartão "O2" · Projetos (itens abertos acima do P95)

| Campo | Atual | Novo |
|---|---|---|
| Título | Itens abertos acima do P95 | Itens em andamento há mais tempo que o normal (dica: `acima-p95`) |
| Número | 3 itens | 3 itens |
| Leitura (linha nova) | não existe | Se 0: "Bom: nenhum item em andamento está mais velho que 95 de cada 100 itens parecidos já entregues." Se n>0: "Atenção: {n} itens em andamento estão mais velhos que 95 de cada 100 itens parecidos já entregues." |
| Base | Base: 42 itens abertos | Calculado com 42 itens em andamento hoje. |
| Meta | Meta: nenhum sem plano | Esperado: nenhum item assim sem um plano de ação. |
| Selo | Dentro da meta / Fora da meta | Dentro da meta / Fora da meta: pede atenção |
| Link | Ver O2 na Diária | Ver quais itens estão parados há mais tempo, na aba Diária |

### 3.9 Cartão "O12" · Projetos (vencidos por causa interna)

| Campo | Atual | Novo |
|---|---|---|
| Título | Vencidos por causa interna | Itens atrasados por causa interna |
| Número | 2 itens | 2 itens |
| Leitura (linha nova) | não existe | O esperado é zero: são itens que passaram da data prometida por motivo que está ao alcance do processo. |
| Base | Base: 120 itens | Calculado com 120 itens com data prometida. |
| Meta | Meta: zero | Esperado: zero. |
| Sem dado real | Sem dado real · Aguardando o campo de responsabilidade do atraso no quadro. · Meta: zero. Não avaliada sem dado real. | Ainda sem dados reais: o quadro não registra o motivo do atraso, então não conseguimos contar. Quando esse campo for preenchido, o número aparece aqui. Esperado: zero. |
| Link | Ver O12 na Semanal | Ver os itens atrasados, na aba Semanal |

Frase de leitura sobre "causa interna" fala do processo, nunca de pessoa.

### 3.10 Estados comuns a todo número (`NumeroChave`)

| Estado | Atual | Novo |
|---|---|---|
| Oculto | S1 oculta nas suas preferências. / Mostrar S1 nesta visita | Este número está oculto nas suas preferências. / Mostrar este número nesta visita |
| Sem dado real | Sem dado real · Motivo: {motivo} | Ainda sem dados reais · Motivo: {motivo} |
| Erro | Não foi possível carregar este número. / Tentar de novo | sem mudança |
| Carregando (leitor de tela) | Carregando S1… | Carregando o número {rotulo novo}… |
| Rótulo "Base:" | Base: | Calculado com |

### 3.11 Linhas de "Pede atenção" (`atencao.ts`)

| Atual | Novo |
|---|---|
| 3 itens acima do P95 | 3 itens em andamento há mais tempo que 95 de cada 100 itens parecidos já entregues |
| 2 bloqueados | 2 itens bloqueados (parados por um impedimento) |
| WIP 2 acima do limite | 2 itens em andamento além do limite combinado |
| P85 do tempo de ciclo subiu: Story (+12%) | O prazo seguro de entrega aumentou: Story (+12% em relação às {J} anteriores) |
| 4 itens do backlog com mais de 180 dias | 4 itens esperando no backlog há mais de 180 dias |
| 2 vencidos por causa interna | 2 itens atrasados por causa interna |
| Aderência ao SLA abaixo de 90% em 1 prioridade | Em 1 prioridade, menos de 90% dos chamados cumprem o prazo |
| Mediana acima do alvo em 2 prioridades | Em 2 prioridades, a metade dos chamados demora mais que o prazo combinado |

### 3.12 Tendência mensal (`TendenciaFluxo`, `TendenciaSustentacao`, `modelo.ts`)

| Campo | Atual | Novo |
|---|---|---|
| Título da série P85 | P85 do tempo de ciclo · Story, em dias úteis, últimos 6 meses | Prazo seguro de entrega · Story, mês a mês, em dias úteis (últimos 6 meses) |
| Subtítulo | Cada ponto: janela de 12 semanas até o fim do mês | Cada ponto usa as {J} até o fim do mês. Quanto menor, melhor. |
| Coluna da tabela | P85 (dias úteis) | Prazo seguro (dias úteis) |
| Título itens concluídos | Itens concluídos por mês, últimos 6 meses | Itens entregues por mês (últimos 6 meses) |
| Subtítulo | Contagem do mês-calendário, pela data de conclusão | Conta os itens entregues em cada mês, do dia 1 ao último dia. |
| Coluna | Itens concluídos | Itens entregues |
| Título série SLA | Prioridades com aderência ao SLA abaixo de 90%, últimos 6 meses | Prioridades em que menos de 90% dos chamados cumprem o prazo, mês a mês (últimos 6 meses) |
| Subtítulo | Cada ponto: janela de 12 semanas até o fim do mês; k de m prioridades avaliadas (20 chamados ou mais) | Cada ponto usa as {J} até o fim do mês e conta só prioridades com 20 chamados ou mais. Quanto menor, melhor. |
| Coluna | Fora do alvo (k de m avaliadas) | Prioridades fora do prazo (de quantas avaliadas) |
| Texto do ponto | 2 de 5 avaliadas | 2 de 5 prioridades |
| Frase da série | Em setembro: 2 de 5 prioridades avaliadas estão abaixo de 90%. | Em setembro: 2 de 5 prioridades ficaram com menos de 90% dos chamados no prazo. (1: "1 de 5 prioridades ficou") |
| Série vazia | Ainda não há histórico suficiente: nenhuma prioridade teve 20 chamados ou mais em nenhum dos últimos 6 meses. | Ainda não há histórico suficiente: em nenhum dos últimos 6 meses uma prioridade teve 20 chamados ou mais. |
| Título volume | Chamados abertos por mês, últimos 6 meses | Chamados abertos por mês (últimos 6 meses) |
| Subtítulo | Contagem do mês-calendário, pela data de abertura (a base do S3) | Conta os chamados abertos em cada mês, do dia 1 ao último dia. |
| Janela incompleta | Janela incompleta: o histórico carregado começa em {data}, depois do início da janela de 12 semanas. Estatística não publicada. | Ainda não temos as {J} completas deste mês: o histórico começa em {data}. Por isso não mostramos este número. |
| Histórico incompleto | Histórico incompleto: o histórico carregado começa em {data}, depois do início do mês. Contagem não publicada. | Ainda não temos o mês inteiro: o histórico começa em {data}. Por isso não mostramos a contagem. |
| Poucos itens (ponto) | Poucos itens (n=14). Estatística não publicada. | Poucos itens (14) para uma conta confiável; o mínimo é 20. |

### 3.13 Links do rodapé dos blocos

| Atual | Novo |
|---|---|
| Ver na Semanal (botão) | Abrir a aba Semanal: prazos e entregas em detalhe |
| Ver na Diária (link) | Abrir a aba Diária: o que pede atenção hoje |
| Ver na Sustentação (botão) | Abrir a aba Sustentação: chamados por prioridade |

Acessibilidade: o texto de cada link já nomeia o destino e o motivo (não depende do código do cartão); nenhum "clique aqui".

## 4. Selos de estado em uma tabela só (quando cada um aparece)

| Estado | Quando | Texto novo | O que a pessoa deve concluir |
|---|---|---|---|
| Dentro da meta | meta avaliada e atingida | Dentro da meta | Está bom. |
| Fora da meta | meta avaliada e não atingida | Fora da meta: pede atenção | Vale olhar o detalhe. |
| Período de ajuste | fonte em calibração | Período de ajuste: ainda não dizemos se está bom ou ruim | O número existe, mas ainda não vale como cobrança de nada. |
| Poucos itens | menos de 20 itens | frase de "poucos itens" (3.3, 3.6) | Ainda não dá para concluir. |
| Sem dado real | fonte sem o campo | Ainda sem dados reais + motivo | O número vai aparecer quando o dado existir. |
| Oculto | preferência da pessoa | Este número está oculto nas suas preferências | Pode mostrar nesta visita. |

## 5. Dicas e termos (`content/termos.ts`)

Termos novos, no mesmo formato (`curto`, no máximo duas frases, sem sigla dentro de sigla):

| id | rotulo | curto |
|---|---|---|
| `prazo-combinado` | Prazo combinado | O tempo máximo esperado para resolver um chamado de cada prioridade. Cada prioridade tem o seu. |
| `calibracao` | Período de ajuste | Nas primeiras semanas de uma fonte nova, os números servem para acertar o processo. Ainda não dizem se está bom ou ruim e não servem para cobrar pessoas ou times. |
| `prioridades-urgentes` | Urgentes (prioridades 1 e 2) | Os chamados das duas prioridades mais altas. Hipótese a confirmar (P-1). |
| `resolver-chamado` | Resolver um chamado | O chamado foi resolvido e a solução confirmada. É o que o sistema chama de restauração validada. |
| `meta-resumo` | Meta | O resultado que o processo busca. Dentro da meta é bom; fora da meta pede atenção. |

Ajustes em termos existentes (mesma fonte única, reflete em legenda, dica e Ajuda):
1. `p85`: rótulo passa a "Prazo seguro (P85)"; o texto atual já é simples e fica.
2. `sla`: "Prazo para atender e para resolver os chamados da Sustentação, definido pela prioridade de cada chamado." (tira "restauração" e "matriz Impacto × Urgência"; a matriz continua explicada na Ajuda).
3. `mttr`: "Tempo até o chamado ser resolvido e a solução confirmada."
4. `wip`: "Itens em andamento" fica; a palavra WIP só aparece na Ajuda.

Gatilho de dica: `TermoDica` já gera o `aria-label` "O que é {termo}?". Nos títulos novos, a dica fica ao lado da expressão-chave (ver coluna "Novo" das tabelas), não ao lado de sigla.

## 6. Perguntas ao dono (não bloqueiam a escrita; bloqueiam só o texto de P1/P2)

- P-1 (produto) "P1 e P2" são as duas prioridades mais altas da Sustentação? O código lido não diz. Recomendação: sim, e o texto "Urgentes (prioridades 1 e 2)" vale; se o Acelerato usa outro nome (por exemplo "Crítica e Alta"), troco pelo nome real. Até lá, `prioridades-urgentes` fica marcado como hipótese.
- P-2 (produto) Trocar os títulos dos blocos ("Projetos em andamento", "Chamados de suporte") ou manter os nomes atuais ("Fluxo de projeto", "Sustentação")? Recomendação: trocar, porque o dono não vê "fluxo de projeto" como termo corrente; mantém o nome da ferramenta ao lado. Alternativa: manter e só explicar com dica.

Nenhuma delas bloqueia o resto da implementação; o react-frontend segue com a recomendação.

## 7. Critérios de aceite (EARS)

- `CA-1` QUANDO o Resumo é exibido O SISTEMA DEVE mostrar, em todos os cartões e frases visíveis dos dois blocos, nenhuma destas expressões fora de dica ou Ajuda: "S1", "S2", "S3", "O2", "O3", "O4", "O12", "P1+P2", "WIP", "mediana", "restauração", "P85", "P95" (teste de componente com varredura do texto renderizado).
- `CA-2` QUANDO um cartão numérico do Resumo é exibido com valor publicado O SISTEMA DEVE mostrar a linha de leitura da seção 3 (o que o número quer dizer e se é bom ou ruim), em texto, sem depender de cor.
- `CA-3` QUANDO o cartão de prioridades com prazo (3.3) tem k = 0 O SISTEMA DEVE exibir "Bom: em nenhuma das {m} prioridades a metade dos chamados passou do prazo."; QUANDO k > 0 O SISTEMA DEVE exibir "Atenção: em {k} de {m} prioridades, a metade dos chamados demorou mais que o prazo combinado."
- `CA-4` QUANDO um cartão exibe a base O SISTEMA DEVE usar a forma "Calculado com {n} {unidade} nas últimas {J}", com {J} vindo de `textoJanela(JANELA_PERCENTIS_PADRAO)` e nenhum número de semanas escrito à mão.
- `CA-5` QUANDO a fonte do cartão está em calibração O SISTEMA DEVE exibir o selo "Período de ajuste: ainda não dizemos se está bom ou ruim" com dica `calibracao`, no lugar de Dentro/Fora da meta, e não deve exibir a expressão "Em calibração" no Resumo.
- `CA-6` QUANDO o cartão tem status de meta avaliado O SISTEMA DEVE exibir "Dentro da meta" ou "Fora da meta: pede atenção", com ícone e texto.
- `CA-7` SE o cartão tem menos de 20 itens ENTÃO O SISTEMA DEVE exibir a frase de "poucos itens" da seção 3 com o n real e o mínimo vindo do parâmetro único, sem exibir percentil, faixa ou "k de m".
- `CA-8` QUANDO um link do Resumo é exibido O SISTEMA DEVE usar o texto da seção 3.3 a 3.13 (verbo + destino + motivo) e DEVE manter o destino e o filtro de equipe atuais (comportamento de `destinoDe` e `destinoVisao` sem regressão).
- `CA-9` QUANDO as linhas de "Pede atenção" são exibidas O SISTEMA DEVE usar os textos da seção 3.11, com a dica do termo (`acima-p95`, `variacao-p85`) mantida.
- `CA-10` QUANDO as tendências mensais são exibidas O SISTEMA DEVE usar títulos, subtítulos, colunas e frases da seção 3.12, e a frase da série de prioridades DEVE concordar no singular ("1 de 5 prioridades ficou") e no plural ("2 de 5 prioridades ficaram").
- `CA-11` QUANDO a pessoa aciona a dica de "prazo combinado", "período de ajuste", "SLA", "prazo seguro" ou "urgentes" por clique, toque, Enter ou Espaço O SISTEMA DEVE abrir o texto padrão do termo vindo de `termos.ts`, e QUANDO pressiona Esc DEVE fechá-lo e manter o foco no gatilho.
- `CA-12` O SISTEMA DEVE ler os textos de todo termo novo ou alterado da seção 5 de `termos.ts`, e a verificação estática DEVE falhar se algum deles aparecer escrito à mão em componente do Resumo.
- `CA-13` QUANDO um leitor de tela lê um cartão do Resumo O SISTEMA DEVE anunciar o título novo, o valor com unidade e a linha de leitura na mesma ordem visual; o nome acessível do link DEVE ser o texto novo, único por cartão.
- `CA-14` O SISTEMA DEVE manter nenhuma menção a pessoa, ranking ou comparação entre times nos textos do Resumo; a frase de calibração DEVE dizer que os números não servem para cobrar pessoas ou times.
- `CA-15` O SISTEMA DEVE manter cada bloco do Resumo com uma única fonte (BusinessMap ou Acelerato), sem texto, número ou cálculo que cruze as duas.
- `CA-16` QUANDO o Resumo é visto em largura de 360 px O SISTEMA DEVE quebrar as linhas novas sem rolagem horizontal, e o contraste de texto DEVE ser de pelo menos 4,5:1 (QA mede com `@axe`).

Rastreabilidade: cada `CA-n` vira ao menos um teste com o identificador no nome. `CA-1` e `CA-12` são varreduras estáticas sobre o DOM renderizado e o código; `CA-13` e `CA-16` com `@axe`. Os testes atuais de `resumo.test.tsx`, `componentes.test.tsx`, `modelo.test.ts`, `equipe.test.tsx` e `setor.test.tsx` que fixam o texto antigo precisam ser atualizados junto (efeito colateral esperado, não regressão).

## 8. Fora do escopo

Cálculo de qualquer número, regra de meta, redesenho de layout, textos das abas Diária, Semanal e Sustentação além dos links citados, e a página Ajuda (o glossário se atualiza sozinho pela fonte única `termos.ts`). Os cartões das abas detalhadas ficam para etapa própria; a mesma lista de troca de vocabulário (seção 2, regra 3) serve de guia.

## 9. Estado

Proposta de texto e critérios de aceite. Não houve validação do dono: o estado é "aguardando o usuário". As hipóteses são P-1 (significado de P1 e P2) e P-2 (títulos dos blocos). Nada foi medido (`lido` em todo o levantamento).
