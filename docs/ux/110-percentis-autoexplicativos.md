---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.324
agente: ux-designer
---

# E2.324 (pedido 110): percentis e termos autoexplicativos

Pedido do dono (19/11 14:16): os gráficos mostram P85, P90 e outros percentis sem explicação, nem na aba de explicação; o sistema tem que ser autoexplicativo.

Base: leitura do código em `/home/rodrigoisensee/MetricasDSPD-wt/front-t15/web/src` (`features/ajuda/AjudaPage.tsx`, `components/ui/Dica.tsx`, `components/ui/SeloJanela.tsx`, `components/charts/Legenda.tsx`, cartões O2, O3, O9, T7, E1, S1, previsão, resumo e `content/catalogo-metricas.ts`). Nada medido, nenhuma ferramenta rodada (`lido`). Hipótese: o que o dono ainda não confirmou.

Regras que esta proposta respeita (CLAUDE.md): percentis 50/85/95 em janela móvel de 12 semanas; abaixo de 20 itens não se publica estatística; tempo em dias úteis (Sustentação em horas úteis); média nunca sozinha. A proposta explica os percentis que já existem; não cria percentil novo.

## 1. Levantamento: onde há sigla ou termo sem explicação

Resumo: a aba Ajuda cita "Percentis 50/85/95" e usa P85 dentro da definição de SLE, mas **nenhuma entrada define P50, P85, P95 nem "percentil"**; o glossário não tem mediana, janela, dias úteis nem Monte Carlo. Nos cartões, o P aparece em rótulos de linha, cabeçalhos de tabela, legendas de forma e frases, sem nenhuma dica. Única dica existente sobre o assunto: `SeloJanela` ("Os percentis usam sempre as últimas 12 semanas..."), que não explica o que é percentil.

**P90 não aparece no código lido** (busca por `P90`, `P99`, `P75`, `P80` em `web/src`, sem testes: nenhuma ocorrência). Hipótese: o dono viu "P85" e "P95" e leu errado, ou viu um rótulo gerado de outra tela. Pedimos ao Jarvis/dono a tela onde viu P90 (ver P-1); se existir, é bug de regra (só 50/85/95 são publicados).

