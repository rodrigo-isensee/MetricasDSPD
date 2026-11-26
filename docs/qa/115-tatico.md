---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
etapa: E1.4
painel: Tático
branch: develop (leitura; front 039a6ac2, back e2216dd4)
commit: 039a6ac2 (front) / e2216dd4 (back)
parecer: com-defeitos
escopo: completo
bugs_criticos: 0
bugs_altos: 4
bugs_medios: 7
bugs_baixos: 3
data: 2026-11-26
---

# Bateria do painel Tático (cálculo e texto), E1.4

Só leitura do código. Nada foi alterado nas worktrees compartilhadas nem commitado. Scripts e saídas ficaram em
`/tmp/claude-1000/tmp.BLLWiqjaOl` (cópia privada do back, `git archive` do e2216dd47, dependências instaladas lá).

## Método

- Base: `gerarBaseMock()` padrão (semente 20261009, corte 2026-10-09, 5.029 cards). Filtros: período 12 semanas (padrão do painel), sem equipe, sistema, tipo nem setor.
- Cálculo independente: reescrevi do zero, a partir de `cards`, `transicoes`, `colunas`, `bloqueios` e `config.sle`, o calendário útil (08-12 e 13-17, feriados, -03:00), os marcos, o ciclo, os blocos do lead time, a mediana e os percentis tipo 7. Não usei nenhuma função de métrica do back. Comparei com `calcularMetrica` (a API usa essa mesma função) com tolerância de 0,011.
- Tela: o front não tem `node_modules` na worktree; li o código dos cartões (`web/src/features/tatico`), os formatadores e o catálogo. Não renderizei a tela.

## O que foi conferido e passou (cálculo)

Zero diferenças entre o cálculo independente e a API, em todos os cartões.

| Cartão | Conferido | Resultado |
|---|---|---|
| T1 | n por prioridade (49, 46, 450, 9; 11 sem prioridade), mediana de Fila, Espera, Execução e Homologação, P50, P85, P95 do total, fração de fila | igual |
| T2 | n, k dentro do SLE, % (Crítica 47 de 49 = 95,9%; Alta 33 de 46 = 71,7%; Média 289 de 450 = 64,2%), contagem de estouros por etapa, sem prioridade | igual |
| T3 | itens e dias úteis por fatia, % de itens e de tempo (Correção 153 = 27,08%; Saúde 412 = 72,92%) | igual |
| T4 | 12 semanas (11 completas), chegada e vazão por prioridade, medianas, razão, backlog, totais, semanas para zerar, sinal de a fila crescer | igual |
| T5 | n e % de falha por sistema (8 grupos) e por área (8 grupos), grupos com menos de 20 | igual |
| T7 | 27 frentes concluídas, P50 22,49, P85 29,36, P95 38,12; 26 abertas em 9 projetos; idade (F-0073 = 30,5 dias úteis conferida à mão) | igual |
| T9 | total, originais, adicionadas, concluídas, em andamento, avanço, crescimento por projeto; 3 projetos sem início | igual |

Regras de domínio que a base respeita: tudo em dias úteis (dia de 8 h); janela de percentis de 12 semanas; BusinessMap sem mistura com o Acelerato (T1 a T9 só leem o BusinessMap); frente (T7, T9) e história (T1 a T5) nunca no mesmo gráfico; T7 só com `frente`, T9 só com `projeto`. Nenhuma métrica do painel lista pessoa.

## Defeitos

### D1 (alto) T4: "A fila cresce" com chegada igual à saída
- Passos: painel Tático, período 12 semanas, cartão T4, prioridade Crítica (ou Baixa).
- Esperado: razão 1,0 quer dizer "chega tanto quanto sai" (nota do cartão). A fila só cresce com razão acima de 1,0. A frase de leitura não pode contradizer o selo.
- Obtido: Crítica tem chegada 4 e vazão 4 (medianas), razão 1,00, selo "dentro da meta", e a leitura diz "chegam 4 itens por semana e saem 4 (medianas). A fila cresce: chegam mais itens do que saem". A tabela mostra "A fila cresce..." na coluna de semanas para zerar. Baixa: medianas 1 e 1, mas a leitura diz que a fila cresce (a regra usa as médias, 1,27 contra 0,73, e a tela mostra medianas).
- Evidência: `packages/metricas/src/businessmap/t4.ts:66` (`filaCresce = mediaV <= mediaC`, com igualdade, e por média); `web/src/features/tatico/components/CartaoT4.tsx:29` e `:76-77`.
- Efeito colateral: com razão 1,0 exato, "semanas para zerar" nunca aparece, e hoje nenhuma das 4 prioridades da base mostra esse número.

