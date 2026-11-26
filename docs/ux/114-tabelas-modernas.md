# Tabelas modernas (pedido 114, E1.1; ajustado em E1.2 pela decisão 1b do dono)

Estado: **aguardando o usuário** (validação do protótipo `docs/ux/prototipos/114-tabelas/index.html`). Nada aprovado.

## 1. Empatia (resumo)
- Quem usa: líder/coordenador (FL2/FL3) e analista de sustentação que abrem o painel para ler e conferir números; frequência semanal. Hipótese (não validada): leem a tabela para conferir o gráfico e procuram "o maior" ou "o mais recente".
- Dor (ordem do dono, 26/11): não dá para escolher quantas linhas ver, nem reordenar; o visual é básico.
- Contexto: desktop e também celular (375 px).

## 2. Inventário (repositório do front, develop 039a6ac2, leitura em `front-113-k651`)
Componente comum já existente: `web/src/components/ui/TabelaDados.tsx` (cabeçalho fixo, rolagem interna, `limite`/`linhasVisiveis`, expandir). Cerca de 50 usos. Agrupados por painel:

| Painel | Cards (arquivo) | Colunas típicas | Pessoa? |
|---|---|---|---|
| Apontamento | CartaoDiario (`Pessoa`, `Dia`, `Horas`, `Faixa`, `Observação`; há também uma grade própria pessoa x dia, `<table>` manual) | | **Sim** |
| Apontamento | CartaoMatriz (`Pessoa`, colunas por nível, `Total da linha`) | | **Sim** |
| Apontamento | CartoesCapacidade: série mensal (`Mês`, `Capacidade`, `Apontado`, `Apontamentos`, `Utilização`) | | Não |
| Apontamento | CartoesCapacidade: por pessoa (`Pessoa`, `Intervalo`, `Dias úteis`, `Capacidade`, `Apontado`, `Apontamentos`, `Utilização`) | | **Sim** |
| Apontamento | CartoesQualidade: geral (`Situação`, `Apontamentos`) | | Não |
| Apontamento | CartoesQualidade: por pessoa (`Pessoa`, `Apontamentos`, uma coluna por flag) | | **Sim** |
| Apontamento | CartaoDistribuicao (projeto, tipo, subgrupo: `Horas`, `Apontamentos`, `Parte das horas`) | | Não |
| Operacional (FL1) | CartaoBloqueados, O2, O3, O7, O9, SerieMensal | motivo, itens, dias, P50/P85, mês | Não |
| Tático (FL2) | T1, T4, T5, T7, T9 (manual); taticas.tsx (3 TabelaDados + 1 manual) | grupo, entregas, P50/P85, previsão | Não |
| Estratégico (FL3) | CartaoE3 (manual); estrategicas.tsx (3) | | Não |
| Sustentação | S1, S2, S3, S4, S7, CartaoMotivos; sustentacao.tsx (4) | motivo, chamados, tempos, meta | Não (só agregados) |
| Complementares | fluxo.tsx (4), operacionais.tsx (4 + 1 manual), previsao.tsx (5) | | Não |
| Espera invisível / Percepção | CartaoEI (manual), Distribuicao, Tendencia (manual) | grupo, percentuais | Não |
| Dados e catálogo | FalhasRecentes, HistoricoColetas, MudancasCriterio, CatalogoPage | data, status, texto | Não |
| Ajuda | AjudaPage (manual, estática) | glossário | Não |
| Gráfico (tabela equivalente) | GraficoBase, ParEspera, MapaCalor (manual) | série do gráfico | Não |

Manuais (não usam o comum, a unificar em E4): CartaoDiario (grade), CartaoT9, CartaoE3, CartaoEI, Tendencia, MapaCalor, taticas.tsx:177, operacionais.tsx:452, AjudaPage. Matrizes e séries temporais (MapaCalor, grade pessoa x dia) **ficam fora** de ordenação e de "linhas visíveis" (a ordem é a informação); só ganham o visual.

Dado de pessoa: somente as quatro tabelas de Apontamento acima.

## 3. Proposta única para o componente comum (`TabelaDados`)
Antes: cabeçalho fixo, rolagem, sem ordenar, sem escolha, sem destaque. Depois (ver protótipo, cena 3):

