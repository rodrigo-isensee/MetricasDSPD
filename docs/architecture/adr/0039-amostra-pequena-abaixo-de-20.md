# 0039 - Amostra pequena: a estatística aparece abaixo de 20 itens, com aviso e contagem

Estado: aceita em 2026-11-23 (decisões 4a, 11a e 18b do dono; respostas às perguntas no §8). Data: 2026-11-23.
Propósito: desenhar a troca da regra dos 20 itens ("abaixo de 20, não publicar") por "abaixo de 20, publicar com o aviso de amostra pequena e quantos itens entraram", sem que nenhum consumidor mostre o número sem o aviso, e registrando a mudança de critério (T2.6). Público: dono, tech-lead, node-backend, react-frontend, ux-designer, qa-engineer, security-engineer. Revisão: 2027-01-23.

- Pedido: `docs/pedidos/113-como-ler-para-leigos.md`, etapa E10.1, cartão K-592, escopo E10.
- Decisão do dono: `DECISÃO DO DONO (2026-11-23 14:36)` no `## Decisões` do pedido 113, resposta "4a" (Histórico 2026-11-23 14:38).
- Decisões que fecham a proposta: `DECISÃO DO DONO (2026-11-23 16:53)`, resposta "11a" (a partir de 1 item, sempre com o aviso e `n`, em todas as métricas do sistema; responde a P-K592-1 e a P-K592-2), e `DECISÃO DO DONO (2026-11-23 21:10)`, resposta "18b" (a 11a vale também para o percentual por pessoa da aba Apontamento; mudam a cláusula o3 do `CLAUDE.md`, o briefing 7.1 e a ADR 0020 R4-8). A mudança trata só do tamanho da amostra: as regras de nenhuma avaliação individual, sem ranking e sem meta por pessoa ficam como estão.
- Toca, sem editar: ADR 0007 (contratos), ADR 0011 (pacote de cálculo, T2.5), ADR 0034 (pacotes publicados, back antes do front), ADR 0036 (campo novo em objeto fechado), ADR 0038 (web/ do back congelado).
- Afrouxa regra? **Sim**: troca o texto de uma regra inviolável do `CLAUDE.md`, do briefing (4.2, T2.5, 7.3 e a checagem final) e a linha 32 do §2 de `docs/contratos/politica-de-mudanca.md` ("afrouxar o mínimo de 20 itens também fere a regra de publicação"). Já foi ao dono e ele decidiu (4a). As edições desses textos são do `tech-lead` (lote L8).

## Contexto

Onde a regra mora hoje (leitura da worktree `k592-min20`, base `ce224f15`):