### D2 (alto) T4: o mínimo de 20 conta chegadas e saídas, não itens
- Passos: T4, prioridade Baixa, 12 semanas.
- Esperado: abaixo de 20 itens não publica sem aviso de amostra pequena (briefing 4.2, decisão 4a).
- Obtido: Baixa tem 14 chegadas e 8 saídas em semanas completas, n = 22 e publica razão 1,75 "fora da meta", faixas e medianas sem aviso. São 17 cartões distintos. O mesmo cartão que chegou e saiu conta duas vezes. A tela escreve "de 20 itens mínimos" sobre esse n.
- Evidência: `t4.ts:58` (`n = somaC + somaV`) e `t4.ts:65`; cartões distintos em `t4.ts` só entram em `semPrioridade` (`cartoesDe`). Cálculo independente: 17 cartões distintos.

### D3 (alto) T2: o mapa de calor culpa a Fila, que está fora do relógio do SLE
- Passos: T2, 12 semanas, mapa de calor "Estouros do SLE por etapa".
- Esperado: o texto do cartão diz que o tempo conta "do início do trabalho até a entrega"; a etapa que mais pesou deve ser uma das etapas desse relógio.
- Obtido: o estouro é medido pelo ciclo (início até entrega), mas a etapa vem da decomposição de T1, cuja Fila é "entrada até compromisso", anterior ao início. Média: 161 estouros, 129 em Fila, 22 Espera, 10 Execução, 0 Homologação. Alta: 13 estouros, 6 em Fila. O gráfico aponta quem priorizou como causa de um prazo que ainda não tinha começado a contar.
- Evidência: `t2.ts:28` e `:46` (ciclo), `t2.ts:49-51` (`blocosDe`), `blocos.ts` (`fila = horasUteisEntre(entrada, compromisso)`).
- Quem decide: é pergunta de regra (qual relógio vale), não inferência: ao usuário, antes da correção.

### D4 (alto) Decisão 4a não chegou ao Tático: de 1 a 19 itens a tela não mostra o valor e ainda escreve "20 itens mínimos"
- Passos: qualquer cartão T1, T2, T3, T4 ou T5 com grupo de 1 a 19 itens (na base: T1 Baixa n=9; T2 Baixa n=9; T5 Site/Marketing 8, CRM 9, Portal do cliente 10, Logística 8, Recursos Humanos 7).
- Esperado (pedido 113, E10 e decisão 4a): mostrar o valor com o aviso "amostra pequena" e a contagem.
- Obtido: a API devolve o valor (T1 Baixa: P50 24,6, P85 61,9; T2 `sleAmostraPequena`; T3 `pctAmostraPequena`; T5 `anteriorPctAmostraPequena`), mas os cartões só leem `status === 'ok'` e escrevem "Amostra pequena: 9 itens, sem barra" (T1), "Amostra insuficiente (9 de 20 itens mínimos). SLE: não publicado" (T2), "Fatia com menos de 20 entregas mostra só a contagem" e "menos de 20 itens entregues no total" (T3), "N de 20 itens mínimos" e traço na razão (T4), "Sem amostra suficiente ... de 20 itens mínimos" (T5). As notas Como é calculado de T1, T2, T3, T4 e T5 também dizem "menos de 20 não aparece".
- Evidência: `CartaoT1.tsx:94`, `CartaoT2.tsx:78`, `CartaoT3.tsx:23-24,87`, `CartaoT4.tsx:31,64`, `CartaoT5.tsx:113`, `notas.ts` (T1 a T5). O K-639 (L7 lote 2) não cita nenhum cartão do Tático.

### D5 (médio) T3: "Tempo em execução" é o tempo de ciclo inteiro
- Passos: T3, "Contar por: Tempo em execução".
- Esperado: dias úteis em execução (a nota diz "quanto tempo de trabalho cada uma tomou"; no T1 o bloco Execução é só coluna de trabalho sem bloqueio).
- Obtido: soma `cicloHU` (início a entrega, com filas e bloqueios dentro). Nas 565 entregas: ciclo 2.606 dias úteis; só Execução 1.338 (51%); Espera 1.623; Homologação 242. A mesma palavra, "execução", vale duas coisas na mesma tela.
- Evidência: `t3.ts:49,59-60`; `blocos.ts`; saída do cálculo independente `execVsCiclo`.

