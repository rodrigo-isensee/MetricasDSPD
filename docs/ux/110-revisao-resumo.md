---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.378
agente: ux-designer
---

# E2.378: revisão de UX do Resumo em linguagem simples

Base: leitura (`lido`; nada medido) de `web/src/content/termos.ts`, `operacional/resumo/{modelo.ts,NumeroChave.tsx,BlocoFluxo.tsx,BlocoSustentacao.tsx,BlocoResumo.tsx,TendenciaFluxo.tsx,TendenciaSustentacao.tsx}`, `operacional/atencao.ts`, `sustentacao/VisaoSustentacao.tsx`, `components/ui/Calibracao.tsx`, contra `docs/ux/110-resumo-linguagem-simples.md` e `docs/ux/098-a3-texto-recorte.md`. Contraste, leitor de tela e 360 px não foram medidos: ficam para o QA (`@axe`).

## Resultado

O texto implementado segue a spec quase por inteiro: nenhum código de cartão (S1, O3...) na tela dos dois blocos, "mediana", "restauração", "P85" e "P95" só em dica e Ajuda, base como "Calculado com ... nas últimas 12 semanas", prioridades nomeadas pelo processo de incidente (P1 Crítico a P5 Planejado, em `NOMES_PRIORIDADE`, usadas em `sla` e em "Urgentes"), tom sobre o processo e nunca sobre pessoas, uma fonte por bloco. A hipótese P-1 (quem são "urgentes") ficou resolvida pelo nome do processo. O recorte da Sustentação cumpre a spec A3 (sem SSSC, TOTVS, SENIOR, FLUIG; nota dos não cadastrados presente).

Dois pontos confundem o gestor e bloqueiam; o resto é ajuste.

## Achados

- A1 (bloqueante) web/src/features/operacional/resumo/modelo.ts:300 · No cartão de prazo de resolução, com uma única prioridade avaliada e nenhuma fora, a leitura diz "Bom: na única prioridade avaliada a metade dos chamados passou do prazo", que se lê como o contrário (ruim). Trocar por "Bom: na única prioridade avaliada, a metade dos chamados não passou do prazo."
- A2 (bloqueante) web/src/features/operacional/resumo/NumeroChave.tsx:115 · Em período de ajuste (caso real do S1 no print), a leitura mostra "Bom:" ou "Atenção:" e logo abaixo o selo diz "ainda não dizemos se está bom ou ruim": a tela se contradiz. Em período de ajuste, tirar o prefixo "Bom:"/"Atenção:" e deixar só o fato ("Em nenhuma das 3 prioridades a metade dos chamados passou do prazo").
- A3 (recomendado) web/src/features/operacional/resumo/modelo.ts:273 · Com 1 prioridade avaliada e fora do prazo sai "em 1 de 1 prioridades" (S2, linha 273; S1, linha 301). Usar "na única prioridade avaliada" também no caso de atenção.
- A4 (recomendado) web/src/features/operacional/resumo/modelo.ts:192 · "Poucas semanas com dados (n=14)" deixa "n=" solto. Escrever "Poucas semanas com dados (14)" ou "só 14 semanas com dados".
- A5 (recomendado) web/src/features/operacional/resumo/modelo.ts:186 · Se não houver semana fechada, o cartão de entregas fica sem valor e sem frase (não há `insuficiente`), um cartão vazio sem explicação. Dar a frase "Ainda não há semana completa para mostrar."
- A6 (recomendado) web/src/features/sustentacao/VisaoSustentacao.tsx:119 · "Leia ao lado de S1 e S2" é sigla solta para quem não vê os códigos. Trocar por "Leia ao lado dos prazos por prioridade".
- A7 (recomendado) web/src/features/sustentacao/VisaoSustentacao.tsx:74 · Na nota dos não cadastrados, a frase inserida sobre "chamados sem prazo" faz o "Ele só fica de fora do cálculo" apontar para o sujeito errado. Trocar "Ele" por "Esse chamado". Também no :65, "aderência" é termo técnico; "cumprimento do prazo" diz o mesmo.
- A8 (recomendado) web/src/components/ui/Calibracao.tsx:99 · A faixa do bloco diz "Dados de calibração ... janela definida automaticamente" e "Saiba mais sobre a calibração", enquanto o selo dos cartões diz "Período de ajuste": dois nomes para a mesma coisa na mesma tela. Usar "período de ajuste" nos dois e tirar "janela definida automaticamente".
- A9 (recomendado) web/src/content/termos.ts:90 · Os rótulos de dica "Acima do P95 (itens abertos)" (linha 90) e "Variação do P85" (linha 100) são lidos pelo leitor de tela ("O que é ...?") e abrem com sigla. Reescrever como "Itens em andamento há mais tempo que o normal" e "Variação do prazo seguro", mantendo a sigla só entre parênteses no fim.

## Fora do escopo desta revisão (visto, não lançado)

`LACUNA_O12` em `atencao.ts:87-88` começa com "O12:" e aparece na Semanal, não no Resumo; vale na etapa das abas detalhadas.

## Delta E2.385 (commit 388ac1b2, branch feature/110-resumo-linguagem-simples)

Base: leitura (`lido`; nada medido) dos arquivos citados em cada linha. Contraste, leitor de tela e 360 px seguem para o QA (`@axe`).

| Achado | Veredito | Onde se confere |
|---|---|---|
| A1 | atendido | `modelo.ts:302` "Bom: na única prioridade avaliada, a metade dos chamados não passou do prazo." |
| A2 | atendido | `NumeroChave.tsx:36-39,123`: `semVeredito` tira "Bom: "/"Atenção: " e capitaliza, só em período de ajuste; o selo (`termos.ts:39`) fica sem contradição |
| A3 | atendido | `modelo.ts:274` usa "na única prioridade avaliada" também em atenção |
| A4 | atendido | `modelo.ts:193` "Só N semanas com dados: ainda não mostramos a variação." |
| A5 | atendido | `modelo.ts:189` + `termos.ts:45` "Ainda não há semana completa para mostrar." |
| A6 | atendido | `termos.ts:46` "Leia ao lado dos prazos por prioridade...", usado em `VisaoSustentacao.tsx:120` |
| A7 | atendido | `VisaoSustentacao.tsx:75-76` "Esse chamado só fica de fora do cálculo"; `:66` "cumprimento do prazo" |
| A8 | atendido | `Calibracao.tsx:99,103` "Período de ajuste" e "Saiba mais sobre o período de ajuste", sem "janela definida automaticamente"; `termos.ts:230` igual |
| A9 | atendido | `termos.ts:92` "Itens em andamento há mais tempo que o normal (P95)"; `:102` "Variação do prazo seguro (P85)" |

Veredito para 388ac1b2: A1 a A9 atendidos; sem achado bloqueante. Um resíduo novo, recomendado (A10 abaixo), na mesma lógica do A4.

### Achados do delta

- A10 (recomendado) web/src/features/operacional/resumo/SerieMensal.tsx:45 · A situação do ponto mensal ainda diz "n=14 · não publicado", com "n=" solto (o A4 foi corrigido só no cartão de entregas). Trocar por "só 14 itens · não publicado".

## Estado

Revisão de texto por leitura. Delta E2.385: A1 a A9 atendidos, A10 recomendado aberto. Sem validação do dono: aguardando o usuário.