| Camada                                                              | Onde                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | O que faz                                                                                                                                                                  |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contrato                                                            | `packages/contratos/src/comum.ts:4` (`MINIMO_AMOSTRA = 20`), `:395-416` (`estatisticaSchema`), `:421-440` (`taxaSchema`); `tambem.ts:45-63` (`pctDiasUteisSchema`)                                                                                                                                                                                                                                                                                                                    | a variante `insuficiente` (n de 0 a 19, `minimo: 20`) **não tem** campo de valor; o docstring diz "nunca carrega o valor". Os três são `z.object` aberto (não `.strict()`) |
| Biblioteca (T2.5)                                                   | `packages/metricas/src/core/estatistica.ts:15` (`publicavel`), `:18-21` (`estatistica`: abaixo de 20 a função de cálculo nem é chamada), `:55-58` (`taxa`), `:65-79` (`pctDiasUteis`), `:82-84` (`pctOuNulo`); `core/histograma.ts:101` (null); `core/montecarlo.ts:12-13` (a simulação nem roda); `core/espera.ts:51`                                                                                                                                                                | o ponto único de corte; as métricas herdam                                                                                                                                 |
| Métricas com corte próprio (campo `null` ou `0` em vez da variante) | BM em `schemas.ts` (objetos abertos): O3 (`p85`), O8 e E5 (`mediana`), O9, O10, O11 (`mediana`, sai **0**, não null), O14, O15 (contagem por fase), O16 (`densidade`), T2, T3 (`abaixoDe20`), T5, E1, E2 (`pct`). AC em `schemas.ts`: S3 (`pct`, `p1p2Pct`), S4, S5, S6 (`pctOuNulo`). BM em objetos fechados (`tambem.ts`, `apontamento.ts`): E7 (`participacao`), O21 e T13 (`abaixoCom`/`abaixoSem`), T8, T11, apontamento (`businessmap/apontamento/comum.ts:44`, `qualidade.ts`) | cada uma decide o corte com `publicavel`/`MINIMO_AMOSTRA` e devolve `null`                                                                                                 |
| Julgamento                                                          | `visaoGeral.ts:36,119,179,243-255,324-325` e `statusMeta = 'sem-referencia'` (`comum.ts:381-383`); SLE `schemas.ts:411` ("null = não publicado")                                                                                                                                                                                                                                                                                                                                      | semáforo e SLE dependem do mínimo                                                                                                                                          |
| Servidor                                                            | sem regra própria; valida a saída pelo schema (fora do schema = 500) e gera o OpenAPI dele                                                                                                                                                                                                                                                                                                                                                                                            |                                                                                                                                                                            |
| Interface                                                           | `web/src/components/ui/AmostraInsuficiente.tsx` ("Só publicamos ... com pelo menos 20 itens", barra até 20, sugestões para chegar a 20) e `CelulaInsuficiente`; no front separado, o equivalente                                                                                                                                                                                                                                                                                      | troca o número pelo aviso                                                                                                                                                  |
| Fora da regra                                                       | `MINIMOS_PESQUISA` (5, 3, ciclo 2; anonimato da pesquisa, `pesquisa/anonimato.ts`)                                                                                                                                                                                                                                                                                                                                                                                                    | **não muda**                                                                                                                                                               |

Fatos que pesam no desenho:

- O front é outro repositório, fixa a versão dos pacotes e sobe **depois** do back (ADR 0034). Enquanto ele estiver na versão anterior, qualquer número que o back passe a emitir num campo que hoje existe aparece **sem o aviso**.
- Campo opcional novo em objeto aberto é compatível e o consumidor antigo o descarta (`politica-de-mudanca.md:19`, Zod `strip`). Em objeto fechado (`tambem.ts:25`, apontamento) é incompatível até o front ler com a forma tolerante (ADR 0036, D1 e D3).
- Valor novo de enum na resposta (ex.: um `status: 'amostra-pequena'`) é incompatível (`politica-de-mudanca.md:27`).

## Decisão

### 1. Comportamento novo

1. Abaixo de 20 itens (`MINIMO_AMOSTRA`), e a partir do piso da pergunta P-K592-1, a biblioteca **calcula** a estatística e a devolve junto da marca de amostra pequena e da contagem `n`. De 20 em diante, nada muda (`status: 'ok'`).
2. O número abaixo de 20 nunca sai sozinho: todo consumidor que o mostra mostra junto o aviso e `n` (item 4). Teste de interface e de contrato cobrem isso (lotes L7 e QA).
3. O 20 continua existindo, com outro papel: é o limite abaixo do qual o aviso aparece. A constante mantém o nome `MINIMO_AMOSTRA` (renomear quebra o front fixado); o docstring passa a dizer "limite da amostra pequena".
4. Nada mais muda: janela de 12 semanas, P50/P85/P95, média só junto dos percentis, BM × AC nunca misturados, story/frente/projeto nunca no mesmo histograma, tudo pela biblioteca (T2.5). `MINIMOS_PESQUISA` e o anonimato da pesquisa ficam como estão.

### 2. Contrato (molde aditivo, `politica-de-mudanca.md` §2 "Prefira o molde aditivo")

Regra: **nenhum campo que existe hoje muda de significado**. O valor abaixo de 20 sai só em campo **novo e opcional**; o front na versão anterior o descarta e continua mostrando "amostra insuficiente", que é o lado seguro (nunca número sem aviso).

