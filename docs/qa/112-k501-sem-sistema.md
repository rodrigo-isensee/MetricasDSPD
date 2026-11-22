---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k501-sem-sistema
commit: c802f3bbe
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# Parecer de QA: K-501, chamados sem sistema no S12 (E1.308)

## Escopo

Pedido só de documentação: `docs/ux/112-k501-sem-sistema.md` (head c802f3bbe, base 9084c835). Não há código de produção nem teste novo no diff, então este parecer avalia se cada `CA-n` é testável e aponta ambiguidades; nada foi executado (carga acima de 4 no momento da leitura, e o pedido proíbe rodar). O plano de testes está na tabela abaixo; os testes serão escritos com a implementação do front.

## Tabela critério, teste, resultado

Camadas: U = vitest de `web/src/features/complementares` (fixtures próprias; o snapshot S12.json não traz os campos novos); E = Playwright em `e2e/tests` com 3 variantes de mock (com `semSistema` e `semSistemaJanela`; só sem sistema com `porSistema` vazio; atual sem os campos); A = axe.

| CA    | Teste                                                                                                                                                 | Fronteira protegida                       | Automatizável       | Resultado |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------- | --------- |
| CA-0  | U: parametrizado, N = soma de `semSistema` (ausente, 0, 1, >1); janela ausente/0/>0; asserta ausência de `s12-sem-sistema`, de "Fora d" e do número 0 | ausente = 0 = zerado                      | sim                 | plano     |
| CA-1  | U: soma só dos meses do período filtrado (filtro que exclui um mês); texto exato do início da linha                                                   | mês fora do filtro; 1 versus N            | sim                 | plano     |
| CA-2  | U: soma das barras + N = T (T = soma de `meses[].total`); texto "Fora das barras; ... ({T})"                                                          | fechamento da conta                       | sim                 | plano     |
| CA-3  | U: igual ao CA-0, ausente e zerado, sem "0"                                                                                                           | zero                                      | sim                 | plano     |
| CA-4  | U: sem categoria "sem sistema" nas barras, tabela de reincidência e `leituraS12`; líder entre nomeados mesmo com N maior que o maior sistema          | N maior que o líder                       | sim                 | plano     |
| CA-5  | U: janela com `campoDisponivel` verdadeiro, texto exato com J, I, R, singular e plural                                                                | 1 reincidente; I = 0 com campo disponível | sim                 | plano     |
| CA-6  | U: `campoDisponivel` falso, só "N chamados", sem "informados" nem "reincidente"                                                                       | sem dado nunca vira 0                     | sim                 | plano     |
| CA-7  | U: regex negativa de `%` e "proporção" no cartão com N > 0                                                                                            | ausência                                  | sim                 | plano     |
| CA-8a | U: `descricao` passada ao `Barras` termina no texto exato; N = 0 idêntica à de hoje                                                                   | N = 0                                     | sim                 | plano     |
| CA-8b | U (estende `leitura-s12.test.ts`): leitura termina na frase exata; singular 1 chamado                                                                 | plural                                    | sim                 | plano     |
| CA-8c | U: com N = 0, `leituraS12` e `descricao` iguais à saída de hoje (valor fixo copiado do código atual)                                                  | regressão                                 | sim                 | plano     |
| CA-9a | U: `porSistema` vazio com N > 0: `s12-barras-vazio` com o texto exato, `Barras` não renderizado, linha sem frase do total                             | vazio                                     | sim                 | plano     |
| CA-9b | U: leitura exata, sem "undefined", sem frase de SLA, sem líder                                                                                        | vazio                                     | sim                 | plano     |
| CA-10 | E ou U: `caption` da tabela alternativa contém a frase; linhas da tabela só de sistemas nomeados                                                      | tabela alternativa                        | sim                 | plano     |
| CA-11 | U: parágrafos sem `aria-hidden` e sem `role="alert"`; ordem no DOM gráfico, linha, tabela, linha (`compareDocumentPosition`)                          | ordem de leitura                          | sim                 | plano     |
| CA-12 | E: viewport 375 px, `scrollWidth <= clientWidth` do documento e linhas visíveis sem corte; o jsdom não mede layout, então só no E2E                   | 375 px                                    | sim (E2E)           | plano     |
| CA-13 | A: axe nos dois temas (zero crítico ou sério, contraste ligado); U: classe `text-texto-2` e ausência de cor literal no estilo inline                  | tema escuro e claro                       | sim (axe só no E2E) | plano     |

## Ambiguidades e lacunas

- A1 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-1 · O CA-1 pede "Sem sistema informado: {soma} chamados." e o CA-2 acrescenta a frase do total na mesma linha. Dizer se o CA-1 exige o texto exato inteiro (com ponto final) ou só o prefixo, para o teste não quebrar com o CA-2.
- A2 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-5 · `{J}` (semanas da janela) não tem fonte nomeada em "Necessidades de dados". Dizer de qual campo vem (constante 12 ou campo do contrato); sem isso o teste fixa um número sem obrigação.
- A3 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-2 · A igualdade soma das barras + N = T depende do invariante do K-460. Definir o que a tela mostra se o dado violar a conta; sugestão: o teste usa fixture coerente e a tela não recalcula.
- A4 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-0 · Valor inválido de `semSistema` (negativo, não inteiro, nulo) não é tratado; o contrato só dá `min(0)` e inteiro. Basta dizer que o contrato rejeita, não a tela.
- A5 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-9a · "Há sistema nomeado" não distingue `porSistema` vazio de sistemas com contagem 0 em todo o período. Dizer qual caso vale; o teste usa só o vazio literal.
- A6 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-10 · A seção do O17 diz que CA-0 a CA-13 valem para ele com "incidente", mas o campo de contrato não existe e a decisão ao dono está aberta. Os testes do O17 ficam fora desta entrega até a demanda existir.
- A7 (recomendado) docs/ux/112-k501-sem-sistema.md:CA-12 · "sem texto cortado" precisa de critério mensurável; proponho `scrollWidth <= clientWidth` do documento e das linhas, sem `overflow: hidden` com truncamento.

Nenhum achado bloqueia: a especificação é testável como está; os itens acima viram ajuste do UX ou cartão.

## Dados de teste

Fixtures de unidade: (a) `meses` com `semSistema` 12 e total 148 nas barras mais a soma; (b) só sem sistema com `porSistema` vazio; (c) sem os campos; (d) `semSistema: 0`; (e) `semSistemaJanela` com `campoDisponivel` verdadeiro e falso, chamados 1 e 5. Mock E2E com as 3 variantes do documento.

## Vermelho antes do verde e mutação

Não se aplica a este commit (só documentação). Na implementação: rodar os testes novos contra o `sustentacao.tsx` da base (todo CA com N > 0 deve cair) e mutar só `CartaoS12` e `leituraS12` (condição N > 0, soma dos meses, `campoDisponivel`, singular).

## Resultado da execução

Sem execução de teste (documentação; carga de 5.71 na leitura). `forge-check docs` rodado na worktree.
