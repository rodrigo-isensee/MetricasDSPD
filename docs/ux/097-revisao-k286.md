# Revisão de UX do K-286 (pedido 097, E3.5): mapa diário recortado pela Equipe

Branch `feature/k286-mapa-diario-equipe`, head `dfba8a37`. Base da leitura: worktree `/home/rodrigoisensee/MetricasDSPD-052c` (código e testes lidos; nada medido, nenhuma ferramenta rodada). Itens de acessibilidade marcados `lido`.

## Veredito
**Aprovado com ressalvas.** A nota do rodapé, a marca de atípico, a ausência de comparação entre equipes e o nome "Pessoa n" estão corretos. Há um texto que contradiz a nova regra (A1, alto) e um estado sem pessoas sem tratamento próprio (A2, médio). Nenhum bloqueio para o PR; A1 deve entrar antes dele, por ser uma linha.

## Conferido (lido)
| Ponto | Resultado |
|---|---|
| Nota do mapa: "Não afetado por: Tipo" e Equipe aplicada | OK. `CartaoDiario.tsx:336` passa `aplicaveis={['equipe']}`; o rodapé do `CartaoMetrica` lista só o que não atua. Teste `apontamento.test.tsx:355` com `?tipo=3&equipe=portal` confere "Não afetado por: Tipo" e "Filtros aplicados: Equipe Portal" no cartão de KPIs. |
| Rótulo da coluna e do seletor | OK. "Equipe" em todo o filtro (`ROTULO_FILTRO_EQUIPE`); a coluna do mapa segue "Pessoa" (linha individual, correto). |
| Marca de atípico não muda de sentido com o filtro | OK no código. `data-atipico`, ícone, `sr-only` e a dica usam `c.atipico` vindo do servidor; a web não recalcula nada. Legenda e dica citam o limite do servidor (`limiteAtipicoSegundos`, 10 h). |
| Só "Pessoa n", sem nome | OK. `useRotulos` rotula; testes usam "Pessoa 1"; "Outra área" fica fora do mapa e da tabela alternativa (teste A-4). |
| Nenhuma comparação entre equipes | OK. O recorte é de uma seleção; não há coluna, ordem, total por equipe nem destaque entre equipes. Ordem segue alfabética por padrão. |
| Foco após o recorte | OK. A célula ativa é limitada à grade (`CartaoDiario.tsx:95`); teste `mapa-diario.test.tsx:55` cobre o recorte por equipe. |

## Achados

### A1 (alto) Texto "Como ler" ainda diz que o cartão não responde aos filtros
- Onde: `web/src/features/apontamento/textos.ts`, `CARTOES.diario.comoLer` (linha 188): "Este cartão não responde aos filtros da barra; a janela dele é a escolhida aqui."
- Por quê: contradiz o rodapé do mesmo cartão (Equipe aplicada) e a decisão do K-286. Quem abre a nota lê o oposto do que o cartão faz (heurística: consistência; correspondência entre sistema e mundo real). É texto de nota, lido por leitor de tela quando aberta.
- Correção sugerida: "A Equipe escolhida na barra recorta este mapa; os demais filtros não o afetam. O período é o da janela escolhida aqui. O dia atípico é decidido sobre o dia inteiro da pessoa, em qualquer equipe."
- Nenhum teste cobre esse texto: acrescentar um que o proíba reaparecer.