- `estatisticaSchema`: a variante `insuficiente` ganha `valor` opcional (mesmo tipo `T` da variante `ok`). `n` e `minimo: 20` continuam; `n` já é a contagem que o aviso mostra.
- `taxaSchema`: a variante `insuficiente` ganha `pct` opcional.
- `pctDiasUteisSchema`: a variante `insuficiente` ganha `pct` opcional.
- Campos de corte próprio (`null` ou `0` hoje): ficam como estão e ganham um irmão opcional `<campo>AmostraPequena`, com a forma única `amostraPequenaSchema(T) = { n: inteiro de piso a 19, valor: T }` exportada de `comum.ts`. Ex.: `p85: null` + `p85AmostraPequena: { n: 7, valor: 12.4 }`. O O11, que hoje devolve `0`, segue devolvendo `0` no campo velho (mudar para `null` alarga o tipo, `politica-de-mudanca.md:23`) e ganha o irmão.
- Ausência do campo novo = "não calculado" (abaixo do piso, ou item fora do escopo da P-K592-2). O front novo lê assim: `status === 'ok'` → número; `insuficiente` com `valor`/`pct` → número com o aviso; sem ele → "amostra insuficiente" como hoje.
- Em `schemas.ts` (O1 a O18, S1 a S12, objetos abertos): compatível, só `docs:fotografar` e `openapi:verificar`. Em `tambem.ts` e `apontamento.ts` (fechados): incompatível pela ADR 0036 D1; o lote L4 só começa quando a S1 da ADR 0036 estiver no pin do front publicado (o critério dela), ou por aceite na v1 com a A1 provada (o servidor não emite a chave enquanto o pin do front for anterior). Não se abre `/api/v2` para isto. Atualização de 2026-11-24 (E10.38): a S1 já está na 0.6.0, que é o pin do front; o front passa a ler com a forma de leitura no K548-6a, sobre a 0.6.0 (desvio da D4 registrado na ADR 0036), e o L4 segue o caminho do aceite na v1, com a A1 provada pelo K548-6a na homologação do front (item 6, L4a e L4b).

### 3. Piso absoluto

Com 0 item não há estatística (não é regra, é aritmética: sem valores não há percentil, e taxa com n = 0 é divisão por zero); sai como hoje, sem valor. De 1 a 19 é regra de negócio e vai ao dono (**P-K592-1**). A constante `PISO_AMOSTRA` mora em `comum.ts` ao lado de `MINIMO_AMOSTRA`; nenhum lote a fixa por inferência.

### 4. Texto do aviso (para leigos; o `ux-designer` pode ajustar a forma, não os três elementos: "amostra pequena", "use com cuidado" e o número de itens)

- Aviso no cartão: **"Amostra pequena: só {n} {item|itens} entraram neste cálculo. Use com cuidado: com menos de 20, o número pode mudar bastante a cada item novo."**
- Rótulo curto (célula de tabela, ponto de gráfico, selo): **"amostra pequena · {n} {item|itens}"**, com a frase do aviso no `title`/tooltip e no texto acessível.
- Variante `lenta` (E1, T7, EI-FL2, EI-FL3): a frase acima, mais a explicação que já existe ("projetos terminam em poucas unidades por trimestre ... é esperado").
- Somem do componente: "Só publicamos ... com pelo menos 20 itens", a barra de progresso até 20 como substituta do número e o convite "Para chegar a 20, tente" (o UX decide se as sugestões de remover filtro ficam como ajuda secundária).

### 5. Marca de mudança de critério (T2.6)

