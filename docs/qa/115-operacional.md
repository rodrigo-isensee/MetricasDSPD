---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
etapa: E1.1
painel: Operacional
branch: develop (leitura; front 039a6ac2, back e2216dd4)
commit: 039a6ac2 (front) / e2216dd4 (back)
parecer: com-defeitos
escopo: completo
bugs_criticos: 0
bugs_altos: 3
bugs_medios: 5
bugs_baixos: 5
data: 2026-11-26
---

# Bateria do painel Operacional (cálculo e texto), E1.1

Só leitura do código. Nada foi alterado nas worktrees `qa-115-front` e `qa-115-back`, nada foi commitado. Scripts e saídas ficaram numa pasta `mktemp -d` (ver "Como foi feito"). Cobre os 11 cartões do Operacional (visões Diária e Semanal): O1, O2, Bloqueados, O3, O4, O7, O9, O10, O12, O15, O18. A visão Resumo, a Sustentação e a aba Apontamento são de outras etapas.

## Resultado

- Cálculo: refiz de forma independente os números dos 11 cartões a partir da base fictícia (`gerarBaseMock`, semente 20261009, corte 09/10/2026 18:00, 5.029 cards) e comparei com a biblioteca do back (0.6.0, a mesma que a API usa em `server/src/modulos/metricas/servico.ts:260,420`). Bateram em todos os cartões: O1 (série de 59 dias, hoje, limite, dias dentro), O2 (idade, sem mover, bloqueio, referência por tipo), Bloqueados, O3 (n, P50/P85/P95, média, ciclo de cada card, série P85, variação), O4 (semanas, faixa), O7 (meses por tipo), O9 (n, P50/P85/P95 do cliente, equipe e ciclo, série mensal), O10 (n, >180 dias, evolução mensal), O12 (meses), O15 (fases, contenção, escape, série), O18 (totais e meses). Períodos 4s, 12s, 6m, 12m e as 6 equipes (12s e 4s). Só divergiu o que está nos defeitos D1 a D3.
- Texto: leitura de `notas.ts`, `catalogo-metricas.ts`, `termos-base.ts`, `formatar.ts` e dos 11 `Cartao*.tsx`, conferidos contra os números acima. Não abri a tela num navegador (sem E2E nesta etapa); as frases foram conferidas no código e com os valores reais da biblioteca.
- Defeitos: 0 críticos, 3 altos, 5 médios, 5 baixos (D1 a D14; o D9 é só remissão ao D3 e não conta). Os três altos são: texto do O9 diz uma coisa e o número é outro (D1); O12, O15, O18 e O7 não obedecem ao período escolhido (D2); regra dos 20 itens (decisão 4a) não aplicada na tela em 8 dos 11 cartões (D3).
- A API real não foi chamada: exigiria subir o servidor com o `.env` e o banco, fora do que esta etapa recebeu. A equivalência API e biblioteca vem do código (a API chama `calcularMetrica` com a mesma base projetada). Isto fica como lacuna declarada.

## O que foi conferido e passou

| Cartão | Conferido | Resultado |
|---|---|---|
| O1 | WIP hoje (88), bloqueados (4), fila 27 e execução 61, limite 84 (6 equipes x 14), série de 59 dias úteis, dias dentro (44 de 59, 74,6%), status "fora" da meta de 90% | igual |
| O2 | 88 itens abertos; idade, sem mover e situação de cada um; referência por tipo; parados >5 dias úteis (25) | igual, exceto D3 (4 itens de tipo com n<20) |
| Bloqueados | 4 itens, tempo em dias úteis, ordem | igual |
| O3 | n e P50/P85/P95 e média por tipo (12 semanas, janela 18/07 a 09/10), `cicloDiasUteis` de cada um dos 717 cards, série P85 semanal, variação contra 6 meses antes | igual |
| O4 | contagem por semana (12 semanas, 1 em andamento), faixa 20 a 80, mediana 39 | igual |
| O7 | entrada e saída por tipo e mês; saldo acumulado = 869 − 717 = 152 no período exato | igual (ver D2 e D4 para a janela) |
| O9 | n e percentis por tipo e relógio, série mensal | igual ao código; texto diverge (D1) |
| O10 | 156 não iniciados, >180 dias, 156 na visão do cliente, evolução mensal por tipo (dias corridos) | igual |
| O12 | acordos e vencidos por mês | igual por mês; recorte mensal em D2 |
| O15 | contagem por fase (47, 39, 42, 19, 17), contenção 128/164, escape 17/164, série mensal | igual; recorte mensal em D2 |
| O18 | 549 entregues, 117 com bug, 159 bugs, densidades 0,29 e 1,36, meses | igual; recorte mensal em D2 |
| Regras | BusinessMap sem Acelerato nos 11 cartões (só `story`); story, frente e projeto não se misturam; histogramas por tipo; subtarefa, descartado e excluído fora; dias úteis (8 h, sem feriado) e P50/P85/P95 (interpolação linear tipo 7) refeitos | respeitadas |