1. **Linhas visíveis** (E1): seletor "Linhas visíveis" com 5, 10 (padrão, como K-651), 25, 50, Todas (n). Mantém o modelo atual de rolagem interna com cabeçalho fixo, sem trocar de página (menos cliques, sem estado de página). Some quando a tabela tem 5 linhas ou menos. Escolha vale só na sessão e por tabela (hipótese: não persistir).
2. **Ordenar** (E2): o título da coluna vira botão. Ciclo: crescente, decrescente, ordem padrão. `aria-sort` no `th`, seta visível (não só cor: forma e sublinhado), Enter/Espaço, foco visível, anúncio em região `aria-live` ("Ordenado por P85, crescente"). Número ordena como número, texto em pt-BR, data cronológica. Empate mantém a ordem original (estável). Linhas "amostra insuficiente" (menos de 20 itens, mostradas como "—") ficam sempre no fim, em qualquer sentido. Botão "Voltar à ordem padrão" no rodapé. Coluna só ordena se declarada (`ordenar`); texto livre e observações não.
3. **Layout** (E3): zebra suave, divisórias horizontais finas, destaque de linha ao passar o mouse, números alinhados à direita com algarismos tabulares e título alinhado igual, primeira coluna fixa (já existe), densidade confortável/compacta (alternância opcional, hipótese), barra dentro da célula só para durações e percentuais **sem pessoa** (valor sempre escrito; barra `aria-hidden`), chips com texto ("Publicado", "Menos de 20 itens") em vez de só cor, estado vazio com orientação ("Amplie o período ou retire um filtro"), rodapé "Mostrando 10 de 24 grupos · ordem padrão", responsivo a 375 px (rolagem lateral com primeira coluna fixa; barra de controles quebra linha).
4. Preserva o que existe: nota de amostra, `TermoDica`, `aria-describedby`, rótulo da região.

Descartadas: (a) paginação clássica com números de página (mais estado e cliques; a rolagem interna já existe); (b) biblioteca de grade externa (peso, regra de tamanho do ADR 0003); (c) filtro por coluna (fora do pedido).

## 4. Pessoa e ordenação (P-114-1, decisão do dono, uma por vez)
**Decisão do dono (P-114-1, 2026-11-26 08:25): 1b, todas as colunas ordenam, inclusive horas, nas 4 tabelas com pessoa** (Apontamento: CartaoDiario, CartoesCapacidade, CartoesQualidade e a tabela por pessoa listada no inventário). O dono está ciente de que isso afrouxa a regra de não ranquear pessoas. As opções A, B e C da versão anterior (E1.1) ficam superadas e saem do protótipo.

Aplicação pelo time, dentro do CLAUDE.md (ranking individual não pode ser a visão principal):
1. Ordem padrão por nome (A a Z) ao abrir a tabela, sempre; a ordem por valor nunca é o estado inicial nem fica guardada entre visitas.
2. Ordenar por horas (ou qualquer coluna de valor) só por clique ou tecla da pessoa, com o ciclo comum (crescente, decrescente, ordem padrão).
3. Sem barra na célula, sem número de posição e sem destaque de primeiro ou último (nem cor, nem selo, nem negrito) nessas tabelas.
4. Aviso discreto enquanto uma coluna de valor está ordenada: "Ordem escolhida por você; ela não mede desempenho." (proposta do time, a confirmar na validação).
5. Sem meta, faixa de bom ou ruim nem comparação entre pessoas; a amostra insuficiente (menos de 20 itens) continua no fim e sem estatística (`CA-8`).
6. No Diário e na grade pessoa x dia: `Dia` ordena cronologicamente; a grade (matriz) segue fora de ordenação (`CA-13`).

## 5. Decisões de menor peso (tomadas pelo time em E1.2) e perguntas abertas
- Linhas visíveis **não** são guardadas entre visitas: toda visita abre com 10 linhas (`CA-3`).
- Densidade compacta **fica para depois** (fora da primeira entrega); o interruptor do protótipo é só ilustração.
- Aberta: o aviso de ordem (item 4 acima) é proposta do time; o dono confirma ou retira na validação.

## 6. Critérios de sucesso (mensuráveis)
- Todas as tabelas longas (mais de 10 linhas) oferecem escolha de linhas e, onde houver coluna declarada ordenável, ordenação.
- Ordenar e voltar ao padrão em até 3 cliques/teclas sobre o mesmo título.
- Toda tabela com pessoa abre em ordem por nome e nenhuma exibe barra, posição ou destaque de primeiro ou último (decisão 1b).