| # | Termo | Onde aparece (arquivo, cartão) | O que falta |
|---|---|---|---|
| L1 | P50, P85, P95 (linhas de referência no gráfico) | `features/operacional/components/CartaoO2.tsx` (O2, idade do WIP, linhas 120-122); `CartaoO3.tsx` (O3, tempo de ciclo, 100-102); `features/tatico/components/CartaoT7.tsx` (T7, 95-97); `features/estrategico/components/CartaoE1.tsx` (E1, 86) | Rótulo "P85" solto na linha; só a legenda `Legenda.tsx` repete a sigla |
| L2 | "Acima do P95", "Entre P85 e P95", "até o P85" (legenda de formas) | `CartaoO2.tsx` (35-36, 127-129); `CartaoO3.tsx` (106); `CartaoT7.tsx` (91) | Não diz de que conjunto é o P95 (itens já entregues do mesmo tipo, na janela) |
| L3 | Cabeçalhos "P50 (dias úteis)", "P85", "P95" nas tabelas | `CartaoO3.tsx` (55-57); `CartaoO9.tsx` (86-97); `CartaoS1.tsx` (98-99, S1); `previsao.tsx` (73-91, 375-377); `fluxo.tsx` (sprints, 256-257) | `<th>` sem dica |
| L4 | "P85 do tempo de ciclo", "Itens abertos acima do P95" (números grandes do Resumo) | `features/operacional/resumo/BlocoFluxo.tsx` (79, 95); `TendenciaFluxo.tsx` (109, 116) | Cifra com sigla, sem o que significa |
| L5 | "Pede atenção": "N itens acima do P95", "P85 do tempo de ciclo subiu" | `features/operacional/atencao.ts` (23, 58); `features/visao-geral/textos.ts` (32, 66, "acima do P95 de idade") | A faixa de atenção é a primeira coisa lida e é a mais técnica |
| L6 | Frase de leitura do O3: "85% ficam prontos em até N; metade em até M ... passaram do P95" | `CartaoO3.tsx` (33, 138) | Boa (já traduz P85/P50), mas só ela traduz; padrão não reaproveitado |
| L7 | Razão "P85 ÷ P50" (previsibilidade) | `features/complementares/fluxo.tsx` (O6, 126) e `catalogo-metricas.ts` (388, "abaixo de 2,5") | Sigla e conta sem explicar "quanto o prazo pior é maior que o típico" |
| L8 | Monte Carlo, "chance de meio a meio", "compromisso externo no P85" | `features/complementares/notas.ts` (120, 158); `previsao.tsx` (28, 45, 109, 352); `catalogo-metricas.ts` (523, 604) | "Monte Carlo" nunca é explicado; "use o P85" não diz por quê |
| L9 | Percentis do deslize, "mediana, P85 e média", "P50, P85 e média do tamanho das sprints" | `features/complementares/estrategicas.tsx` (240); `fluxo.tsx` (234, 273-279) | Sigla em frase de amostra insuficiente |
| L10 | "Janela móvel de 12 semanas", "janela anterior" | `AjudaPage.tsx` (98, 109); `SeloJanela.tsx`; `CartaoO3.tsx` (138) | Janela "móvel" não é explicada; o selo só aparece quando o período difere |
| L11 | "Dias úteis", "horas úteis", "1 dia útil = 8 h / 8 h 48 min" | `AjudaPage.tsx` (14, 38, 99-101); cabeçalhos de tabela e `fmtDiasUteis` em todos os cartões | Definição só dentro do parágrafo de Ajuda; nos cartões, sem dica |
| L12 | "Mediana" | `CartaoO9.tsx` (45, 86), `CartaoS1.tsx` (93), `fluxo.tsx` (234) | Ausente do glossário |
| L13 | Mínimo de 20 itens ("Abaixo de 20 não publicamos mediana nem P85") | `CartaoE1.tsx` (27); `CartaoS1.tsx` (161); `AmostraInsuficiente` (todos os cartões) | A frase diz a regra, não o porquê ("poucos itens dão número instável") |
| L14 | SLE ("o P85 publicado") | `AjudaPage.tsx` (26-27) | Define uma sigla com outra sigla |
| L15 | Metas com percentil ("Nenhum item acima do P95 sem plano de ação", "Reduzir o P85 em 20% no semestre") | `catalogo-metricas.ts` (43, 63, 388, 523, 541, 604); `CartaoMetrica.tsx` (77) | Meta lida sem saber o que é P85 |
| L16 | Outras siglas e termos no glossário ou só nos cartões: WIP, SLA, MTTA, MTTR, Aging, vazão, SLE | `AjudaPage.tsx` (GLOSSARIO) | Estão no glossário, mas não ligados ao ponto de uso (sem dica no cartão). Fora de escopo detalhar: tratar na mesma estrutura (CA-9) |
| L17 | "Número no `aria-label`": `NumeroGrande` lê "P85: 9 dias úteis" | `components/ui/NumeroGrande.tsx` (9) | Leitor de tela lê "P85" sem expansão |

## 2. Proposta

Princípio: **um texto por termo, escrito uma vez, mostrado em três lugares** (legenda junto ao gráfico, dica no termo, entrada na Ajuda). Quem não é técnico entende sem sair da tela; quem quer mais abre a Ajuda.

### 2.1 Fonte única dos textos
Novo módulo `web/src/content/termos.ts` (junto de `catalogo-metricas.ts`) com, para cada termo: `id`, `rotulo`, `curto` (texto padrão da seção 3, usado na dica e na legenda) e `longo` (o da Ajuda, quando maior). A Ajuda gera o glossário dessa fonte; legenda e dica leem dela. Nenhum cartão escreve a explicação à mão. A janela e o mínimo vêm dos parâmetros únicos (`JANELA_PERCENTIS_PADRAO`, `textoJanela`, constante dos 20 itens), nunca digitados ("12 semanas" e "20" no texto saem do parâmetro).

### 2.2 Legenda curta junto do gráfico (sempre visível)
Em todo gráfico ou tabela que mostre P50/P85/P95, uma linha "Como ler" logo abaixo do título, em texto (não só tooltip), com só os percentis presentes naquele cartão:

