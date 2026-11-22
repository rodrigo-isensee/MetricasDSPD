# K-501 - Chamados sem sistema no S12 (Chamados por sistema)

Propósito: definir como o cartão S12 mostra os chamados sem sistema, contados à parte pelo K-460, para que a soma bata com o total do mês. Público: react-frontend, qa-engineer, tech-lead. Pedido 112, etapas E1.77 e E1.274 (a E1.274 acrescenta tabela alternativa, 375 px, os dois temas e o O17). Estado: especificação do ux-designer; a validação do usuário no protótipo não se aplica (sem tela nova, só uma linha de texto no padrão já validado), mas a escolha entre as alternativas vai ao usuário como R-DECISAO se ele quiser rever.

## Contexto

- O K-460 tira o chamado sem sistema (categoria nula, vazia ou só espaços) das listas `meses[].porSistema` e `reincidencia` e o conta em `meses[].semSistema` (inteiro, opcional) e `semSistemaJanela {chamados, informados, reincidentes}` (opcional). Só contagem, sem proporção. Os campos ficam ausentes quando não há chamado sem sistema. `soma(porSistema) + semSistema = total` do mês; total, base e cobertura não mudam.
- Hoje o front (`web/src/features/complementares/sustentacao.tsx`, `CartaoS12`, linhas 347-429) soma só `porSistema` e não lê os campos novos: a soma das barras fica menor que o total e ninguém vê a diferença.
- Padrão reaproveitado: S8 ("Fora da conta: N incidentes sem resposta no campo." em linha `text-sm`), O25 (`AvisoInfo`, "Fora da conta:") e as partes sem dado do O12/S12 ("sem dado", nunca 0). Regra comum: o que não entra na conta aparece em **texto, com a contagem, fora do gráfico**.
- Não há decisão de regra de negócio nova: "o que conta como sistema" já foi fixado no K-460 (categoria com algum caractere não branco). O rótulo e a posição abaixo são decisão de desenho.

## Alternativas (resumo)

| #   | Alternativa                                                           | Prós                                                                 | Contras                                                                                                                                    |
| --- | --------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| A   | Linha de texto abaixo das barras: "Sem sistema informado: N chamados" | Mesmo padrão do S8/O25; nunca vira "sistema"; não entra em ordenação | Menos visível que uma barra                                                                                                                |
| B   | Barra "Sem sistema" no mesmo gráfico                                  | Soma visual fecha                                                    | Parece um sistema; pode liderar o ranking e puxar a leitura; mistura lacuna de cadastro com dado de sistema; precisa de cor/ordem especial |
| C   | Barra cinza hachurada separada, no fim da lista                       | Visível e distinta                                                   | Componente `Barras` não aceita categoria especial; custo de componente; ainda sugere comparação                                            |

**Escolhida: A**, com a conta fechada em texto. Motivo: reusa o padrão existente sem mudar componente, mantém a lacuna fora de qualquer ordenação por sistema e dá o número exato, sem proporção.

## Telas

### Cartão S12, gráfico "Chamados por sistema"

Hierarquia (de cima para baixo):

```
[Barras horizontais: só sistemas com nome, ordenadas por volume]
Sem sistema informado: 12 chamados. Fora das barras; com eles, os sistemas somam o total do período (148).
[Tabela de reincidência por sistema]
Sem sistema informado na janela de 12 semanas: 5 chamados, 3 com campo informado, 1 reincidente. Fora da tabela.
[Cobertura, nota de exceção de SLA, "Leia" - sem mudança]
```

- Componentes: `Leia`/`AvisoInfo` já existentes (texto `text-sm`, ícone "info" opcional como no `AvisoInfo`); nenhum componente novo; o `Barras` não muda e a série continua só com sistemas nomeados.
- Posição: logo abaixo das barras (a lacuna fica junto do gráfico que ela explica) e logo abaixo da tabela de reincidência (junto da janela dela). Duas linhas separadas, porque a base é diferente (meses do período × janela de 12 semanas).
- Total do período citado (T) = soma de `meses[].total`; só é dito quando a soma de `semSistema` é maior que 0 e há ao menos um sistema nomeado.

**Regra única para mostrar (vale para toda superfície abaixo):** a soma de `meses[].semSistema` do período filtrado (campo ausente conta 0) é maior que 0. Para a linha da janela: `semSistemaJanela.chamados` maior que 0. Campo ausente, campo 0 e soma 0 dão o mesmo resultado: nada aparece e o número 0 nunca é escrito (o contrato aceita `semSistema: 0`, `min(0)`). Seja N essa soma.

