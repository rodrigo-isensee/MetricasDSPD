---
contrato: 0
---
# 098 A3: texto do recorte da Sustentação (E1.28)

Autor: `ux-designer`, 2026-11-19. Sem protótipo (o plano 098 diz que só o texto muda). Base: `docs/architecture/features/098-plano.md` §2.3 e linha A3; `docs/architecture/098-d3-vocabulario.md` §1 (efeito de cada contagem); decisão 6 do dono (todos os times das organizações 3 e 13). Nada foi executado; só o texto e os critérios.

## 1. O problema do texto atual
`VisaoSustentacao.tsx:64-67` diz "organização DSPD Sustentação, tipo DSPD - SSSC, equipes SSSC TOTVS, SENIOR e FLUIG". Deixou de ser verdade: o recorte tem duas organizações e todos os times. Além disso, "tipo DSPD - SSSC" e "equipes SSSC" são jargão do cadastro, e o dono pediu sistema autoexplicativo. O texto também não diz o que acontece com chamado cujo cadastro ainda está incompleto.

## 2. Texto novo (substitui o parágrafo inteiro, `data-testid="recorte-sustentacao"` mantido)

Parágrafo 1, o recorte (substitui a primeira frase; as três frases seguintes do texto atual ficam como estão):

> Chamados de todos os times de sustentação do DSPD no Acelerato, excluídos os removidos. Tempos e aderência usam somente chamados fechados. Chamados abertos no sistema depois do atendimento ficam de fora do cálculo. Hoje essa marca não vem do Acelerato, então nenhum chamado sai do cálculo por esse motivo.

Parágrafo 2, nota dos não cadastrados (novo, em `<p>` próprio logo abaixo, mesmo estilo, `data-testid="recorte-sustentacao-nao-cadastrados"`):

> Quando um chamado traz uma prioridade, categoria ou etapa que ainda não foi cadastrada aqui, ele não some da lista: aparece sem prazo (prioridade) ou sem tipo (categoria) e entra na contagem de "sem prazo" ou "sem tipo" do painel. Ele só fica de fora do cálculo que depende dessa informação. Quando o cadastro é completado, os números são atualizados.

Decisões de redação:
- "todos os times de sustentação do DSPD", sem listar equipes (a lista vem do filtro de equipe, 097 L7) e sem nome de pessoa.
- Sem "SSSC", "tipo", "organização 3 e 13", "etapa de fluxo": o gestor não usa esses termos. Organização aparece só se o dono quiser nomear a 13 (o rótulo exato vem do dado; não foi escrito à mão aqui).
- "sem prazo" e "sem tipo" são os termos que o gestor já vê (`CartaoS1.tsx:143` usa "sem prazo"). "Sem tipo" vira o termo da categoria sem natureza (incidente ou requisição); ver ponto aberto P-1.
- Etapa não cadastrada: a nota a cobre na frase "Ele só fica de fora do cálculo que depende dessa informação"; não prometemos efeito por etapa, porque o efeito varia por métrica (`098-d3-vocabulario.md` §1).
- A frase "Quando o cadastro é completado, os números são atualizados" depende da releitura da A4; só vale enquanto o vocabulário for completado pelo fluxo do A1. Se o dono preferir não prometer, tirar a última frase; os critérios abaixo não dependem dela.

## 3. Pontos abertos (para o Jarvis, ao `react-frontend` e ao dono)
- P-1 (verificar antes de codar): confirmar no código onde cada contagem aparece hoje. "Sem prazo" já existe no S1 (`CartaoS1.tsx:143`). Para "sem tipo" não vi contagem no front; se não houver, o `react-frontend` troca a frase para "aparece sem tipo e fora dos cartões que separam incidente de requisição" sem prometer contagem, ou pede a contagem como necessidade de dados (decisão do dono, `R-DECISAO`). Recomendação: tirar a promessa de contagem para "sem tipo" no A3 e abrir cartão para a contagem se o dono quiser.
- P-2: o nome da organização 13 não consta nos documentos lidos; por isso o texto não nomeia organização.

## 4. Critérios de aceite (EARS)
- CA-1 QUANDO a pessoa abre a visão Sustentação O SISTEMA DEVE exibir, em `data-testid="recorte-sustentacao"`, o texto "Chamados de todos os times de sustentação do DSPD no Acelerato, excluídos os removidos."
- CA-2 O texto de `recorte-sustentacao` e o de `recorte-sustentacao-nao-cadastrados` NÃO DEVEM conter "SSSC", "TOTVS", "SENIOR", "FLUIG" nem o nome de qualquer equipe ou pessoa.
- CA-3 QUANDO a pessoa abre a visão Sustentação O SISTEMA DEVE exibir, em `data-testid="recorte-sustentacao-nao-cadastrados"`, a nota que cita "sem prazo" e "sem tipo" e começa por "Quando um chamado traz uma prioridade, categoria ou etapa que ainda não foi cadastrada".
- CA-4 O SISTEMA DEVE manter no recorte as três frases sobre chamados fechados, abertos depois do atendimento e a marca que o Acelerato não envia, com o mesmo texto de hoje.
- CA-5 QUANDO a pessoa filtra por uma equipe O SISTEMA DEVE manter o mesmo texto do recorte (o texto descreve a visão, não o filtro).
- CA-6 O texto NÃO DEVE usar os termos "tipo DSPD", "organização 3", "organização 13" nem "allow-list".
- CA-7 Os dois parágrafos DEVEM usar o mesmo estilo (`rounded-md border border-borda bg-superficie p-3 text-sm`), com contraste de texto de 4.5:1 ou mais (já garantido pelo token; `lido`, não medido).

## 5. Testes que mudam
| Arquivo | Linha | Hoje | Passa a |
|---|---|---|---|
| `web/src/features/operacional/visoes.test.tsx` | 36-38 e 190 | só espera `recorte-sustentacao` presente | mantém; acrescentar no teste da linha 29 (ou novo `it`, CA-1 a CA-3, CA-6): `expect(recorte).toHaveTextContent('todos os times de sustentação do DSPD')`, `expect(recorte).not.toHaveTextContent(/SSSC|TOTVS|SENIOR|FLUIG/)`, nota presente com "sem prazo" e "sem tipo". Teste do CA-5: filtro `equipe=fluig` (já usado na linha 30) mantém o texto. |
| `e2e/tests/b3-sust-ei-vg.spec.ts` | 13 | `toContainText('SSSC')` (quebra com o texto novo) | `toContainText('todos os times de sustentação do DSPD')`, mais `not.toContainText(/SSSC/)` e `getByTestId('recorte-sustentacao-nao-cadastrados')` visível. O nome do teste (SUS-01) e o resto ficam. |

Nenhum outro teste foi encontrado com "SSSC" no recorte na busca em `visoes.test.tsx`; o `react-frontend` confere o restante por busca de `recorte-sustentacao` e do trecho "tipo DSPD" em `web/` e `e2e/` antes de abrir o PR.

## 6. O que não muda
Cartões, filtros, `CartaoS1` e a nota "Fora da conta" (`CartaoS1.tsx:138-146`, que cita "DSPD-*, SSSC-*" como famílias de prioridade, termo de dado, fora deste cartão A3), o anúncio de visão e a ordem das seções.