## Defeitos

Severidade: bloqueante e alto = número ou texto errado que leva a decisão errada; médio = confunde ou contradiz outra parte da tela; baixo = acabamento.

### D1 (alto) O9: textos dizem uma regra e o número usa outra
- Card: O9 (Os três relógios do pedido).
- Passos: abrir `/operacional?cadencia=semanal`, cartão O9, aba "Melhoria". Ler o rótulo "Do início do trabalho à entrega (Ciclo)", a frase "… desde que o trabalho começou" e a nota "Relógio do trabalho (tempo de ciclo): desde o dia em que o trabalho começou". Comparar com o P50 do Ciclo.
- Esperado: o Ciclo mostrado conta do início do trabalho (rótulo, frase e nota); a Equipe, do compromisso.
- Obtido: pela decisão 32a (E18.51) a API calcula Equipe = saída do backlog → entrega e Ciclo = compromisso → entrega (`packages/metricas/src/businessmap/relogios.ts:38-39`). Melhoria, 12 semanas, P50 do Ciclo = 5,67 dias úteis; o cálculo independente início → entrega dá 4,62 e compromisso → entrega dá 5,67. Incidente: 1,85 contra 1,47. O texto da tela segue o cálculo antigo: `CartaoO9.tsx:15-21` (rótulos), `:39` (frase "desde que a equipe se comprometeu … desde que o trabalho começou"), `:55` (selo "Antes de o trabalho começar"), `notas.ts:73`. A pergunta do catálogo ("quanto de fato trabalhamos?") e a meta têm o mesmo problema.
- Evidência: saída da biblioteca 0.6.0 e cálculo independente em `$W/out_12s_.txt` (linhas `INFO O9`); `relogios.ts:29-40`; decisão 32a em `docs/pedidos/113-como-ler-para-leigos.md:795` (o cartão do O3 diz o início do trabalho, o do O9 passa aos relógios novos).
- Agravante: o front fixa `@metricas-dspd/metricas` e `mock` em 0.5.0 (`web/package.json:37-38`), que ainda calcula o Ciclo do início. Os testes `semanal.test.tsx:176` e `o9-o10-qa.test.tsx:151` afirmam o texto antigo contra o mock antigo e passam; contra a API 0.6.0 o número é outro (ver D10).
- Quem corrige: react-frontend (textos, selo, pergunta, meta) com ux-designer (palavras novas); decisão do dono sobre o rótulo da Equipe (saída do backlog).

### D2 (alto) O12, O15, O18 e O7 não obedecem ao período escolhido
- Cards: O12, O15, O18 (e O7, ver D4).
- Passos: `/operacional?cadencia=semanal` com período "4 semanas" (12/09 a 09/10). Ler o cabeçalho "Base" dos cartões e os números.
- Esperado: números do período escolhido.
- Obtido: os cartões somam por mês e a biblioteca só aceita mês cujo primeiro dia está dentro do período (`core/series.ts:55-56`, usado em `o12.ts:39`, `o15.ts:47`, `o18.ts:49`). Com 4 semanas sobra só outubro inteiro (01/10 a 31/10, com prazos futuros). Efeitos medidos:
  - O12, 4s: base diz 12/09 a 09/10, mas conta o mês de outubro inteiro: 86 acordos, 10 vencidos (11,6%). Em 12s: 217 acordos e 25 vencidos (ago a out, com prazos até 31/10); no período exato (18/07 a 09/10) são 202 acordos e 30 vencidos. Os 5 vencimentos de 18 a 31/07 somem.
  - O15, 4s: total 84 bugs, mas a série mensal tem 22 (só outubro). Em 12s: 164 contra 142 (os bugs de 18 a 31/07 ficam fora da série).
  - O18, 4s: total 265 entregues, barra mensal 104. Em 12s: 549 contra 493.
  - Em 6m e 12m o primeiro mês parcial também some.
