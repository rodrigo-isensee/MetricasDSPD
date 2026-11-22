# K-568: textos do "Como ler" para "fora do recorte"

Complemento da decisão 6a do dono: o card movido para um quadro fora da lista não vira excluído; ganha a marca "fora do recorte", sai das métricas e volta se o quadro entrar na lista. Desenho: `docs/architecture/112-k530-seguimentos.md`, seção 3.3. Só texto; nenhum campo novo no contrato da API.

## 1. Texto padrão (entra no `comoLer`)

Parágrafo único, em linguagem de quem lê o painel, sem termo técnico (sem "staging", "versão", "dim_card"):

> Cards fora do recorte não entram nesta conta. São os cards que foram movidos, no BusinessMap, para um quadro que o painel não acompanha. Eles não foram apagados nem cancelados: ficam de fora enquanto estiverem lá e voltam à conta, com o histórico, se o quadro passar a ser acompanhado ou se o card voltar para um quadro acompanhado.

Regras de uso:

- Entra como **segunda frase-bloco do `comoLer`**, depois do texto atual, separada por um espaço (o `comoLer` é string; sem HTML).
- Sugestão ao `react-frontend`: uma constante única `TEXTO_FORA_DO_RECORTE` exportada de um módulo compartilhado dos painéis (por exemplo, ao lado de `NotaMetodologica`) e concatenada em cada `comoLer`, para que o texto não divirja entre cartões. Se o `TextoNota` ganhar depois um campo próprio, a constante migra sem mudar a redação.
- Não cita pessoas, times nem quadros pelo nome (regra inviolável do projeto: nada que sirva para avaliar alguém).

## 2. Variante curta (cartões em que o `comoLer` já está no limite de tamanho)

> Cards movidos para um quadro que o painel não acompanha ficam fora desta conta (fora do recorte) e voltam se o quadro for acompanhado.

Use só se o `react-frontend` avaliar que o texto padrão deixa o cartão longo demais no celular; não troque por conta própria cartão a cartão sem registrar.

## 3. Variante para cartões que falam de descartados

Para cartões cujo texto atual já menciona itens descartados (conferir no código de cada `notas.ts`), acrescentar ao texto padrão:

> Não confunda com descartado: o descartado foi cancelado e conta como tal; o fora do recorte simplesmente não é contado.

Premissa a confirmar pelo `react-frontend` e pelo arquiteto: o desenho (seção 3.1) afirma que o card excluído conta como descartado (`descartado.ts:11`) e o fora do recorte não. Se algum cartão tratar descartado de outro modo, não aplicar a variante nele.

## 4. Em quais cartões entra

Regra do arquiteto: os cartões cuja população vem de `dim_card` pelo `CORTE_CARDS`, isto é, todos os do BusinessMap no fluxo. Mapeamento pelos `notas.ts` lidos nesta worktree:

| Arquivo (`web/src/features/...`)           | Cartões que recebem o texto                                                                                                               |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `operacional/notas.ts`                     | O1, O2, BLOQUEADOS, O3, O4, O7, O9, O10, O12, O15, O18                                                                                    |
| `tatico/notas.ts`                          | T1, T2, T3, T4, T5, T7, T9                                                                                                                |
| `estrategico/notas.ts`                     | E1, E2, E3                                                                                                                                |
| `complementares/notas.ts` (só os de fluxo) | O5, O6, O8, O11, O13, O14, O16, O17, O19, O20, O21, O22, O24, O25, O26, O27, T6, T8, T10, T11, T12, T13, T14, T15, E4, E5, E6, E7, E8, E9 |
| `espera-invisivel/notas.ts`                | FL1, FL2, FL3 (a constante `BASE` é compartilhada com `SUST`: ao acrescentar o texto, não pode atingir `SUST`)                            |

### Não recebem

- `sustentacao/notas.ts` (S1 a S6 e demais) e, em `complementares/notas.ts`, S8, S9, S10, S11 e S12: são do Acelerato; a marca não existe lá.
- `espera-invisivel` aba `SUST`: Acelerato.
- `percepcao/notas.ts` (PV1) e `exportar/notas.ts`: fora da lista do desenho; o arquiteto não os incluiu. Se PV1 ou a exportação lerem cards do BusinessMap pelo `CORTE_CARDS`, é pergunta ao arquiteto, não decisão aqui.
- Apontamento: depende da pergunta P-K568-2 ao dono (se o worklog de card fora do recorte também sai). Sem resposta, **não escrever texto**. Se a resposta for a (recomendada), usar o texto padrão trocando "nesta conta" por "nesta conta, inclusive as horas apontadas nesses cards".

### Verificações que o `react-frontend` faz antes de editar

1. Conferir, por cartão da tabela, se a população realmente vem de card do BusinessMap (a tabela vem do prefixo O/T/E e da regra do arquiteto, não da leitura de cada consulta). Cartão que não ler cards fica de fora e sai da tabela por registro.
2. Depois da divisão (ADR 0034), conferir os mesmos arquivos no repositório do front.
3. Texto estático: nenhuma versão de critério (T2.6) e nenhuma marca "dados desde" nova; as decisões 9A e 15a não se aplicam a este texto.

## 5. Critérios de aceite (EARS)

- `CA-1` QUANDO a pessoa abre a nota "Como ler" de qualquer cartão da tabela da seção 4 O SISTEMA DEVE exibir, depois do texto atual, o parágrafo "Cards fora do recorte não entram nesta conta..." da seção 1.
- `CA-2` QUANDO a pessoa abre a nota "Como ler" de um cartão da sustentação (S1 a S12) ou da aba SUST da Espera invisível O SISTEMA NÃO DEVE exibir o texto de "fora do recorte".
- `CA-3` O SISTEMA DEVE manter o texto de "fora do recorte" idêntico em todos os cartões que usam o texto padrão (uma única constante).
- `CA-4` ONDE o cartão menciona descartados no texto atual O SISTEMA DEVE acrescentar a frase "Não confunda com descartado..." da seção 3.

## 6. Perguntas abertas

- Nenhuma ao dono por este texto. Dependências já registradas no desenho: P-K568-1 (quadro retirado da lista) e P-K568-2 (Apontamento). Se P-K568-1 for a (recomendada), o texto padrão já cobre o caso ("quadro que o painel não acompanha").
- Hipótese não validada: a lista de cartões da seção 4 segue a regra do arquiteto e o prefixo dos IDs; a leitura de cada consulta é do `react-frontend`/arquiteto.
