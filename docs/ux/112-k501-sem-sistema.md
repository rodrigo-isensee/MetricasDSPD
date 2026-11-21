# K-501 - Chamados sem sistema no S12 (Chamados por sistema)

Propósito: definir como o cartão S12 mostra os chamados sem sistema, contados à parte pelo K-460, para que a soma bata com o total do mês. Público: react-frontend, qa-engineer, tech-lead. Pedido 112, etapa E1.77. Estado: especificação do ux-designer; a validação do usuário no protótipo não se aplica (sem tela nova, só uma linha de texto no padrão já validado), mas a escolha entre as alternativas vai ao usuário como R-DECISAO se ele quiser rever.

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
- `CA-1` QUANDO a soma de `semSistema` dos meses do período é maior que 0 O SISTEMA DEVE mostrar abaixo das barras "Sem sistema informado: {soma} chamados." com a soma dos meses visíveis, em texto fora do gráfico.
- `CA-2` QUANDO a linha mostra `semSistema` e há ao menos um sistema nomeado O SISTEMA DEVE acrescentar "Fora das barras; com eles, os sistemas somam o total do período ({T})", e a soma das barras mais a contagem DEVE ser igual a T.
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

## Fora do escopo e perguntas

- Nenhuma pergunta de regra de negócio: a definição de "sem sistema" é a do K-460.
- Fora do escopo: o O17 (porSistema de incidentes) tem a mesma lacuna, mas o K-460 não o trata; se o usuário quiser o mesmo desenho lá, vira demanda própria.
- Hipótese (não validada com o usuário): o texto "Sem sistema informado" é entendido pelo time de sustentação sem explicação; confirmar na homologação.