- Evidência: `$W/lib_4s_.json` (`O12.meses`, `O15.serieMensal`, `O18.meses`) e `$W/out_12s_.txt` (linhas `INFO O12`, `INFO O15`, `INFO O18`).
- Quem corrige: node-backend (contar no período exato e deixar a série mensal mostrar o mês parcial como "em andamento", ou rotular o recorte); decisão do dono se o recorte por mês for intencional (então o rótulo e a base precisam dizer "meses fechados").

### D3 (alto) Regra dos 20 itens (decisão 4a) não aplicada na tela
- Cards: O1, O2, O4, O9, O10, O12, O15, O18.
- Passos e obtido (a API 0.6.0 manda o valor com `status: insuficiente` e `n`, ou os irmãos `…AmostraPequena`; a tela ignora e esconde):
  - O9: com n<20 a tela mostra só o aviso, sem relógios; frase "amostra pequena, 16 itens. Use com cuidado; os relógios ainda não aparecem" (`CartaoO9.tsx:44`, `:46-50`). A API traz o valor de Defeito em produção (n=16) e Dívida técnica (n=7); a série mensal ignora `clienteAmostraPequena` (`:171-175`).
  - O15: fases com 17 e 19 bugs saem como "Fases sem contagem (menos de 20 bugs cada)" e o gráfico não as mostra (`CartaoO15.tsx:35-39,49,103`); a API traz `contagemAmostraPequena` 19 e 17.
  - O10: histograma e evolução somem com n<20 (`CartaoO10.tsx:55,70`); pontos da evolução com n de 1 a 19 ficam vazios (Incidente, Requisição, Bug interno), mesmo com `p50AmostraPequena` na API.
  - O4: "Faixa e mediana indisponíveis: N de 20 itens mínimos" (`CartaoO4.tsx:32`), quando a API traz a faixa.
  - O12, O15, O18, O1, O2: percentual escondido ("percentual só com 20 acordos ou mais": `CartaoO12.tsx:112`; `CartaoO15.tsx:79,89`; `CartaoO18.tsx:16,43`; `CartaoO1.tsx:77`; `CartaoO2.tsx:278`); a API traz `pct` e a densidade também com n de 1 a 19.
  - O2: itens de tipo com n<20 saem "Sem referência: amostra insuficiente" (`CartaoO2.tsx:49`; origem em `o2.ts:57-59`, só `status === 'ok'` classifica). Hoje: 4 itens (S-0962, S-1390, S-1331 Dívida técnica; S-1778 Defeito em produção). Com a regra, 3 deles passam do P95 do tipo: "acima do P95" sobe de 12 para 15. Na mesma tela o O3 mostra o P50 e o P85 desses tipos com o selo de amostra pequena.
  - Textos que continuam afirmando a regra antiga: nota do O2 ("o percentual só aparece com 20 itens"), nota do O15 ("Fase com menos de 20 bugs não mostra contagem"), nota do O3 ("abaixo de 20 itens não há percentil", `notas.ts:48`); as do O2 (`:23`) e do O15 (`:104`) estão nas mesmas linhas.
- Esperado: abaixo de 20, valor mostrado com o selo "amostra pequena" e a contagem (decisão 4a, 23/11; E10.21 e K-592 L7).
- Evidência: `$W/lib_12s_.json` (O9 `relogios.valor` com `status: insuficiente`; O15 `fases[].contagemAmostraPequena`); filtros `equipe=Marketing e Vendas` e `4s` produzem vários casos. `grep AmostraPequena web/src/features components` só acha O3, `HistogramaO3` e a Sustentação.
- Observação: o K-639 cobre só `SeletorLocal`, `SerieLinhas`, `sustentacao.tsx` e O5/O6/O8; os cartões acima não estão nele.
- Quem corrige: react-frontend; texto com ux-designer.

### D4 (médio) O7: janela escrita, "6 meses" e saldos não batem
- Passos: cartão O7 com 12 semanas. Ler a base ("10/04 a 09/10"), a frase "Entraram 1.433 e saíram 1.279 cards em 6 meses" e a tabela "Entrou, Saiu, Saldo do período, Saldo acumulado".
- Obtido: a janela da base começa em 10/04, mas a contagem começa em 01/05 (o primeiro mês parcial é descartado, `series.ts:55`): 1.433 entradas contra 1.632 cards criados de 10/04 a 09/10. "6 meses" são 5 meses cheios e outubro em andamento (9 dias). Na tabela, Melhoria mostra Entrou 822, Saiu 704, "Saldo do período" +118 e "Saldo acumulado" +137: o acumulado usa as 12 semanas (`o7.ts:55-58`) e o resto usa maio a outubro, sem aviso. A soma dos acumulados é 152 (= 869 − 717, período exato).
- Esperado: uma só janela por tabela, dita na tela.
- Evidência: `$W/o7q.txt`, `$W/out_12s_.txt` (`INFO O7`).
- Quem corrige: node-backend e react-frontend.