- Mecanismo existente: `ref_versao_criterio` + `ref_versao_criterio_metrica`, no molde de `server/src/modulos/referencia/criterios-classe-servico.ts` (registro idempotente pela `referencia`, escrito pelo migrador, nunca pelo coletor nem pela rota). Os gráficos já marcam pelo `criterios.serie`/`criterios.janela`.
- Referência `113:amostra-pequena`, **uma linha por domínio** (`businessmap`, `acelerato` e `pesquisa`, se a taxa da pesquisa entrar), nunca uma linha que junte domínios. Descrição: "Abaixo de 20 itens a estatística passa a aparecer com o aviso de amostra pequena e a contagem; antes não era publicada". Motivo: "Decisão 4a do dono (pedido 113, 2026-11-23). De 20 itens em diante nada muda. Afeta as métricas listadas."
- Métricas por domínio: as que usam qualquer ponto da tabela do Contexto (o L5 deriva a lista do código e o teste confere contra `METRICA_IDS`, para nenhuma ficar fora).
- `vigente_desde` = o dia em que a versão com o L2 vai ao ar em produção (a entrada recebe a data), nunca a data da decisão (precedente `105:classe-pela-prioridade`).
- No mock, `CRITERIOS_MOCK` ganha a mesma referência para a homologação mostrar a marca; o hash da base mock muda no mesmo lote.

### 6. Lotes (até 150 linhas alteradas cada; fotografias e `openapi.json` gerados contam à parte)

Ordem: L1 → L2 → (L3a, L3b, L3c, L5, L6 em paralelo) → L4a e L4b quando o portão deles abrir (K548-6a na homologação do front) → L7 no front depois da publicação → L8 junto. O `qa-engineer` prepara os testes desde o L1. Todo lote passa por review do `tech-lead` e QA.

**L1 · contrato** (node-backend). `comum.ts`: `valor` opcional em `estatisticaSchema`/`insuficiente`, `pct` em `taxaSchema`, `PISO_AMOSTRA` (valor da P-K592-1), `amostraPequenaSchema`, docstrings; `tambem.ts`: `pct` em `pctDiasUteisSchema`. Testes em `contratos.test.ts`. `docs:fotografar` (compatível, objeto aberto) e `openapi:verificar`. Depende: P-K592-1. Oráculo: `contratos.test.ts` aceita `insuficiente` com e sem `valor`, recusa `valor` com `n` ≥ 20; `pnpm run docs:check` rc=0 sem entrada em `aceitas.json`.

**L2 · biblioteca** (node-backend). `core/estatistica.ts` (`estatistica`, `taxa`, `pctDiasUteis`, `percentis`, `resumoComMedia`) calcula de `PISO_AMOSTRA` a 19 e preenche `valor`/`pct`; `histograma.ts`, `espera.ts` e `montecarlo.ts` conforme a P-K592-2. Testes em `regras.test.ts` e `regras.property.test.ts`. Depende: L1, P-K592-2 (só para histograma/Monte Carlo). Oráculo: propriedade "n < piso ⇒ sem valor; piso ≤ n < 20 ⇒ `insuficiente` e `valor` igual ao cálculo direto sobre os mesmos n; n ≥ 20 ⇒ `ok` e saída idêntica à de hoje"; os testes de métrica com n ≥ 20 seguem verdes sem edição.

**L3a · corte próprio, BM FL1** (node-backend). O3, O8, O9, O10, O11, O14, O15, O16 em `schemas.ts` e no cálculo: irmão `<campo>AmostraPequena`. Depende: L2. Oráculo: por métrica, um teste com n = 19 mostra o campo velho como hoje (`null`/`0`) e o irmão com `n` e `valor`; com n = 20, sem irmão.

**L3b · corte próprio, BM FL2 e FL3** (node-backend). T2, T3, T5, E1, E2, E5. Mesmo molde e oráculo do L3a.

**L3c · corte próprio, Acelerato** (node-backend). S3, S4, S5, S6. Mesmo molde e oráculo; nenhum import de `businessmap` (lint de fronteiras verde).

**L4 · corte próprio em objeto fechado** (node-backend). Cortado em dois lotes pelo teto H1 (2026-11-24, E10.37 e E10.38; decisão do time, sem pergunta ao dono):

- **L4a · `tambem.ts`**: E7, O21, T13, T8, T11.
- **L4b · apontamento**: `businessmap/apontamento/comum.ts:44` e `qualidade.ts`. O Apontamento ganha aqui a marca de critério T2.6 (`113:amostra-pequena`, linha `businessmap`, item 5): ficou fora do L5 porque o campo só muda neste lote (review E10.33); o L4b estende a lista do L5 e o teste de completude dele.