### Estados

| Estado                                                                              | Comportamento                                                                                                                                                     |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Carregando / erro / vazio                                                           | Sem mudança (os do `CartaoComplementar`); a linha não aparece.                                                                                                    |
| N = 0 (campo ausente em todos os meses, ou presente e zerado)                       | **Nenhuma linha, nenhuma frase na leitura nem na descrição do gráfico.** Não escrever "0 chamados sem sistema".                                                   |
| N > 0 e há sistema nomeado                                                          | Linha das barras com N, frase na leitura e na descrição do gráfico (textos exatos na Microcopy).                                                                  |
| N > 0 e nenhum sistema nomeado (`porSistema` vazio em todos os meses)               | Ver "Caso sem sistema nomeado" abaixo.                                                                                                                            |
| `semSistemaJanela` ausente ou com `chamados` 0                                      | Nenhuma linha sob a tabela.                                                                                                                                       |
| `semSistemaJanela.chamados` > 0 e `campoDisponivel` verdadeiro                      | Linha completa com chamados, informados e reincidentes (contagens).                                                                                               |
| `semSistemaJanela.chamados` > 0 e `campoDisponivel` falso (reincidência "sem dado") | Só "N chamados"; **não** dizer informados nem reincidentes (viriam como 0 e leriam como zero real). O texto "Isto não significa zero" do cartão continua valendo. |
| Sem permissão                                                                       | Não se aplica.                                                                                                                                                    |

### Caso sem sistema nomeado (N > 0, nenhum sistema com nome)

- Barras: o `Barras` não traz texto de vazio próprio (com `categorias` vazio desenharia um gráfico em branco). O cartão não renderiza o `Barras` nesse caso e mostra no lugar o texto de vazio: "Nenhum sistema com nome no período." (parágrafo `text-sm text-texto-2`, `data-testid` `s12-barras-vazio`).
- Linha sob as barras: só "Sem sistema informado: {N} {chamado/chamados}." (sem a frase do total).
- Leitura do cartão: **não some e não cita líder**. Traz o texto exato "Nenhum chamado do período tem sistema informado. Fora desta lista: {N} {chamado/chamados} sem sistema informado." Não repete a frase de exceção de SLA (sem sistema líder a leitura é só o fato do cadastro; a nota de SLA do cartão continua como hoje).
- Se `porSistema` está vazio e N = 0, vale o vazio do `CartaoComplementar` como hoje (sem leitura).

### Leitura do cartão (`leituraS12`)

O sistema líder continua escolhido só entre os sistemas nomeados; "sem sistema" nunca é "o sistema com mais chamados", mesmo que seja maior. Com N > 0 e sistema nomeado, acrescentar ao fim da leitura a frase exata "Fora desta lista: {N} {chamado/chamados} sem sistema informado." (única, sem proporção). A leitura sem N > 0 fica idêntica à de hoje.

## Necessidades de dados

Ler `meses[].semSistema?` e `semSistemaJanela?` (e `meses[].total` para o fechamento). Nada novo a gravar. Nenhum campo de pessoa; nenhum percentual.

## Microcopy

| Onde                                                                        | Texto                                                                                                                                              |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linha sob as barras (com sistemas)                                          | "Sem sistema informado: {N} {chamado/chamados}. Fora das barras; com eles, os sistemas somam o total do período ({T})."                            |
| Linha sob as barras (sem sistema nomeado)                                   | "Sem sistema informado: {N} {chamado/chamados}."                                                                                                   |
| Linha sob a tabela                                                          | "Sem sistema informado na janela de {J} semanas: {N} {chamado/chamados}, {I} com campo informado, {R} {reincidente/reincidentes}. Fora da tabela." |
| Linha sob a tabela com reincidência sem dado                                | "Sem sistema informado na janela de {J} semanas: {N} {chamado/chamados}. Fora da tabela."                                                          |
| Acréscimo à leitura (com sistema nomeado)                                   | "Fora desta lista: {N} {chamado/chamados} sem sistema informado."                                                                                  |
| Leitura sem sistema nomeado (substitui a leitura inteira)                   | "Nenhum chamado do período tem sistema informado. Fora desta lista: {N} {chamado/chamados} sem sistema informado."                                 |
| Descrição do gráfico (leitor de tela; só quando N > 0 e há sistema nomeado) | "Chamados por sistema no período (soma dos meses). Fora do gráfico: {N} {chamado/chamados} sem sistema informado."                                 |
| Vazio das barras (só sem sistema nomeado)                                   | "Nenhum sistema com nome no período."                                                                                                              |