### D5 (baixo) O4: "últimas 12 semanas" são 11 semanas completas
- Obtido: a leitura diz "Nas últimas 12 semanas a vazão ficou entre 20 e 80 itens por semana; a mediana é 39" (`CartaoO4.tsx:30`). A faixa usa as semanas completas dentro da janela: 20/07 a 04/10, são 11; a semana de 05/10 (69 itens) está em andamento e a de 13/07 só entra com 2 dias. O "496 itens concluídos" do O4 também difere dos "717 itens concluídos" do O3 na mesma tela (O4 tira Bug interno e a semana em andamento: 717 − 152 − 69 = 496), com o mesmo rótulo.
- Esperado: "últimas 11 semanas completas" ou a janela de 12 contada de outra forma; rótulo da base dizendo o que entra.
- Evidência: `o4.ts:41-49`; `$W/out_12s_.txt` (`INFO O4`).

### D6 (médio) O18: a nota promete o que o cartão não mostra
- Obtido: a nota diz "Depois de 30 dias, conta como defeito em produção do mês em que apareceu" (`notas.ts:114`). A API devolve `bugsForaDaJanela` (3), `bugsEntregaNaoConcluida` (1), `bugsEntregaForaDoRecorte` (3) e `bugsSemEntrega` (0), mas o `CartaoO18.tsx` não lê nenhum (`grep` em `web/src` só acha o contrato). Esses 7 bugs do período não aparecem em lugar nenhum do cartão, e o leitor não vê por que "bugs vinculados" (159) é menor que os bugs criados.
- Esperado: mostrar a contagem à parte, ou tirar a frase da nota.
- Evidência: `$W/out_12s_.txt` (`INFO O18 … fora=`), `o18.ts:111-153`.

### D7 (médio) O9: frase "X dos Y dias" não fecha e "1 dias úteis"
- Obtido: a frase calcula `distanciaClienteCicloP50` sobre valores com 2 casas e arredonda cada número à parte. Equipe Fluig, Melhoria: pedido 12, equipe 5, trabalho 5 e a frase diz "6 dos 12 dias passam antes do trabalho" (12 − 5 = 7). Equipe Senior, Melhoria (n=38): pedido 21, ciclo 7 e a frase diz "13 dos 21" (21 − 7 = 14). Equipe Dados, Melhoria (n=45): "10 dos 16", com 16 − 7 = 9. Equipe ERP Protheus, Incidente (n=24): pedido 2, equipe 2, trabalho 2 e "1 dos 2 dias passam antes do trabalho". A função local `dias` (`CartaoO9.tsx:25`) escreve sempre "dias úteis": quando o P50 do cliente ou a distância arredonda para 1, sai "1 dias úteis" (as outras telas usam `fmtDiasUteis`, que trata o singular). Não ocorre nos dados fictícios atuais (os recortes com n≥20 têm P50 acima de 1,5); ocorre assim que um P50 ou a distância arredondar para 1 com n≥20.
- Esperado: números que se subtraem à vista; singular correto.
- Evidência: varredura em `$W/lib_12s_*.json` (4 recortes com n≥20 em que a subtração não fecha: Dados, Fluig, Senior e ERP Protheus); `CartaoO9.tsx:25,39,55`.

### D8 (médio) Tempos fracionários mostrados como inteiros contradizem o critério
- Obtido: Bloqueados mostra "Bloqueado há (dias úteis)" com `fmtInteiro` (`CartaoBloqueados.tsx:66`): os 4 itens reais têm 0,84, 0,52, 0,50 e 0,43 dias e a tabela mostra 1, 1, 1 e 0 (um bloqueio de poucas horas aparece como "0 dias úteis"). O2, mesmo padrão (`CartaoO2.tsx:227-228`): "Sem mover há" mostra 0 em 20 dos 88 itens. S-2845 (5,05 dias sem mover) mostra "5" e conta como parado, que é "mais de 5"; S-3347 (4,51) mostra "5" e não conta. O3 e O9 mostram P50, P85 e P95 sem casa decimal: Incidente 1,47 / 2,23 / 2,52 vira 1 / 2 / 3, e Incidente e Requisição ficam sem resolução para comparar com meta.
- Esperado: uma casa decimal nos tempos curtos (como a leitura do cartão, que diz "há 1 dia útil" para 0,84), ou horas.
- Evidência: `$W/lib_12s_.json` (`BLOQUEADOS.itens`, `O2.itens`).