Depende (os dois): o K548-6a (S1 no front, sobre a 0.6.0; ADR 0036, desvio da D4) na homologação do front antes da promoção do back que leva o lote; no PR de release para a `main`, front e back sobem juntos (back sozinho com o front estrito na `main` recusaria o cartão). Oráculo (cada um): o do L3a, mais o `docs:check` com a entrada de aceite usada e removida no mesmo PR, e a prova da A1 citada no PR (o K548-6a na homologação do front). No L4b, também o teste do L5 com a métrica do Apontamento na linha `businessmap`.

**L5 · marca T2.6** (node-backend). `server/src/modulos/referencia/criterios-amostra-pequena.ts` no molde de `criterios-classe-servico.ts`, a entrada que o chama com a data de vigência, `CRITERIOS_MOCK` e o hash da base mock. Depende: L1 (a lista de métricas sai do inventário); corre em paralelo com o L2. Oráculo: teste de banco grava uma linha por domínio, não duplica na segunda chamada e a lista de métricas bate com a do código; um resultado de série que cruza a data traz a marca em `criterios.serie`.

**L6 · julgamento** (node-backend). `visaoGeral.ts` e `statusMeta` pela resposta (c) da P-K592-2 (11a: o semáforo entra), no molde do L3a (texto reescrito em 2026-11-24, E10.38; o anterior era da opção (a)):

- `statusMeta` continua `sem-referencia` com n < 20, como hoje. Mudá-lo faria o front de hoje mostrar o veredito sem o aviso (a alternativa "status `ok` com marca", recusada abaixo).
- Entra o irmão opcional `statusMetaAmostraPequena` = `amostraPequenaSchema(T)`, com `n` de 1 a 19 e `valor` igual ao veredito que o cálculo daria com a mesma regra de 20 em diante (`T` = os valores de `statusMeta` sem `sem-referencia`). Vai em `VISAO_GERAL` e em todo objeto com `statusMeta` (`schemas.ts:104,155,286,317`). Ausente com n ≥ 20 e com n = 0.
- Esses objetos são abertos (sem `x-fechado`): compatível, só `docs:fotografar` e `openapi:verificar`, sem aceite e sem depender da S1 nem do L4. O SIS-INV já reconhece o sufixo `AmostraPequena`.
- O SLE já entrou no L3b. O L7 mostra o veredito com o aviso e o `n`.

Depende: L2. Oráculo: com n = 19, `statusMeta` = `sem-referencia` e o irmão com `n` e o veredito; com n = 20, sem irmão e `statusMeta` idêntico ao de hoje; `pnpm run docs:check` rc=0 sem entrada em `aceitas.json`.

**L7 · interface** (react-frontend, no repositório do front; ux-designer revisa). `AmostraInsuficiente` vira o aviso de amostra pequena com o número; `CelulaInsuficiente` mostra o valor com o rótulo curto; gráficos com ponto/linha de amostra pequena marcados; pin na versão que traz L1 a L3. O `web/` do back **não** ganha a tela (ADR 0038, item 1): lá entra só o que mantém os portões verdes. Depende: publicação dos pacotes com L1 a L3c e a API correspondente no ambiente (ADR 0034). Oráculo: teste de componente em que nenhum número com `n` < 20 é renderizado sem o texto "amostra pequena" e o `n`; e2e `*-api` num cartão com n entre piso e 19.

**L8 · textos de regra** (tech-lead). `CLAUDE.md`, briefing (4.2, T2.5, 7.3, a checagem "Nenhuma métrica publicada..." e a T6.2 conforme a P-K592-2), `politica-de-mudanca.md` §2 linha 32, `docs/tecnica/biblioteca-de-calculo.md` e `docs/architecture/ddd/01-linguagem-ubiqua.md`. Frases no item 7. Pode correr junto do L1; entra na `develop` no mesmo dia do L2 ou antes, nunca depois de o código ir ao ar.

### 7. Frases novas para o `CLAUDE.md` e o briefing (edição do `tech-lead`)