As frases usam a ordem "Fora de...: N chamados" para não depender de concordância do verbo com 1 ou N. Plural: 1 chamado / reincidente; demais, plural. Números com `fmtInteiro`. O termo é "sem sistema informado" (descreve o cadastro, não julga ninguém); nunca "outros", "desconhecido" ou "não classificado" (soam como um sistema).

## Acessibilidade (lido, não medido; o QA mede com axe)

- A informação é dita por palavra, não por cor, forma ou posição; a linha é parágrafo comum (leitor de tela lê na ordem: gráfico, linha, tabela, linha).
- Cor do texto `text-texto-2` já usada nas notas do painel, contraste 4.5:1 como as demais (`lido`).
- Sem animação, sem foco novo (texto não interativo); `prefers-reduced-motion` sem efeito.
- Cada linha tem `data-testid` próprio: `s12-sem-sistema` e `s12-sem-sistema-janela`.

## Regras de produto respeitadas

- Só contagem, sem proporção (nem "x% sem sistema"), como S5, S6, O14 e S8.
- Nada por pessoa; o texto não aponta equipe nem atendente.
- BusinessMap e Acelerato não se misturam (só dado do Acelerato).
- Sem proporção, o piso de 20 itens não se aplica a esta contagem.

## Critérios de aceite

- `CA-0` QUANDO a soma de `meses[].semSistema` do período filtrado é maior que 0 O SISTEMA DEVE aplicar os CA-1 a CA-4, CA-8 e CA-9; SE a soma é 0 (campo ausente ou zerado) ENTÃO O SISTEMA NÃO DEVE mostrar linha, frase na leitura, frase na descrição do gráfico nem o número 0 para sem sistema. A linha da janela segue a mesma regra com `semSistemaJanela.chamados`.
- `CA-1` QUANDO a soma de `semSistema` dos meses do período é maior que 0 O SISTEMA DEVE mostrar abaixo das barras uma linha que **começa** com o texto exato "Sem sistema informado: {N} {chamado/chamados}." (ponto final incluído; N = soma dos meses visíveis), em texto fora do gráfico. O CA-1 fixa só esse início; o restante da linha é do CA-2 (A1).
- `CA-2` QUANDO a linha mostra `semSistema` e há ao menos um sistema nomeado O SISTEMA DEVE completar a linha, logo após o início do CA-1, com " Fora das barras; com eles, os sistemas somam o total do período ({T}).", e a soma das barras mais N DEVE ser igual a T quando o dado é coerente (A3). O texto da linha inteira é testado no CA-2, não no CA-1.
- `CA-3` SE nenhum mês traz `semSistema`, ou todos o trazem 0 ENTÃO O SISTEMA NÃO DEVE mostrar linha de sem sistema nem o número 0 para ele.
- `CA-4` O SISTEMA NÃO DEVE desenhar barra, linha de tabela nem posição de ranking para "sem sistema", e DEVE escolher o sistema líder da leitura só entre os sistemas nomeados.
- `CA-5` QUANDO `semSistemaJanela.chamados` é maior que 0 e `campoDisponivel` é verdadeiro O SISTEMA DEVE mostrar abaixo da tabela de reincidência "Sem sistema informado na janela de {J} semanas: {N} chamados, {I} com campo informado, {R} reincidentes. Fora da tabela."
- `CA-6` QUANDO `semSistemaJanela.chamados` é maior que 0 e `campoDisponivel` é falso O SISTEMA DEVE mostrar só a contagem de chamados da janela, sem informados nem reincidentes.
- `CA-7` O SISTEMA NÃO DEVE exibir percentual nem proporção para chamados sem sistema em nenhum ponto do cartão.
- `CA-8a` QUANDO N é maior que 0 e há sistema nomeado O SISTEMA DEVE terminar a descrição acessível do gráfico com o texto exato "Fora do gráfico: {N} {chamado/chamados} sem sistema informado." (após "Chamados por sistema no período (soma dos meses). ").
- `CA-8b` QUANDO N é maior que 0 e há sistema nomeado O SISTEMA DEVE terminar a leitura do cartão com o texto exato "Fora desta lista: {N} {chamado/chamados} sem sistema informado."
- `CA-8c` SE N é 0 ENTÃO a descrição do gráfico e a leitura DEVEM ficar idênticas às de hoje.
- `CA-9a` QUANDO N é maior que 0 e nenhum sistema tem nome O SISTEMA DEVE mostrar no lugar das barras o texto exato "Nenhum sistema com nome no período." e a linha "Sem sistema informado: {N} {chamado/chamados}." sem a frase do total.
- `CA-9b` QUANDO N é maior que 0 e nenhum sistema tem nome O SISTEMA DEVE mostrar a leitura exata "Nenhum chamado do período tem sistema informado. Fora desta lista: {N} {chamado/chamados} sem sistema informado.", sem citar sistema líder, sem "undefined" e sem a frase de exceção de SLA.

