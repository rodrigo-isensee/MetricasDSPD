# Parecer de UX: K-605 L1 (O9 e O10), etapa E18.42

Autor: ux-designer. Revisado: branch feature/113-graficos-o9, head 7df9bc0a (worktree front-113-l1). Contra: `docs/ux/113-revisao-graficos.md` (A1, critérios 1 a 12) e as decisões do dono do pedido 113 (gráfico de linhas mensal do O9 fora; O10 só com a visão do time).
Método: **lido** (código de `CartaoO9.tsx`, `CartaoO10.tsx`, `Barras.tsx`). Nada foi executado nem medido; contraste, leitor de tela e alvo de toque ficam para o QA com `@axe` (`medido`). O comportamento do eixo do histograma foi lido no código e o descrito pelo brief; não vi a tela renderizada.

## Veredito

O9: **aprovado com 2 ajustes** (um médio, um baixo). O10: **aprovado com 1 ajuste alto** (rótulos do eixo do histograma) e 2 de polimento. Nada crítico. Nenhuma métrica individual, nenhum cálculo alterado, BusinessMap e Acelerato não se misturam (os cartões só leem O9/O10 do fluxo).

## O9

Confere com a especificação (A1), lido:

- Frase de cima à frente, no padrão pedido ("Em X, o pedido leva N dias úteis do pedido à entrega (tempo típico); ...; Ou seja, K dos N dias passam antes do trabalho"). Bate com o selo.
- Selo "Antes de o trabalho começar: N dias úteis (tempo típico)": confere.
- Barras em 3 grupos (Do pedido, Do compromisso, Do início do trabalho), duas barras sólidas (cor 1 e 2, sem listra), unidade "dias úteis": confere. As cores são por índice e não as da régua (limite do componente): **fica** para este lote. Risco conhecido: a cor 2 é também a de "problema" nos gráficos de estado (B4); o L5 resolve, aqui as barras têm legenda com nome, então não depende só de cor.
- Tabela dos três relógios com Cliente/Equipe/Ciclo entre parênteses (decisão 14a): confere.
- Histograma único com seletor, padrão "do início do trabalho", dentro de "Ver detalhes" recolhido, com frase de "cada 100" e título do relógio: confere. O seletor tem rótulo visível ("Ver o histograma de:"), é operável por teclado (select nativo) (`lido`).
- Tabela mensal substitui a linha por mês: ver abaixo.

### O que fica

- Tudo o acima. O gráfico de linhas mensal **não volta** (decisão do dono). A tabela mensal fica como única forma de ver a evolução.

### Achados

**O9-1 (médio, lido). Texto "de 20 itens mínimos" na frase de fallback** (`CartaoO9.tsx:41`: "relógios indisponíveis, N de 20 itens mínimos"). Contradiz a decisão 11a (estatística a partir de 1 item, com selo de amostra pequena) e o critério 10 (nenhum texto "mínimo de 20 itens"). O mesmo cartão ainda esconde percentis e histogramas com `status === 'insuficiente'`. Correção: não mexer na regra aqui (é do lote da K-592); trocar o texto quando a K-592 chegar para o selo "Amostra pequena: N itens. Use com cuidado." e registrar este ponto no cartão da K-592 para não ficar esquecido. Se a K-592 não estiver no mesmo release, o texto atual é aceitável como transitório, e quem aceita é o dono.

**O9-2 (baixo, lido). Tabela mensal sem marca do mês em andamento nem de amostra pequena.** Sem o gráfico, é a única visão mensal; o critério 9 pede o mês aberto marcado "em todos os gráficos", e a tabela não traz isso (nenhum `emAndamento` no cartão). O leitor pode comparar o mês corrente, ainda incompleto, com os fechados e achar que o tempo caiu. Correção: acrescentar "(em andamento)" ao rótulo do mês aberto, como já faz `Barras`. Só se o contrato já trouxer o indicador; senão, vira necessidade de dados para o back.

**O9-3 (baixo, lido). Tabela mensal com 7 colunas** (Mês mais seis cabeçalhos longos "Do início do trabalho, Prazo seguro (P85)"). Em celular larga demais. Aceito por estar em "Ver como tabela"; se o QA medir rolagem horizontal que esconda o mês, fixar a primeira coluna. Sem mudança agora.

Perda aceita, sem reabrir: sem a linha, a pergunta "as três esperas estão se aproximando mês a mês?" só se responde lendo números. A decisão é do dono; se ele sentir falta, a volta é a linha única do P85 (3 linhas), nunca as 6 originais.

## O10