### D6 (médio) T4: "Backlog: pedidos que ainda esperam" inclui pedido em andamento
- Esperado: nota diz "pedidos que já chegaram e ainda esperam".
- Obtido: backlog = todo cartão ativo não entregue. Média 186 = 107 em Aguardando priorização, 8 em compromisso, 18 em fila interna depois de iniciado, 45 em execução e 8 em homologação. 79 de 186 já estão em andamento. O número alimenta "semanas para zerar".
- Evidência: `t4.ts:60-62`; `notas.ts` T4 (`comoSeCalcula`).

### D7 (médio) Projetos com o mesmo título aparecem iguais e se misturam no T7
- Base: P-0008 e P-0011 ("Programa regras de cobrança (Core 5G)"), P-0019 e P-0039 ("Programa portal de documentos (Fluig)"), P-0010 e P-0026, P-0033 e P-0038, P-0037 e P-0042 e outros.
- Obtido: no T7 as barras "Frentes abertas por projeto" mostram duas linhas com o mesmo rótulo (5 e 4; 4 e 1). Na dispersão a coluna do eixo é achada por `indexOf(título)`, então as frentes do segundo projeto caem na coluna do primeiro, e a lista de categorias repete o nome. No T9 a tabela tem linhas de mesmo cabeçalho. O contador "9 projetos" bate (conta por id), o gráfico não.
- Evidência: `CartaoT7.tsx` (`nomesProjetos`, `x: Math.max(0, nomesProjetos.indexOf(i.projeto))`); `t7.ts` (`nomeProjeto`).

### D8 (médio) T7: a meta mostrada contradiz o selo
- Obtido: o chip de meta do cartão vem do catálogo, "Limite explícito de frentes", e o selo diz "Sem limite de frentes" (decisão do dono, na nota). A base ainda traz `limiteFrentes: 12`, `acimaDoLimite: true` (26 abertas), que a tela ignora.
- Evidência: `web/src/content/catalogo-metricas.ts:198`; `CartaoT7.tsx` (`textoStatus="Sem limite de frentes"`); `notas.ts` T7 `meta`.

### D9 (médio) T4: meta "no acumulado do trimestre" com período variável
- Obtido: o chip de meta diz "Razão entre 0,9 e 1,0 no acumulado do trimestre", mas a razão vale para o período escolhido (4 semanas, 12 semanas, 6 ou 12 meses) e a nota diz só "Razão entre 0,9 e 1,0". Com 4 semanas, a mesma meta aparece em "trimestre".
- Evidência: `catalogo-metricas.ts:177`; `t4.ts` (`periodoDe`).

### D10 (médio) T5: "contra o semestre anterior" compara a janela do filtro, não um semestre
- Obtido: com o período padrão (12 semanas), a variação compara 12 semanas com as mesmas 12 semanas de seis meses antes (Fluig +52%, Protheus +8%), mas a tela escreve "contra o semestre anterior (meta −15%)".
- Evidência: `t5.ts:65-66`; `CartaoT5.tsx` (texto da variação). Quem decide: regra de negócio (a meta é "−15% ao semestre"), pergunta ao usuário.

### D11 (médio) "Prazo seguro (P85)" tem dois relógios no mesmo painel
- Obtido: T1 chama de prazo seguro o P85 do lead time (entrada até entrega; Média 24,5 dias úteis). T2 chama de prazo seguro o P85 que define o SLE (início até entrega; Média 5 dias úteis). Um leigo lê dois números diferentes para o mesmo termo, lado a lado.
- Evidência: `notas.ts` T1 `comoLer` e T2 `comoSeCalcula`; `t1.ts`, `t2.ts`.

### D12 (baixo) Singular e plural
- T3: "1 itens" e "1 dias úteis em execução" quando uma fatia tem 1 entrega (`CartaoT3.tsx:85-87`, `unidade` fixa no plural).
- T4: leitura "chegam 1 itens por semana e saem 1" (Baixa na base) (`CartaoT4.tsx:29`).
- T7: leitura "1 projetos têm frentes em andamento" e "1 estão acima" (`CartaoT7.tsx:34`); rótulos fixos "frentes em andamento" e "projetos com frentes em andamento" com valor 1.