```
 Tempo de ciclo por tipo (dias úteis)
 [ gráfico com linhas P50 pontilhada, P85 tracejada, P95 sólida ]
 -- P50  metade dos itens terminou em até este tempo
 -- P85  85 de cada 100 itens terminaram em até este tempo
 -- P95  95 de cada 100 terminaram em até este tempo; acima disso é exceção
 Últimas 12 semanas · só itens entregues · mínimo de 20 itens   (i) O que é percentil?
```

Implementação (descrição, o código é do react-frontend): `Legenda.tsx` ganha o campo opcional `dica` em `ItemLegenda`; cada rótulo (P50, P85, P95) usa o texto curto de `termos.ts` ao lado da amostra de traço. A linha "Últimas 12 semanas · ..." reaproveita `SeloJanela` ou o texto de janela. O link "O que é percentil?" leva a `/ajuda#glossario` (âncora do termo).

### 2.3 Dica acessível no termo
Todo rótulo que mostra sigla (rótulos de linha, `<th>` de tabela, número grande, frase de atenção, meta) ganha o componente `Dica` existente (`role="note"`, abre por clique, toque, Enter/Espaço e hover; Esc fecha; WCAG 1.4.13) com o texto curto do termo. O gatilho é um botão com `aria-label` "O que é P85?" (nunca "Mais informações" genérico). Sem sigla nova: a dica não substitui a legenda, complementa (celular e leitor de tela não têm hover). Nas frases corridas (Pede atenção, leitura do cartão) o termo vira, na primeira ocorrência, "P85 (85 de cada 100 itens)"; nas seguintes, só a dica.

Para leitor de tela: `NumeroGrande` e as tabelas leem a forma expandida ("P85, 85 de cada 100 itens terminaram em até 9 dias úteis"), não só "P85: 9 dias úteis" (L17).

### 2.4 Aba de explicação (Ajuda)
- Nova seção "Percentis, em linguagem simples" antes de "Como lemos os números", com um exemplo único e numérico: "Imagine 100 entregas ordenadas da mais rápida para a mais lenta. A 50ª é o P50; a 85ª, o P85; a 95ª, o P95. Se o P85 é 9 dias úteis, 85 das 100 entregas levaram 9 dias úteis ou menos".
- Glossário reorganizado em dois grupos: "Como lemos os números" (percentil, P50/mediana, P85, P95, média, janela móvel de 12 semanas, dias úteis, horas úteis, mínimo de 20 itens, Monte Carlo, razão P85 ÷ P50) e "Termos do fluxo" (os atuais). Cada entrada com `id` de âncora (`#termo-p85`) para o link das legendas.
- O parágrafo "Como lemos os números" deixa de ser lista de jargão e passa a apontar para as entradas.
- "SLE" deixa de ser definido por "o P85 publicado" e passa a "Prazo esperado de entrega por prioridade: 85 de cada 100 itens saíram em até este prazo" (L14).

### 2.5 Previsão (Monte Carlo)
Legenda fixa no topo das telas de previsão: "Como a previsão é feita: o sistema repete 10 mil vezes o que aconteceu nas últimas 12 semanas e vê onde as entregas terminam. P50 = chance de meio a meio; P85 = 85 de cada 100 simulações terminam nesta data ou antes (use para compromisso com o cliente); P95 = 95 de cada 100. Vale se o escopo não crescer". (O número de repetições e a convenção das colunas "quantos itens cabem" devem ser confirmados pelo arquiteto contra a biblioteca; ver P-2.)

### 2.6 Amostra mínima
`AmostraInsuficiente` ganha uma segunda frase fixa com o porquê: "Com menos de 20 itens, o percentil muda muito de uma semana para outra e enganaria". Nunca aparece percentil nem linha de referência abaixo de 20 (regra do CLAUDE.md inalterada).

## 3. Texto padrão de cada termo (curto, único)

Estes textos valem em legenda, dica e Ajuda (a Ajuda pode estender com o exemplo da seção 2.4, nunca contradizer). `[X]` = unidade do cartão (dias úteis ou horas úteis); `[janela]` = `textoJanela(JANELA_PERCENTIS_PADRAO)`.