Confere com a decisão do dono (só visão do time), lido:

- Frase: "N itens estão parados há mais de 180 dias." Número grande igual à frase (`o10-time-180`): bate.
- Selo "N itens não iniciados em <data>", histograma único "Tudo o que está registrado", evolução com seletor por tipo, marca de mudança de critério (T2.6) mantida.
- Sem a visão do cliente, **sai a comparação** que o documento 113 mantinha como pergunta do cartão ("manter os dois histogramas"). Não volta, por decisão do dono. Como consequência, o cartão agora responde só uma pergunta, o que melhora o critério 1.

### Achados

**O10-1 (alto, lido). Rótulos 91-180 e 181-365 do eixo do histograma somem pelo componente comum.** `Barras.tsx:608` usa `interval: 'preserveStartEnd'` com `minTickGap: 8` no eixo vertical; com 150 px e poucas colunas estreitas, os rótulos do meio caem. No O10 a mensagem do cartão é justamente a de "mais de 180 dias": sem esses dois rótulos, o leitor não vê quais colunas são as que o número grande conta, e a barra mais alta pode parecer problema ou normal sem base. Veredito: **os dois rótulos precisam ficar no O10**. Não aceito "fica sem" nem como transitório, porque tira o sentido do histograma deste cartão. O lote do componente comum corrige com uma destas formas, nesta ordem de preferência: (a) `interval: 0` com o rótulo de faixa em duas linhas ou girado quando houver menos de 10 faixas (já existe `eixoCurto` com `interval: 0`, `height: 44`); (b) faixa de rótulo curto ("91-180") e dica com o nome completo. Enquanto o lote não chega, a correção mínima é uma **frase de apoio no próprio O10**: "As colunas de 181 dias em diante são as que entram na contagem acima." e a tabela do histograma disponível. Prazo: antes do release que contém o L1; se o componente comum for depois, a frase fica como contorno.

**O10-2 (médio, lido). Legendas das linhas fora da régua.** `CartaoO10.tsx:78-79` ainda usa "Mediana (P50)" e "P85". O documento 113 (B2, O10) pede "Tempo típico (P50)" e "Prazo seguro (P85)" (condicionado à decisão 26, que ainda não tem resposta registrada). Cai no L8 (família do tempo); aceito aqui. Dependente de 26.

**O10-3 (baixo, lido). Duas palavras para a mesma coisa.** Frase: "parados há mais de 180 dias"; selo: "não iniciados em <data>". Leigo pode achar que são conjuntos diferentes. Correção: "parados (ainda não iniciados)" na frase, ou um só termo nos dois.

**O10-4 (baixo, lido). O título do histograma ("Tudo o que está registrado") não é pergunta e não diz a unidade.** Critério 1. Proposta: "Há quanto tempo os itens esperam para começar?" com eixo já em "dias corridos". Sem urgência.

**O10-5 (condicionado, lido).** Se o histograma tem amostra insuficiente, a evolução some (`AmostraInsuficiente`), mesma observação do O9-1: depende da K-592.

## O que fica e o que volta (resumo)

| Item                                                                                 | Fica                                      | Volta                                                        |
| ------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------ |
| O9 frase, selo, 3 grupos de barras, tabela de relógios, histograma único com seletor | sim                                       |                                                              |
| O9 gráfico de linhas mensal                                                          | fora (decisão do dono)                    | não volta                                                    |
| O9 tabela mensal                                                                     | sim, com marca de mês em andamento (O9-2) | marca do mês aberto                                          |
| O9 cores por índice (não da régua)                                                   | sim, até o L5/L8                          |                                                              |
| O10 só visão do time                                                                 | sim (decisão do dono)                     | cliente não volta                                            |
| O10 rótulos 91-180 e 181-365 no eixo                                                 | **não pode ficar sem**                    | voltam, pelo componente comum ou pela frase de apoio (O10-1) |
| O10 legendas "Mediana (P50)"/"P85"                                                   | sim, até a decisão 26 e o L8              |                                                              |

## Acessibilidade (WCAG 2.2 AA), tudo `lido`

- Seletor e detalhes são nativos (`select`, `details`), com rótulo visível e `alvo`: sem achado. QA mede alvo ≥ 24 px, foco visível e contraste das duas cores das barras.
- Informação não depende só de cor: nome na legenda e nas tabelas. O QA confirma.
- Nenhuma animação nova no código lido; `prefers-reduced-motion` herdado do componente.

## Não revisei

Tela renderizada, responsivo, esqueleto de carga, textos de "Como ler" (`LeiaJunto`), exportação, contraste medido.