### D13 (baixo) T1: os números do gráfico saem arredondados para inteiro
- Obtido: `formatar={(v) => fmtInteiro(v)}` no gráfico empilhado; Crítica tem Fila 0,34, Espera 1,06, Execução 0,65, Homologação 0,10, que aparecem como 0, 1, 1 e 0 dias úteis, enquanto a tabela abaixo mostra uma casa decimal (`CartaoT1.tsx`, `Barras`).

### D14 (baixo) T3: nomes de tipo da nota não são os do filtro Tipo, e a base fictícia não tem duas fatias
- A nota lista "Item de trabalho, História, Gestão, Enabler, Incidente de Produção, Bug de Produção, Chamado, Débito técnico, Processos, Kaizen", enquanto o filtro Tipo mostra Trabalho de produto, Habilitador, Defeito em produção, Incidente, Requisição, Dívida técnica, Melhoria. O mapeamento do código (`t3.ts`) põe Requisição em Correção em produção e Melhoria em Saúde técnica, e o comentário do contrato diz só "Defeito em produção".
- A base fictícia não tem história de tipo Trabalho de produto nem Habilitador: Produto e Habilitador ficam sempre em 0 e Saúde técnica leva 72,92% (Melhoria). O cartão nunca é visto com as quatro fatias na demonstração.

## Textos conferidos sem defeito

Títulos, perguntas, unidades e a fórmula de T2 (taxa dentro do SLE, "o prazo ou menos"), T3 (% de itens e de tempo), T9 (avanço = concluídas ÷ todas; crescimento = adicionadas ÷ originais; nota do projeto sem início, singular e plural), "mês em andamento" (T4 marca a semana em andamento e a deixa fora da razão e das faixas), ordem neutra por volume (T5) e por crescimento de escopo (T9, por projeto, não por pessoa), a faixa de atenção (T2, T4, T9), a legenda de formas do T7 (triângulo acima do P95, losango entre P85 e P95).

## Fora do que fiz

- Não rodei o front nem o Vitest da web (a worktree do front não tem dependências e a instrução era só ler). A conferência de tela é por leitura de código.
- Não recalculei Monte Carlo (T6 não está no painel).

## Achados

- A1 (bloqueante) packages/metricas/src/businessmap/t4.ts:66 · "A fila cresce" com razão 1,00 e medianas iguais (D1).
- A2 (bloqueante) packages/metricas/src/businessmap/t4.ts:58 · mínimo de 20 conta chegadas mais saídas; Baixa publica com 17 cartões (D2).
- A3 (bloqueante) packages/metricas/src/businessmap/t2.ts:49 · estouro do SLE atribuído à Fila, fora do relógio do SLE; pergunta de regra ao usuário (D3).
- A4 (bloqueante) web/src/features/tatico/components/CartaoT1.tsx:94 · decisão 4a ausente nos cartões T1 a T5 do Tático, com "20 itens mínimos" na tela (D4).
- A5 (recomendado) packages/metricas/src/businessmap/t3.ts:59 · "Tempo em execução" soma o ciclo inteiro (D5).
- A6 (recomendado) packages/metricas/src/businessmap/t4.ts:60 · backlog inclui pedido já em andamento (D6).
- A7 (recomendado) web/src/features/tatico/components/CartaoT7.tsx:77 · projetos de mesmo título se fundem na dispersão e duplicam rótulo (D7).
- A8 (recomendado) web/src/content/catalogo-metricas.ts:198 · meta do T7 contradiz o selo "Sem limite de frentes" (D8).
- A9 (recomendado) web/src/content/catalogo-metricas.ts:177 · meta do T4 "no acumulado do trimestre" com período variável (D9).
- A10 (recomendado) packages/metricas/src/businessmap/t5.ts:65 · "semestre anterior" é a janela do filtro deslocada seis meses; pergunta de regra ao usuário (D10).
- A11 (recomendado) web/src/features/tatico/notas.ts:1 · "prazo seguro (P85)" nomeia dois relógios em T1 e T2 (D11).
- A12 (recomendado) web/src/features/tatico/components/CartaoT3.tsx:85 · singular e plural em T3, T4 e T7 (D12).
- A13 (recomendado) web/src/features/tatico/components/CartaoT1.tsx:66 · valores do gráfico do T1 arredondados para inteiro (D13).
- A14 (recomendado) web/src/features/tatico/notas.ts:1 · tipos da nota do T3 diferem do filtro; base fictícia sem duas fatias (D14).