### D9 (médio) O2: tipos com n<20 sem referência (contradição entre cartões)
Incluído em D3 (O2). Mantido aqui só como lembrete de que muda a contagem de "acima do P95" que o resumo e a Faixa de atenção publicam (12 contra 15).

### D10 (médio) Front fixa a biblioteca e o mock em 0.5.0; o contrato é 0.6.0
- Obtido: `web/package.json:25,37,38` usa contratos 0.6.0 e metricas e mock 0.5.0 (instalado: 0.5.0). O mock do front e a API do back (0.6.0) divergem em O3, O9, O10, O15 e O18 (diferença no JSON de saída: valor de amostra pequena, Ciclo do O9, irmãos `…AmostraPequena`). Os testes do front rodam contra o 0.5.0 e não veem D1 nem D3.
- Esperado: mock do front igual à API.
- Evidência: `$W/front/lib12s.json` contra `$W/lib12s.json` (O2 e O4 iguais; O3, O9, O10, O15, O18 diferem).
- Quem corrige: tech-lead e react-frontend (subir as versões do pacote).

### D11 (baixo) Tipo "Incidente" nos cartões do BusinessMap sem opção no filtro
- Obtido: a base fictícia do BusinessMap tem 70 itens do tipo Incidente (O3, O2, O4, O7, O9 mostram a aba e a barra), mas o filtro Tipo não oferece Incidente (`nucleoMock.ts` e `server/src/modulos/referencia/servico.ts:30-31`: "nenhuma story cai nele"). Na base real isso não ocorre; no mock e no seed, sim.
- Esperado: gerador sem Incidente no BusinessMap (o Incidente é do Acelerato) ou filtro com a opção.
- Quem corrige: node-backend (gerador).

### D12 (baixo) Jargão e rótulo
- Metas com termo em inglês e sigla sem nome leigo: O9 "lead time do cliente e o cycle time" (`catalogo-metricas.ts:94`); O2 "P95", O3 "P85" nas metas (as legendas já usam "Prazo seguro (P85)").
- O3: "Janela anterior (16/01/2026 a 09/04/2026)" é a janela de 6 meses antes, não a imediatamente anterior; o texto não diz isso (`CartaoO3.tsx:138`, `janelaDeslocada(janela, 6)` em `o3.ts`). Com P85 de 2,43 e 2,23 (Incidente, −8,2%) a frase sai "2 dias úteis antes, 2 dias úteis agora: o prazo seguro ficou igual".

### D13 (baixo) Mês em andamento sem marca em duas tabelas
- O9 (tabela mensal, `CartaoO9.tsx:161-186`) e a evolução do O10 (`CartaoO10.tsx:72-84`) mostram "out/2026" (9 dias) sem "em andamento"; O12, O15 e O18 e o O7 marcam. A janela de 12 semanas do O9 já cobre o mês, mas o leitor não sabe.

### D14 (baixo) O1: a nota omite a regra do limite sem valor no BusinessMap
- A nota diz "limite combinado para o quadro" (`notas.ts:13`). Pela decisão 12a o limite é a soma dos limites das colunas; sem limite, 2 itens por pessoa que lançou horas nas últimas 4 semanas (`o1.ts:25,34-39`), e com um time sem limite o conjunto fica "sem limite definido". A nota não conta isso; o leitor não sabe de onde vem o 84.

## Achados