- `CLAUDE.md`, regra inviolável: "Tempo em horas/dias úteis; percentis 50/85/95 em janela móvel de 12 semanas; **abaixo de 20 itens a estatística sai com o aviso "amostra pequena, use com cuidado" e quantos itens entraram, nunca sem eles** (decisão 4a do dono, 2026-11-23; ADR 0039)."
- Briefing 4.2, trecho "mínimo 20 itens concluídos na classe — abaixo disso NÃO publicar estatística": "abaixo de 20 itens concluídos na classe a estatística é publicada com o aviso de amostra pequena e o número de itens (mudança de critério de 2026-11-23, T2.6)".
- Briefing T2.5: "Função de percentil com janela móvel de 12 semanas e marca de amostra pequena abaixo de 20 itens."
- Briefing 7.3: "Percentil sobre amostra pequena. Abaixo de 20 itens o número aparece sempre com o aviso de amostra pequena e a contagem; nunca sozinho."
- Briefing, checagem final: "Nenhuma métrica publicada abaixo de 20 itens sem o aviso de amostra pequena, e nenhuma sem a base declarada ao lado."
- Briefing T6.2 e `politica-de-mudanca.md:32`: conforme a P-K592-2, respondida pela 11a (o SLE entra): a T6.2 passa a "Calcular o percentil 85 por classe; abaixo de 20 itens, o SLE sai com o aviso de amostra pequena e o número de itens"; a linha 32 passa a "afrouxar o limite de amostra pequena ou o piso também muda a regra de publicação".
- `CLAUDE.md`, cláusula o3 da exceção do Apontamento, e briefing 7.1 (decisão 18b): "Percentual por pessoa aparece a partir de 1 apontamento; abaixo de 20 apontamentos, sempre com o aviso de amostra pequena e quantos apontamentos entraram", com a frase de que continuam sem ranking, sem meta por pessoa e sem avaliação individual.

### 8. Perguntas ao dono (bloqueiam: P-K592-1 o L1; P-K592-2 o L2 só em histograma/Monte Carlo, o L3a só no O15, o L6 e a frase da T6.2)

- **P-K592-1 · piso.** "Abaixo de quantos itens nada aparece? (a) só com 0 item; de 1 a 19 aparece com o aviso (leitura literal da 4a); (b) abaixo de N itens (diga N) continua sem número, como hoje." Recomendação: (a), porque é o que a 4a diz e o aviso com a contagem já carrega a cautela. **Resposta: (a)**, pela 11a ("a partir de 1 item"): `PISO_AMOSTRA = 1`.
- **P-K592-2 · o que entra além do número.** "Hoje também somem abaixo de 20: (i) o semáforo dentro/fora da meta, (ii) o SLE, (iii) a previsão de Monte Carlo, (iv) a contagem por fase do O15 e o histograma. (a) entram (iii) e (iv), com o aviso; (i) e (ii) seguem exigindo 20; (b) entram (i), (iii) e (iv); o SLE segue em 20; (c) entra tudo; (d) não entra nenhum dos quatro, só P50/P85/P95, média, mediana e percentuais." Recomendação: (a): (iii) e (iv) são números que hoje somem, como diz a 4a; (i) é um veredito e (ii) é compromisso publicado, que o briefing (00, "o número mínimo ... é condição") e a T6.2 tratam à parte. **Resposta: (c), entra tudo**, pela 11a ("isso é para todas as métricas do sistema": semáforo da meta, SLE, Monte Carlo, histograma e contagem do O15, todos com o aviso).

## Alternativas

- **Status novo `amostra-pequena` na união.** Recusada: valor novo de enum na resposta é incompatível (`politica-de-mudanca.md:27`) e iria ao `/api/v2`; o front fixado recusaria a resposta inteira.
- **Usar `status: 'ok'` com n < 20 e uma marca booleana.** Recusada: o front fixado mostraria o número sem o aviso até trocar o pin, contra a 4a.
- **Encher os campos `null` de hoje com o número.** Recusada pelo mesmo motivo (número sem aviso no front antigo) e, no O11, por alargar o tipo.
- **Baixar `MINIMO_AMOSTRA` para 1.** Recusada: apaga a fronteira que decide o aviso; todo cartão viraria "ok".
- **`/api/v2` para as métricas afetadas.** Recusada: o molde aditivo resolve sem convivência de versões.

