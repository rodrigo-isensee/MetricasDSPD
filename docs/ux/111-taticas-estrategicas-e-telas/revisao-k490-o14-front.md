# Revisão de UX: K-490 (O14 no front), E4.67

Branch fix/111-k490-o14-textos-front, head f6135dc, base develop 7cbff856. Revisão por leitura do código e dos testes; nada foi executado (tudo abaixo é `lido`, nenhum item é `medido`). Sem PR: a suíte fica para o CI do PR e este parecer não afirma CI verde.

## Veredito

Aprovado, sem achado bloqueante. Um achado recomendado.

## Textos do O14

- Aviso de sem origem: singular e plural corretos (`plural(semOrigem, 'demanda', 'demandas')`, fluxo.tsx:421), sem aviso quando 0 (o aviso só aparece com semCampo > 0, fluxo.tsx:420). Cobertos em o14-textos-largura.test.tsx:33-56.
- Notas (notas.ts:94-101): oQueE e comoSeCalcula usam N_ORIGENS do contrato (não ficam fixos); comoSeCalcula diz só entregues; comoLer sem tom de cobrança; cuidados reafirma "Nunca por pessoa". Em linha com a regra inviolável de não avaliar indivíduo.
- Pergunta e meta do catálogo falam de origem (teste linha 75-79).
- Cobertura: o teste compara os textos com a string literal, então qualquer divergência futura do web do back aparece no CI.

## Largura menor abaixo de 640 px

- rotulos-o14.ts: 220 px a partir de 640 px, 140 px abaixo (`max-width: 639px`), via `useSyncExternalStore` com assinatura e limpeza do ouvinte. Troca acompanha o redimensionamento (teste linhas 116-126).
- Barras.tsx:224 corta em `floor(largura/6,5)` caracteres: 33 a 220 px, 21 a 140 px. A origem mais longa ("5. Processo manual que deveria estar automatizado", 49 caracteres) corta nos dois casos, e o número que a identifica ("5. ") sempre sobra. Ganho de 80 px para as barras a 375 px: adequado.
- Nome inteiro: o rótulo cortado tem o nome completo no tooltip (TooltipTema) e na tabela de "Ver como tabela" (__rotulo/__cat, Barras.tsx:106 e 144); a informação não se perde. `lido`.
- A razão 6,5 px/caractere é uma estimativa de fonte, não uma medida do texto renderizado; o teste chamado "medida" confere a conta, não o pixel. Vale uma conferência visual a 375 px no PR (QA mede).

## Achados

- A1 (recomendado) web/src/features/complementares/fluxo.tsx:421 · o aviso diz "demanda(s) do período sem origem", e a nota (notas.ts:100) diz "entregue ou criada no período", mas o gráfico conta só entregues; quem lê pode não saber qual conjunto o número cobre. Alinhar com o web do back ("do período" nos dois ou "entregue(s) no período").

Melhoria vista: nenhuma