Rastreabilidade: o qa-engineer converte cada `CA-n` em teste (nome ou comentário com o `CA-n`). O snapshot `docs/contratos/snapshots/resultados/S12.json` desta base é só o JSON Schema e não traz os campos novos: os testes de unidade usam fixtures próprias. O **mock do e2e precisa de uma variante com `meses[].semSistema` e `semSistemaJanela`** (campos trazidos pelo K-460), mais uma variante só com chamados sem sistema (`porSistema` vazio) e a variante atual sem os campos.

## Tabela alternativa, leitor de tela, 375 px e temas (E1.274)

O `Barras` já gera a tabela equivalente do gráfico (legenda = `descricao`, `Barras.tsx:171`); não muda. Por isso a frase "Fora do gráfico: ..." na `descricao` (CA-8a) chega à tabela alternativa e ao leitor de tela, e a tabela continua só com sistemas nomeados (sem linha "Sem sistema informado").

- `CA-10` QUANDO N é maior que 0 e há sistema nomeado O SISTEMA DEVE exibir a frase "Fora do gráfico: {N} {chamado/chamados} sem sistema informado." na legenda (caption) da tabela alternativa do gráfico, e a tabela DEVE listar só sistemas nomeados.
- `CA-11` QUANDO N é maior que 0 O SISTEMA DEVE manter as linhas `s12-sem-sistema` e `s12-sem-sistema-janela` como parágrafos de texto comuns (não `aria-hidden`, sem `role="alert"`), lidos na ordem gráfico, linha, tabela, linha.
- `CA-12` ENQUANTO a largura da janela é 375 px O SISTEMA DEVE quebrar as linhas de sem sistema em várias linhas de texto, de modo que `scrollWidth <= clientWidth` valha para o documento e para cada linha `s12-sem-sistema` e `s12-sem-sistema-janela`, sem `overflow: hidden`, `text-overflow`, `line-clamp` nem truncamento nessas linhas, com as barras e a tabela como hoje (A7). Verificável só no E2E (o jsdom não mede layout).
- `CA-13` ENQUANTO o tema é claro ou escuro O SISTEMA DEVE desenhar as linhas de sem sistema com o token `text-texto-2`, sem cor literal, e a informação DEVE ser legível sem depender de cor (só palavra e número). Contraste: `lido`; o QA mede com axe nos dois temas.

## O17 tem o mesmo problema? Sim, e o conserto é maior

- Evidência (`lido`): `packages/metricas/src/acelerato/o17.ts:27-52`. O `porSistema` filtra `semSistemaAC` (K-460/K-513), mas `base` usa `defeitos.length`, que inclui os sem sistema, e `porCausa` também os conta. Logo a soma das barras "Por sistema" fica menor que a base ("N incidentes encerrados") e que a soma da causa raiz.
- Diferença para o S12: o contrato do O17 (`schemas.ts:1164-1176`) **não tem campo de marcador** (o comentário diz "não há campo à parte"). O S12 só precisa de front; o O17 precisa antes de um campo novo no contrato e no cálculo (`semSistema` inteiro opcional, mesma regra: ausente ou 0 = nada na tela). Isso é back-end e contrato, fora desta especificação.
- Desenho proposto para quando o campo existir (mesmo desenho do S12, alternativa A): sob as barras "Por sistema", linha "Sem sistema informado: {N} {incidente/incidentes}. Fora das barras; com eles, os sistemas somam os incidentes encerrados ({T})." e, na descrição do gráfico, "Fora do gráfico: {N} {incidente/incidentes} sem sistema informado." Caso sem sistema nomeado: "Nenhum sistema com nome no período." e a linha só com N. A unidade é incidente, nunca chamado. Os critérios CA-0 a CA-13 valem com "incidente" no lugar de "chamado" e `base.n` no lugar de T.
- Enquanto o campo não existir, o cartão do O17 não pode afirmar que as barras fecham com o total; nenhuma frase nova de fechamento entra sem o dado.

## Decisões das ambiguidades do QA (K-562, A1 a A7)