## Consequências

- **Melhora:** o leitor vê o número que existe, com a cautela explícita, em vez de um bloco vazio; os cartões "lentos" (projetos, frentes) deixam de ficar meses sem número.
- **Piora:** número instável na tela (P95 de 3 itens é quase o maior deles); mais campos irmãos no contrato; janela em que o front antigo segue mostrando "insuficiente" até trocar o pin (lado seguro).
- **A manter:** nenhuma estatística fora da biblioteca; BM × AC e granularidades separadas; nenhum número abaixo de 20 sem aviso e `n`; `MINIMOS_PESQUISA` intacto.
- **Segurança (R-SEGURANCA):** sem gatilho de segurança. Não toca autenticação, dado pessoal, coletor, banco além de uma linha de referência pelo migrador, CI, Docker nem dependência. Ponto conferido: na pesquisa, o percentual abaixo de 20 é derivado do "k de n" que já é publicado, e o anonimato (5 e 3) não muda; não há dado novo exposto. O `security-engineer` confirma no review do L1.
- **Riscos:** (r1) um ponto de corte próprio fora do inventário fica sem o valor: o L5 confere a lista contra `METRICA_IDS` e o QA procura `publicavel(`/`MINIMO_AMOSTRA` fora de `core/`. (r2) o front novo esquecer o aviso num cartão: oráculo do L7. (r3) L4a e L4b presos ao K548-6a (ADR 0036): os cartões fechados ficam como hoje até lá, nunca com número sem aviso; promover o back com o L4 antes do K548-6a na homologação do front derruba os cartões fechados.

## Por que o existente não basta

A decisão cria campos (`valor`/`pct` opcionais na variante `insuficiente`, os irmãos `<campo>AmostraPequena`, `PISO_AMOSTRA`). O que existe para a mesma necessidade é a variante `insuficiente`, que carrega só `n` e `minimo`: por construção ela não leva o número (`comum.ts:403-411`), e a biblioteca nem calcula abaixo de 20 (`estatistica.ts:19`, "a função de cálculo nem é chamada"). Os campos existentes que poderiam levar o número (`ok`, os `null` de hoje) já são lidos pelo front publicado como "publicável sem aviso", então usá-los mostraria o número sem o aviso que a 4a exige. A marca T2.6 não cria mecanismo: usa `ref_versao_criterio`. Evidência: leitura do código citada no Contexto (o arquiteto não tem shell nesta etapa); a prova de execução fica nos oráculos de L1 e L2.

## Critério de reversão

Na leitura de 60 dias após o L2 em produção, em mais da metade das classes que passaram de abaixo de 20 para 20 ou mais itens, o P85 publicado com amostra pequena difere em mais de 50% do P85 da mesma classe ao chegar a 20 (medido pela biblioteca sobre o histórico). Nesse caso o número abaixo de 20 é instável demais para orientar decisão, e a regra volta ao dono com a medida (ex.: subir o piso).

## Leituras

| Data                          | Medida                                                                                                            | Veredito (manter, ajustar, reverter) |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 2026-11-23                    | P-K592-1 e P-K592-2 sem resposta; L1 a L8 não começados                                                           | pendente                             |
| 2026-11-24                    | P-K592-1 (a) e P-K592-2 (c) respondidas pela 11a; 18b estende ao Apontamento; L1 e L2 na `develop`; L8 nos textos | manter                               |
| 2026-11-24                    | L6 reescrito para a (c); L4 cortado em L4a e L4b; S1 do front (K548-6a) sobre a 0.6.0 (ADR 0036, D4)              | ajustar (feito)                      |
| fim do L7                     | cartões do front com n entre piso e 19: todos com aviso e `n` (teste de componente e e2e)                         | pendente                             |
| 60 dias após o L2 em produção | P85 com amostra pequena × P85 ao chegar a 20, por classe e domínio                                                | pendente                             |