| Termo | Texto padrão |
|---|---|
| Percentil | Valor que separa uma parte dos itens do resto. P85 = 85 de cada 100 itens ficam neste valor ou abaixo. |
| P50 (mediana) | Metade dos itens terminou em até este tempo. É o tempo típico. |
| P85 | 85 de cada 100 itens terminaram em até este tempo. É o prazo seguro para combinar com o cliente. |
| P95 | 95 de cada 100 itens terminaram em até este tempo. Acima disso é exceção e merece atenção. |
| Mediana | O valor do meio: metade dos itens fica abaixo e metade acima. Mesmo que P50. |
| Média | Soma dividida pelo número de itens. Puxada por casos extremos; por isso nunca aparece sozinha. |
| Acima do P95 (itens abertos) | Item em andamento que já está mais velho do que 95 de cada 100 itens do mesmo tipo entregues na [janela]. |
| Entre P85 e P95 | Item em andamento mais velho do que 85 de cada 100 itens entregues do mesmo tipo, mas dentro do limite do P95. |
| Variação do P85 | Quanto o P85 de hoje mudou em relação ao P85 da janela anterior. Subiu = os prazos estão ficando mais longos. |
| Razão P85 ÷ P50 | Quantas vezes o prazo seguro (P85) é maior que o tempo típico (P50). Quanto menor, mais previsível. |
| Janela móvel de 12 semanas | Os números usam só as últimas 12 semanas e andam um dia a cada dia. Entregas mais antigas saem do cálculo. |
| Dias úteis | Dias de trabalho, sem sábados, domingos e feriados. No fluxo de projeto, 1 dia útil = 8 h. |
| Horas úteis | Horas dentro do expediente, sem noites, fins de semana e feriados. Na Sustentação, 1 dia útil = 8 h 48 min. |
| Mínimo de 20 itens | Com menos de 20 itens o percentil oscila demais e enganaria; por isso não é mostrado. |
| Monte Carlo | Simulação que repete milhares de vezes o ritmo de entrega das últimas [janela] para ver quando o trabalho tende a terminar. Mostra chances, não promessas. |
| Previsão P50 / P85 / P95 | Em 50, 85 ou 95 de cada 100 simulações o trabalho termina até esta data. P85 é a recomendada para compromisso externo. |
| SLE | Prazo esperado de entrega por prioridade: 85 de cada 100 itens saíram em até este prazo. |

Regra de redação: no máximo duas frases, sem sigla dentro de sigla, sem "estatístico", sem fórmula.

## 4. Critérios de aceite (EARS)