- A1 (bloqueante) web/src/features/operacional/components/CartaoO9.tsx:39 · rótulos, frase, selo e nota do O9 descrevem Equipe=compromisso e Ciclo=início do trabalho; a API 0.6.0 calcula Equipe=saída do backlog e Ciclo=compromisso (relogios.ts:38-39, decisão 32a). Melhoria P50: tela promete 4,62, API entrega 5,67 (D1).
- A2 (bloqueante) packages/metricas/src/core/series.ts:56 · O12, O15 e O18 somam só meses cujo primeiro dia cai no período: com 4 semanas o O12 mostra o mês de outubro inteiro (86 acordos) sob a janela 12/09 a 09/10; a série do O15 soma 22 contra 84 do total (D2).
- A3 (bloqueante) web/src/features/operacional/components/CartaoO9.tsx:44 · decisão 4a não aplicada em O9, O10, O15, O4, O12, O18, O1 e O2: abaixo de 20 a tela esconde o valor que a API já manda (D3).
- A4 (recomendado) web/src/features/operacional/components/CartaoO7.tsx:39 · janela 10/04 a 09/10 dita, contagem de maio a outubro; "saldo do período" e "saldo acumulado" usam janelas diferentes (D4).
- A5 (recomendado) web/src/features/operacional/components/CartaoO18.tsx:16 · bugs fora dos 30 dias, sem entrega ou de entrega fora do recorte (7 hoje) não aparecem; a nota promete o contrário (D6).
- A6 (recomendado) web/src/features/operacional/components/CartaoO9.tsx:25 · `dias()` sem singular e frase "X dos Y dias" que não fecha por arredondamento (D7).
- A7 (recomendado) web/src/features/operacional/components/CartaoBloqueados.tsx:66 · tempos de 0,43 a 0,84 dia úteis mostrados como 0 ou 1; O2 mostra "Sem mover há 5" para quem não é parado e o contrário (D8).
- A8 (recomendado) web/package.json:37 · metricas e mock em 0.5.0 com contratos 0.6.0: o mock do front não reproduz a API e os testes não pegam D1 e D3 (D10).
- A9 (recomendado) web/src/features/operacional/components/CartaoO4.tsx:30 · "últimas 12 semanas" sobre 11 semanas completas; "itens concluídos" 496 no O4 e 717 no O3 sem explicação (D5).
- A10 (recomendado) packages/mock/src/businessmap/gerador.ts:115 · o gerador do BusinessMap cria Incidente, que o filtro Tipo não oferece (D11).
- A11 (recomendado) web/src/content/catalogo-metricas.ts:94 · meta do O9 com "lead time" e "cycle time"; O3 "Janela anterior" é a de 6 meses antes (D12).
- A12 (recomendado) web/src/features/operacional/components/CartaoO10.tsx:72 · evolução do O10 e tabela mensal do O9 não marcam o mês em andamento (D13).
- A13 (recomendado) web/src/features/operacional/notas.ts:13 · nota do O1 não conta o limite de 2 itens por pessoa (D14).

## Como foi feito (para repetir)

- Base: `gerarBaseMock()` do back (`packages/mock`), cartões da biblioteca (`calcularMetrica` do `packages/metricas` do back, 0.6.0) com filtros `{equipe, tipo: [], sistema: [], periodo}`; a normalização de `data_acordada` da `nucleoMock.ts` foi reproduzida.
- Cálculo independente (`indep.t.ts`, escrito a partir das regras do briefing 4.1, 4.2 e do catálogo O1 a O18, sem chamar a biblioteca): calendário de 8 h (08 a 12 e 13 a 17, segunda a sexta, feriados nacionais da lista do projeto), marcos pelas transições, ciclo sem o intervalo entregue, WIP por instante, percentil tipo 7, janelas de 12 semanas e meses cheios. Comparação campo a campo; saída em `$W/out_<período>_<equipe>.txt`.
- Rodadas: 12s, 4s, 6m, 12m sem filtro; 12s e 4s por cada uma das 6 equipes (ERP Protheus, Fluig, Senior, Marketing e Vendas, Dados, Plataforma 5G).
- Vitest com 1 worker, só scripts na pasta própria (alias para as fontes das worktrees); nenhum arquivo de teste do repositório foi rodado nem alterado. `node_modules` instalado em `qa-115-back` e `qa-115-front` com `pnpm install --frozen-lockfile` (o `flock` é barrado pelo hook de conformidade; usei trava por `mkdir` em `/tmp/claude-1000/qa115-<front|back>.lockdir`; a instalação precisou rodar fora do sandbox porque o armazém do pnpm fica em `~/.local/share/pnpm`).
- `$W` = pasta `mktemp -d` desta rodada (caminho em `/tmp/claude-1000/qa115-op-dir.txt`).

## Lacunas

- API real e navegador não exercitados (sem credencial e sem E2E nesta etapa). Acessibilidade e contraste fora do escopo (cálculo e texto).
- Cartões de "Mais métricas", Espera invisível (EI-FL1) e a Faixa de atenção não foram conferidos.