## 7. Critérios de aceite (EARS)
- `CA-1` QUANDO a pessoa escolhe N em "Linhas visíveis" O SISTEMA DEVE mostrar N linhas (ou todas) e rolar as demais por dentro, mantendo o cabeçalho fixo, e atualizar "Mostrando N de T".
- `CA-2` ENQUANTO a tabela tem 5 linhas ou menos O SISTEMA DEVE ocultar o seletor de linhas.
- `CA-3` QUANDO a tabela é exibida pela primeira vez O SISTEMA DEVE mostrar 10 linhas visíveis e a ordem padrão.
- `CA-4` QUANDO a pessoa ativa o título de uma coluna ordenável (clique, Enter ou Espaço) O SISTEMA DEVE ordenar crescente, no segundo acionamento decrescente, no terceiro voltar à ordem padrão.
- `CA-5` ENQUANTO uma coluna está ordenada O SISTEMA DEVE marcar seu `th` com `aria-sort` ascending ou descending e as demais ordenáveis com `none`.
- `CA-6` QUANDO a ordenação muda O SISTEMA DEVE anunciar em região `aria-live` "Ordenado por <coluna>, <crescente|decrescente>" ou "Ordem padrão restaurada", e manter o foco no título acionado.
- `CA-7` QUANDO a coluna é numérica O SISTEMA DEVE ordenar pelo valor numérico, não pelo texto formatado.
- `CA-8` SE uma linha tem amostra insuficiente (menos de 20 itens) ENTÃO O SISTEMA DEVE mantê-la após as demais em qualquer ordenação e sem exibir estatística.
- `CA-9` ONDE a tabela contém coluna `Pessoa` (decisão 1b, P-114-1) O SISTEMA DEVE permitir ordenar por todas as colunas, inclusive horas, e abrir sempre na ordem padrão por nome, sem guardar a ordem escolhida entre visitas.
- `CA-14` ONDE a tabela contém coluna `Pessoa` O SISTEMA DEVE ordenar por coluna de valor somente por acionamento da pessoa (clique, Enter ou Espaço no título), nunca como estado inicial.
- `CA-15` ONDE a tabela contém coluna `Pessoa` O SISTEMA DEVE exibir as linhas sem barra na célula, sem número de posição e sem destaque visual (cor, selo ou negrito) de primeira ou última linha, em qualquer ordenação.
- `CA-16` ENQUANTO uma coluna de valor está ordenada numa tabela com `Pessoa` O SISTEMA DEVE exibir o aviso "Ordem escolhida por você; ela não mede desempenho." (sujeito à confirmação do dono).
- `CA-10` QUANDO não há linhas O SISTEMA DEVE mostrar "Sem dados neste recorte." com orientação de próximo passo.
- `CA-11` QUANDO a largura é 375 px O SISTEMA DEVE manter a tabela legível por rolagem lateral com a primeira coluna fixa e sem rolagem horizontal da página.
- `CA-12` O SISTEMA DEVE manter contraste mínimo 4,5:1 no texto e 3:1 nos controles, foco visível e alvos de pelo menos 24 px; informação de ordem e de situação não depende só de cor.
- `CA-13` ONDE a tabela é matriz ou série temporal (grade pessoa x dia, mapa de calor, séries por mês) O SISTEMA DEVE manter a ordem original e não oferecer ordenação nem escolha de linhas.

## 8. Necessidades de dados
Nenhuma nova no back-end: ordenação e corte são no cliente sobre as linhas já carregadas. O componente precisa de um valor de ordenação por coluna (número, texto ou data), separado do conteúdo exibido (`ReactNode`).

## 9. Microcopy
"Linhas visíveis", "Todas (24)", "Mostrando 10 de 24 grupos · ordem padrão", "Ordenar por <coluna>" (rótulo do botão), "Voltar à ordem padrão", "Sem dados neste recorte. Amplie o período ou retire um filtro.", "Menos de 20 itens".

## 10. Validação
Roteiro para o dono no protótipo: (1) cena 1, mude as linhas e ordene "P85" até voltar ao padrão, também só pelo teclado; (2) cena 2 (tabela com pessoa, decisão 1b): confira que abre por nome, ordene por "Apontado (h)", leia o aviso e volte ao padrão; diga se aceita o aviso; (3) cena 3, compare antes e depois; (4) ligue 375 px (a densidade compacta fica para depois). Retorno do dono: **aguardando o usuário** (nenhuma frase registrada).