- `CA-1` QUANDO um cartão exibe P50, P85 ou P95 em linha de referência, legenda, cabeçalho de tabela ou número grande O SISTEMA DEVE mostrar, ao lado do rótulo, um gatilho de dica com `aria-label` "O que é P50?" (ou P85, P95) cujo conteúdo é o texto padrão da seção 3.
- `CA-2` ENQUANTO um cartão exibe linhas ou colunas de percentil O SISTEMA DEVE mostrar, junto ao gráfico ou à tabela e sem interação, uma legenda em texto com a explicação curta de cada percentil presente, sem listar os ausentes.
- `CA-3` QUANDO a legenda de percentis é exibida O SISTEMA DEVE mostrar a janela (textoJanela do parâmetro único) e o mínimo de 20 itens na mesma linha, sem número escrito à mão.
- `CA-4` QUANDO a pessoa abre a página Ajuda O SISTEMA DEVE listar no glossário uma entrada com `id` de âncora para cada termo da seção 3 (percentil, P50, P85, P95, mediana, média, janela móvel, dias úteis, horas úteis, mínimo de 20 itens, Monte Carlo, razão P85 ÷ P50, acima do P95, entre P85 e P95, variação do P85, previsão, SLE).
- `CA-5` QUANDO a pessoa abre a Ajuda O SISTEMA DEVE mostrar a seção "Percentis, em linguagem simples" com o exemplo das 100 entregas, antes do glossário.
- `CA-6` O SISTEMA DEVE usar, em legenda, dica e Ajuda, o mesmo texto padrão por termo, vindo de uma única fonte (`web/src/content/termos.ts`); QUANDO o texto de um termo muda na fonte O SISTEMA DEVE refletir a mudança em todos os três lugares sem outra edição.
- `CA-7` QUANDO a pessoa clica em "O que é percentil?" na legenda O SISTEMA DEVE abrir a Ajuda posicionada na âncora do termo e mover o foco para ela.
- `CA-8` QUANDO a pessoa aciona o gatilho de dica por clique, toque, Enter ou Espaço O SISTEMA DEVE abrir o texto, e QUANDO pressiona Esc O SISTEMA DEVE fechá-lo e manter o foco no gatilho (comportamento do `Dica` atual, sem regressão).
- `CA-9` QUANDO um termo do glossário atual (WIP, SLA, MTTA, MTTR, aging, vazão, SLE, espera invisível) aparece em rótulo de cartão O SISTEMA DEVE mostrar a dica com o texto do glossário, da mesma fonte única.
- `CA-10` QUANDO um leitor de tela lê um número grande ou célula de percentil O SISTEMA DEVE anunciar a forma expandida (ex.: "P85, 85 de cada 100 itens terminaram em até 9 dias úteis") e não só a sigla.
- `CA-11` QUANDO o Resumo, "Pede atenção" ou a Visão geral citam um percentil em frase O SISTEMA DEVE explicar o termo na primeira ocorrência da tela (ex.: "acima do P95 (mais velho que 95 de cada 100 itens entregues)") e oferecer a dica nas demais.
- `CA-12` QUANDO a tela de previsão é exibida O SISTEMA DEVE mostrar a legenda "Como a previsão é feita" com a explicação do Monte Carlo e a de P50, P85 e P95 em termos de simulações.
- `CA-13` SE o cartão tem menos de 20 itens ENTÃO O SISTEMA DEVE exibir a frase "Com menos de 20 itens, o percentil muda muito de uma semana para outra e enganaria", sem nenhum percentil, linha de referência ou legenda de percentil.
- `CA-14` O SISTEMA DEVE publicar somente P50, P85 e P95; SE algum componente receber outro percentil (por exemplo P90) ENTÃO O SISTEMA DEVE não renderizá-lo e o teste de contrato DEVE falhar.
- `CA-15` O SISTEMA DEVE manter a dica e a legenda com contraste mínimo de 4.5:1, gatilho com alvo de pelo menos 24×24 px, e o significado nunca só por cor ou traço (o rótulo em texto permanece).
- `CA-16` QUANDO a tela é vista em largura de 360 px O SISTEMA DEVE quebrar a legenda em linhas sem rolagem horizontal e manter a dica acionável por toque.
- `CA-17` SE o texto de um termo da seção 3 aparecer escrito à mão em um cartão ou na Ajuda (fora de `termos.ts`) ENTÃO a verificação estática do projeto DEVE falhar (QA: busca pelos textos padrão fora da fonte; achado se houver cópia).

Rastreabilidade para o QA: cada `CA-n` vira ao menos um teste com o identificador no nome; `CA-10` e `CA-15` com `@axe` e leitura de nome acessível; `CA-13` e `CA-14` por teste de componente.

## 5. Perguntas ao dono (produto, bloqueantes)

Nenhuma bloqueia a implementação: as decisões abaixo têm recomendação e a entrega segue com ela.

- **P-1 (não bloqueante) Onde o dono viu "P90"?** O código lido só publica 50, 85 e 95. Recomendação: o dono indicar a tela (ou o Jarvis procurar no ambiente rodando); se existir, é defeito de regra a corrigir antes desta etapa. Até lá vale CA-14.
- **P-2 (para o arquiteto, não do dono)** Confirmar, contra a biblioteca compartilhada (T2.5), o número de repetições do Monte Carlo e a convenção de P50/P85/P95 nas colunas "quantos itens cabem em N semanas" (se P85 = quantidade atingida em 85% das simulações, o texto padrão da seção 3 precisa da variante "pelo menos"). Enquanto isso, o texto de "quantos itens cabem" usa "pelo menos" e o número "10 mil" fica fora do texto.
- **P-3 (produto) Nível de detalhe na Ajuda.** Recomendação: o exemplo das 100 entregas (seção 2.4) e nenhum termo estatístico (desvio, distribuição, quantil). Alternativa: parágrafo técnico opcional; descartada para manter o público não técnico.

## 6. Fora do escopo desta etapa

Redesenho dos gráficos, novas métricas, qualquer mudança de cálculo e a organização geral da Ajuda além das seções citadas. O hábito "uma dica por sigla" vale também para siglas futuras: entrada nova em `termos.ts` é parte do aceite de qualquer cartão novo (sugestão ao tech-lead para a definição de pronto).