### A2 (médio) Equipe sem pessoas no mapa não tem estado próprio
- Onde: `CartaoDiario.tsx`, `Diario`: com `linhas` vazias renderiza o cabeçalho da grade sem corpo, mais a legenda, e a leitura diz "0 pessoas no mapa de ... a ...". O vazio da aba (`ApontamentoPage.tsx:95`) só trata `kpis.apontamentos === 0` do período dos filtros. A janela do mapa é independente: equipe com apontamento no período mas nenhum na janela do mapa (ou o inverso, em que o vazio da aba esconde o mapa por inteiro) cai em tabela vazia sem explicação. Também `soPessoas` pode zerar a lista quando só sobra "Outra área".
- Por quê: heurística de visibilidade do status e de recuperação de erro; uma grade sem linhas parece quebrada (`lido`: leitor de tela encontra uma tabela sem linhas, sem mensagem).
- Correção sugerida: quando `linhas.length === 0`, no lugar da grade e da legenda, mostrar texto direto: "Nenhum apontamento da equipe escolhida nesta janela. Troque as datas do mapa ou remova o filtro Equipe." com o botão "Remover filtro Equipe" (mesmo padrão do vazio da aba). Cobrir com teste (fixture `diario.linhas: []` com `?equipe=`). O `fixture.ts:408` já tem o caso de linhas vazias, só falta a asserção da mensagem.

### A3 (médio) Célula pode mostrar horas abaixo do limite e ainda assim estar marcada
- Onde: `CartaoDiario.tsx`, célula (`c.atipico` com `c.segundos`). Por decisão, o dia atípico é decidido sobre o dia inteiro da pessoa; com o recorte por Equipe a célula mostra só as horas da equipe, então pode aparecer, por exemplo, "4,5" com "Possível erro de apontamento (mais de 10 h no dia)".
- Por quê: sem explicação, a marca parece um defeito e contraria a legenda (consistência). Hipótese: o servidor devolve `segundos` recortado e `atipico` do dia inteiro; confirmar com o `node-backend`/arquiteto (não verifiquei o contrato do mapa).
- Correção sugerida: a dica `ANOMALIA.dica` ganha, só quando o filtro Equipe está ativo, a frase "O dia é avaliado com todas as horas da pessoa, não só as da equipe escolhida." Rótulo acessível da célula já cita a marca; manter.

### A4 (baixo) Título do cartão e nome da grade
- `aria-label` do mapa e legenda da tabela ("Horas apontadas por pessoa e dia") não dizem que há recorte por equipe. Opcional: acrescentar ", da equipe X" quando o filtro está ativo (só o nome da equipe, nunca de pessoa).

## Acessibilidade (lido)
Sem regressão: foco visível e navegação por setas preservados; marca de atípico não depende só de cor (ícone e texto `sr-only`); tabela alternativa mantém "Observação". Contraste e leitor de tela sem medição; o QA mede (`@axe`).

## Regras invioláveis
Sem ranking, meta, comparação entre equipes ou nome real; o mapa continua individual só como grade de capacidade já aprovada (059), sem semáforo.

## Providências por papel
- `react-frontend`: A1 (antes do PR), A2, A3 (após confirmar o contrato), A4 opcional.
- `qa-engineer`: testes de A1 (texto) e A2 (estado sem pessoas).

---

## Volta 1 (head `62a622ab`)

Base da leitura: worktree `/home/rodrigoisensee/MetricasDSPD-052c`, estado do head, lido por arquivo (esta revisão não rodou `git diff` nem testes; nada medido; acessibilidade `lido`). Arquivos lidos: `textos.ts`, `components/CartaoDiario.tsx`, `mapa-diario-equipe.test.tsx`.

### Veredito
**Aprovado.** A1 a A4 corrigidos e cobertos por teste. Sem achado crítico, alto ou médio novo. Restam duas observações baixas, não bloqueantes.