Todas são decisão de interface ou de fronteira de teste; nenhuma é regra de negócio nova. Fonte: `docs/qa/112-k501-sem-sistema.md`.

| #   | Decisão                                                                                                                                                                                                                                                                                                                                              | Motivo                                                                                                                                                                                          |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | O CA-1 exige só o início exato "Sem sistema informado: {N} {chamado/chamados}." (com ponto); a linha inteira com a frase do total é testada no CA-2. CA-1 e CA-2 reescritos. O CA-1 antigo fixava "chamados" no plural; agora segue singular/plural.                                                                                                 | Dois critérios não podem exigir o texto exato da mesma linha: o teste do CA-1 quebraria quando o CA-2 acrescenta a frase.                                                                       |
| A2  | `{J}` vem de `parametros.janelaSemanas` do resultado do S12 (contrato `schemas.ts`, já lido pela legenda "Reincidência por sistema nas últimas {n} semanas" em `sustentacao.tsx`). Não é constante 12 no front.                                                                                                                                      | Uma única fonte para legenda da tabela e linha de sem sistema; se a janela mudar, as duas mudam juntas. O teste usa fixture com `janelaSemanas` diferente de 12 para provar a leitura do campo. |
| A3  | A tela não recalcula nem valida a conta: mostra N (soma de `semSistema`) e T (soma de `meses[].total`) como vêm. O invariante `soma(porSistema) + semSistema = total` é garantia do K-460 e já tem teste no back-end (`s12-sem-sistema.test.ts`, `server/tests/metricas.test.ts`). O teste de tela usa fixture coerente.                             | Uma segunda conta no front divergiria do cálculo oficial (regra: nenhuma métrica com cálculo próprio) e criaria mensagem de erro sem ação possível para quem lê.                                |
| A4  | Valor inválido de `semSistema` (negativo, não inteiro, nulo) é rejeitado pelo contrato (inteiro, `min(0)`); a tela não trata. Resposta que não passa no contrato cai no estado de erro do `CartaoComplementar`, como qualquer resposta inválida.                                                                                                     | A fronteira de validação é o contrato; tratar na tela duplicaria a regra. Fora desta entrega, sem teste de tela para valor inválido.                                                            |
| A5  | "Há sistema nomeado" = existe ao menos uma entrada em `meses[].porSistema` do período filtrado (lista não vazia em algum mês). "Sem sistema nomeado" = `porSistema` vazio em todos os meses visíveis, o caso literal. Entrada com contagem 0 não é filtrada pela tela (desenha como hoje) e não ocorre pelo K-460, que só lista sistema com chamado. | Mantém o `Barras` sem regra nova e o teste com um único caso de vazio.                                                                                                                          |
| A6  | Os testes e critérios do O17 ficam fora desta entrega. A seção do O17 é proposta de desenho e só vira obrigação quando a demanda do contrato existir e o dono responder a pergunta (opções 1 a 3 abaixo). Os CA-0 a CA-13 valem para o O17 apenas depois disso.                                                                                      | O campo `semSistema` não existe no contrato do O17; critério sem dado não é testável.                                                                                                           |
| A7  | Texto cortado = `scrollWidth <= clientWidth` do documento e de cada linha de sem sistema, sem `overflow: hidden`, `text-overflow`, `line-clamp` ou truncamento nelas. CA-12 reescrito.                                                                                                                                                               | Critério mensurável e independente de captura de tela.                                                                                                                                          |

Marcas de corte do pedido 112 (decisões 9A e 15a do dono): o S12 é contagem e série, não é uma das métricas de versão de critério (E1, T11, tendência do fluxo, Apontamento). Quando o período filtrado cruza a data de corte, o cartão herda a marca "dados desde ..." do mecanismo comum do painel; este cartão não define texto nem data de marca própria. As linhas de sem sistema somam só os meses exibidos, então seguem o mesmo período das barras.

## Fora do escopo e perguntas

- Nenhuma pergunta de regra de negócio sobre o S12: a definição de "sem sistema" é a do K-460.
- Pergunta ao dono (R-DECISAO), O17: abrir demanda para o contrato e o cálculo do O17 ganharem `semSistema` e a tela o mesmo desenho? Opções: (1) sim, mesmo desenho do S12 (recomendado: mesma lacuna, mesmo padrão, custo pequeno); (2) não, aceitar que as barras do O17 não fechem com a base; (3) só uma nota fixa sem contagem (não recomendado: sem número o leitor não fecha a conta).
- Hipótese (não validada com o usuário): o texto "Sem sistema informado" é entendido pelo time de sustentação sem explicação; confirmar na homologação.
