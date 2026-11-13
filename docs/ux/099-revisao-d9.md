# Revisão de interface: pedido 099, D9 (S12 no mapa real)

Escopo: `web/src/features/complementares/sustentacao.tsx` (CartaoS12, leituraS12), `comuns.tsx` (CampoSemFonte), `notas.ts` (S12), catálogo (`content/catalogo-metricas.ts`, `features/catalogo/linhas.ts`). Checkout: /tmp/claude-1000/wt-d9. Todos os itens de acessibilidade abaixo são `lido` (código); nada `medido`; o QA mede com @axe.

Veredito: aprovado com ressalvas. Nenhum crítico. Dois altos e dois médios para corrigir antes do PR ou registrar como débito pelo tech-lead.

## O que está certo
- `leituraS12` nunca mostra 0%: `excecaoSla` nula vira "Exceção de SLA por registro posterior: campo sem fonte." (lido; coberto por leitura-s12.test.ts).
- Volume por sistema aparece mesmo com `campoDisponivel: false` (`semFonteParcial`), sem esconder o dado real.
- "Por sistema, nunca por pessoa" mantido; sem ranking individual nem comparação entre times.
- `CampoSemFonte` usa texto + ícone, não só cor (WCAG 1.4.1, lido).

## Achados

### ALTO-1. A nota `excecao-sla-s12-sem-fonte` não chega ao cartão
Onde: `CartaoS12` não passa `d.notas` a lugar nenhum; `notasDoCartao` do `CartaoMetrica` só aceita `NotaCartaoId | NotaSustentacaoId`, não `NotaS12Id`. A única menção à exceção de SLA sem fonte é a frase de leitura.
Por quê: a leitura só existe se `ordenados[0]` existir (sem meses, nada é dito) e some do foco do olhar; a API publica a nota justamente para isso. Heurística: visibilidade do status.
Correção: renderizar `d.notas` do S12 com `TEXTO_NOTA_S12` em bloco fixo abaixo das barras, visível sempre que `excecaoSla === null`, independentemente de haver meses. Texto da nota já definido no contrato: "Exceção de SLA por registro posterior: campo sem fonte (a coleta ainda não traz o registro)."

### ALTO-2. Texto do `CampoSemFonte` no S12 contradiz o cartão
Onde: `comuns.tsx` 52-55: "nada é publicado". No S12 o volume é publicado; só a reincidência está sem fonte.
Por quê: informação falsa sobre o que a tela mostra (correspondência com o mundo real; confiança em painel de dado real).
Correção: aceitar texto opcional em `CampoSemFonte` e, no S12, usar: "Reincidência: campo sem fonte. O campo de reincidência ainda não vem da coleta, por isso a proporção não é publicada. Isto não significa zero. O volume por sistema acima é dado real." Manter o título "Campo sem fonte" e o data-testid.

### MÉDIO-1. Nota do catálogo e cuidados do S12 estão desatualizados
Onde: `notas.ts` S12 `comoSeCalcula` e `oQueE` afirmam "% com exceção de SLA por registro posterior" como cálculo vigente; `cuidados` só fala do preenchimento da reincidência.
Correção: acrescentar em `cuidados`: "Hoje só o volume por sistema vem da base real. Reincidência e exceção de SLA por registro posterior ficam sem fonte até a coleta trazer os campos; sem fonte não é zero."

### MÉDIO-2. Catálogo marca "Real" para uma métrica parcial
Onde: `features/catalogo/linhas.ts:44` (`Real | Sem dado real`) e pergunta do S12 no catálogo ("...e quais problemas se repetem?").
Por quê: "Real" sugere a métrica completa; a parte "problemas se repetem" está sem fonte. Risco de leitura errada.
Correção (mínima, sem novo estado): manter "Real" e acrescentar no texto da linha do S12 "Parcial: volume por sistema; reincidência sem fonte". Se não couber no modelo de dados da linha, abrir decisão ao usuário (R-DECISAO): recomendo a anotação, sem criar terceiro valor de `dados`.

### BAIXO-1. Aviso de cobertura em cor de atenção
`cobertura-S12` usa `text-atencao`; o texto já carrega a informação, sem dependência só de cor (lido). Contraste de `text-atencao` sobre a superfície não medido: `lido`, ao QA medir.

## Fora de dúvida (sem alteração)
Sem v2 em `resultados/S12`: decisão do tech-lead, sem impacto de UX, desde que o ALTO-1 use o campo `notas` já existente.

## Revalidação da volta 1 (E3.87)

Checkout: /tmp/claude-1000/wt-d9. Itens de acessibilidade `lido`; nada `medido`.

Veredito: aprovado. Os quatro achados estão corrigidos; nenhum achado novo.

| Achado | Resultado | Evidência (lido) |
|---|---|---|
| ALTO-1 nota fixa do S12 | Corrigido | `sustentacao.tsx` 366-372: bloco `nota-S12-excecao-sla` renderizado sempre que `r.excecaoSla === null`, fora da dependência de haver meses, com `TEXTO_NOTA_S12` das `notas` do resultado e, se vierem vazias, a nota `excecao-sla-s12-sem-fonte` como padrão. Texto no contrato (`origem.ts` 156). |
| ALTO-2 texto do CampoSemFonte | Corrigido | `comuns.tsx` 42-55: prop `texto` opcional, título "Campo sem fonte" e data-testid mantidos, texto padrão preservado para as outras métricas. `sustentacao.tsx` 309-310 e 364: no S12 usa exatamente o texto recomendado ("Isto não significa zero. O volume por sistema acima é dado real."). |
| MÉDIO-1 cuidados do S12 | Corrigido | `notas.ts` 192-193: `cuidados` traz que hoje só o volume vem da base real e que sem fonte não é zero. `oQueE` e `comoSeCalcula` seguem descrevendo a métrica completa, o que é aceitável porque os cuidados ficam ao lado. |
| MÉDIO-2 catálogo "Real" parcial | Corrigido | `linhas.ts` 21-30 e 52: `dados` segue com dois valores; `anotacao` opcional "Parcial: volume por sistema; reincidência sem fonte" só para S12; `CatalogoPage.tsx` 81-84 a exibe sob o valor, em texto (não só cor). |

Observações sem bloqueio:
- BAIXO-1 (contraste de `text-atencao` em `cobertura-S12`) continua aberto, `lido`; ao QA medir com @axe.
- A leitura do cartão ("campo sem fonte") some se não houver meses, mas agora a nota fixa cobre esse caso.

Melhoria vista: nenhuma