### Achados anteriores
| Achado | Estado | Evidência (lido) |
|---|---|---|
| A1 (alto) texto "Como ler" | Resolvido | `textos.ts:191` agora diz "A Equipe escolhida na barra recorta este mapa; os demais filtros e o período da barra não o afetam, e a janela dele é a escolhida aqui. O dia atípico é decidido sobre o dia inteiro da pessoa, em qualquer equipe." Teste `mapa-diario-equipe.test.tsx:35` proíbe "não responde aos filtros" e exige "Equipe" e "dia inteiro". |
| A2 (médio) equipe sem pessoas | Resolvido | `CartaoDiario.tsx:278-294`: com `linhas.length === 0`, bloco `diario-sem-pessoas` no lugar da grade e da legenda; com Equipe: "Nenhum apontamento da equipe escolhida nesta janela. Troque as datas do mapa ou remova o filtro Equipe." e botão "Remover filtro Equipe" (`alvo`, alvo de toque da fábrica); sem Equipe, texto neutro "Nenhum apontamento nesta janela. Troque as datas do mapa." Cobre também o caso de só sobrar "Outra área" (`soPessoas` antes do teste de vazio). Testes `:41` (mensagem, ausência de mapa e legenda, botão limpa a URL e o mapa volta) e `:53` (sem filtro, sem mensagem de equipe). |
| A3 (médio) célula abaixo do limite com marca | Resolvido | `textos.ts:74` `ANOMALIA.dicaRecorteEquipe`; `CartaoDiario.tsx:307` anexa a frase à dica só com `equipes.length > 0`. Testes `:59` e `:67` (com e sem Equipe). |
| A4 (baixo) nome da grade | Resolvido | `daEquipe` (`:83`) no `aria-label` da grade (`:128`) e na legenda da tabela alternativa (`:241`): ", da equipe X" ou ", das equipes X, Y"; só nome de equipe, nunca de pessoa. Testes `:73` e `:79`. |

### Reconferência dos pontos pedidos (E3, E3.5)
- **Nota do mapa:** o rodapé segue `aplicaveis={['equipe']}` (ver Veredito anterior); o "Como ler" agora concorda com ele. Sem contradição restante entre rodapé, "Como ler" e dica.
- **Estado sem pessoas na equipe:** tratado (A2). Texto direto, ação de recuperação no mesmo lugar, mesmo padrão do vazio da aba.
- **Marca de atípico não muda de sentido com o filtro:** `data-atipico`, ícone e `sr-only` continuam vindos de `c.atipico` do servidor; a web não recalcula. A frase da dica explica a diferença entre horas da célula (da equipe) e a regra (dia inteiro). Continua válida a hipótese do A3 de que o servidor devolve `segundos` recortado e `atipico` do dia inteiro; **não verifiquei o contrato do servidor** (fora do que li); é do `node-backend`/QA confirmar no teste de integração do K-286.
- **Só "Pessoa n":** `rotulos.de(...)` na linha, no rótulo da célula e na tabela alternativa; "Outra área" fora. Nenhuma mudança nesta volta.
- **Nenhuma comparação entre equipes:** a seleção múltipla só nomeia as equipes no rótulo da grade (`das equipes X, Y`); não há coluna, total, ordem ou destaque por equipe. Mantido.

### Observações baixas (não bloqueiam)
- **O1 (baixo)** A dica do atípico só aparece quando `temAtipico` (`:303`). Com Equipe ativa e uma célula marcada, a frase aparece junto. Correto; apenas registro que a explicação depende de a pessoa ler a dica abaixo do mapa, não da célula. Aceitável porque o rótulo acessível da célula cita a marca. Sem ação.
- **O2 (baixo)** O texto de vazio manda "Troque as datas do mapa", mas o seletor "Mapa de ... até" fica em outro ponto do cartão; se o QA achar a ligação pouco evidente, considerar levar o foco ao primeiro campo de data. Hipótese, sem evidência de uso; não exige correção agora.

### Acessibilidade (lido)
Sem regressão: grade com `role="grid"`, `aria-label` com a equipe, foco visível, setas preservadas, célula ativa limitada à grade, marca de atípico por ícone e texto `sr-only` (não só cor), botão de remover com `alvo`. Contraste e leitor de tela sem medição; o QA mede (`@axe`).

### Regras invioláveis
Sem ranking, meta, comparação entre equipes ou nome real. Mantido.

### Providências
- `react-frontend`: nenhuma pendência obrigatória.
- `node-backend`/`qa-engineer`: confirmar com teste de contrato que `atipico` vem do dia inteiro e `segundos` da equipe (base da dica do A3).
