---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-p50-regua
commit: 541c2ea0c09c496a099321ac17491f13cda53d45
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: P50 na mesma régua do P85 e do P95 (E2.1, E2.2)

Commit `2ff08ea` do repositório do front (`fix(textos): P50 na mesma regua do P85 e do P95 (pedido 113)`), sobre `416e983`. Diff: 16 arquivos, +33 −31; 9 de código (`termos.ts`, `termos-base.ts`, `operacionais.tsx`, `previsao.tsx`, `atencao.ts`, `CartaoO3.tsx`, `notas.ts` do Operacional, `resumo/modelo.ts`, `CartaoS1.tsx`) e 7 de teste. Só texto: nenhuma linha de lógica, nenhuma guarda.

## Conferência

- **Nenhum cálculo ou número mudou.** Todas as linhas trocadas são literais de texto; as interpolações seguem as mesmas e na mesma ordem (`dias(p50)`/`num(p85)` no O22, `fmtDiasUteis(ok.p50|p85|media)` no T15, `fmtDiasUteis(p.p85|p.p50, 0)` no O3, `prazo(..., e.valor.p50|p85|alvoHoras, ...)` no S1, `fmtNumero(e.valor.p50, 0)` no P85 do resumo). As condições do S1 (`k === 0`, `m === 1`, `status` em `modelo.ts:309`) não foram tocadas.
- **Sentido das frases do S1.** O status `dentro`/`fora` é a mediana contra o alvo por prioridade. Bom com uma prioridade ("50 de cada 100 chamados foram resolvidos dentro do prazo"), Bom com várias ("em nenhuma das N prioridades, 50 de cada 100 chamados demoraram mais que o prazo combinado"), Atenção (`modelo.ts:304`) e o "pede atenção" (`atencao.ts:134`, "50 de cada 100 chamados demoram mais que o prazo combinado") dizem o mesmo que o texto anterior com "metade"; a meta (`modelo.ts:308`) também.
- **Demais leituras:** `LegendaPercentis` (`termos-base.ts:16`) agora tem as três linhas na mesma forma; O3, O22, T15 e S1 trocaram também o "85%" da mesma frase por "85 de cada 100", coerente com a régua. `notas.ts:85` (idade do backlog) diz "50 de cada 100 itens parados têm esta idade ou menos", igual ao P85 ao lado. `prev-p50` e `prev-itens-p50` só perderam "com metade de chance", redundante com "50 de cada 100 simulações".
- **Medianas que não são P50 de tempo:** O4 (`operacional/notas.ts:53`, "a semana do meio, com metade das semanas acima e metade abaixo"), O5 (mediana das razões) e O26 (mediana das semanas) ficaram como estavam. A exceção é o termo genérico `mediana` do glossário (A1).
- **Nenhuma frase fala de pessoa:** os sujeitos são itens, pedidos, chamados, sprints e simulações.
- **Textos antigos procurados por teste:** `git grep` em `web/src` e `e2e/tests` no head não acha mais "metade dos", "85% ficam", "metade em até" nem "metade de chance". O que sobra (`ui.test.tsx:77`, fixture própria; `CartaoO3.tsx:128`, rótulo do P85) não depende deste diff. Os 7 testes foram ajustados ao texto novo, inclusive a consulta negativa de `diaria.test.tsx:279`, que segue procurando a frase que de fato aparece no ramo com amostra.
- **Regra das duas frases de `termos.test.ts`:** `p50` e `mediana` têm um `. ` cada.

## Achados

- A1 (bloqueante) web/src/content/termos.ts:89 · o termo genérico `mediana` da Ajuda virou "itens terminaram em até este valor", definição errada para a mediana da vazão (O4, O26) e da eficiência (O5); volte ao texto de `416e983`.
- A2 (recomendado) web/src/features/operacional/resumo/linguagem-simples.test.tsx:87 · o título do teste ainda diz 'S1 e S2 dizem "não passou" no bom', e o S1 não diz mais isso; trocar por "S1 e S2 dizem o bom e 'na única' na atenção".

## Detalhe do A1

A Ajuda lista o termo sozinho (`AjudaPage.tsx:119`). Quem lê o O5 ("a mediana é 30% do ciclo") e procura "Mediana" na Ajuda encontra uma definição que vale só para tempo de conclusão. O brief pede que as medianas que não são P50 de tempo fiquem como estavam. O texto a restaurar é "O valor do meio: metade dos itens fica abaixo e metade acima. Mesmo que P50." O P50 de tempo já está na régua pelo termo `p50`.

## Suíte

Não rodei teste: a carga de 1 minuto estava em 5,18, 6,56 e 6,18 (`uptime` às 15:27 e 15:28), acima do teto 4 do brief. Não há mutante a declarar, porque o diff não tem guarda. A suíte do front fica para o CI do PR e para o QA (E2.3). Este parecer não afirma CI verde.

## Revalidação (head 4f40cc6)

Delta lido por `forge-check parecer delta docs/reviews/113-p50-regua.md`, intervalo `2ff08ea..4f40cc6`, 5 arquivos no domínio: `termos.ts`, `complementares/notas.ts`, `complementares/previsao.tsx`, `operacional/notas.ts` e `linguagem-simples.test.tsx`. Só literais de texto; nenhuma guarda, nenhuma interpolação mudou.

- **A1 resolvido.** `termos.ts:89` voltou literalmente ao texto de `416e983` ("O valor do meio: metade dos itens fica abaixo e metade acima. Mesmo que P50.").
- **A2 resolvido.** O título de `linguagem-simples.test.tsx:87` não diz mais "não passou".
- **O4 (`operacional/notas.ts:53`) está certo.** "a semana do meio, com 50 de cada 100 semanas acima e 50 abaixo" diz o mesmo que "metade acima e metade abaixo": a mediana da vazão semanal, sem confundir com tempo de conclusão. Fica na régua "de cada 100" dos outros textos.
- **E9 (`complementares/notas.ts:389`).** "espera mais do que 85 de cada 100 projetos concluídos esperaram" troca só a forma do "85%"; o sentido segue o do P85 da linha de referência.
- **T6 (A3, A4).** A frase nova está na nota do T6 e no `Leia` do cartão. O cartão mostra duas tabelas: prazo (`T6-termino`, termo `prev-p50`) e quantidade (`T6-itens`, termo `prev-itens-p50`). "O resultado sai no P50 ou antes" vale para o prazo, mas não para a quantidade. Na quantidade, o P50 diz que em 50 de cada 100 simulações cabem **pelo menos** tantos itens (`termos.ts:164`), ou seja, "no P50 ou mais". O texto anterior ("chance de meio a meio") servia para as duas tabelas; o novo erra em uma delas. Nenhum teste fixa essa frase (`git grep` em `web/src` e `e2e/tests` só a acha nos dois arquivos de código).

## Achados da revalidação

- A3 (bloqueante) web/src/features/complementares/previsao.tsx:112 · "Em 50 de cada 100 simulações, o resultado sai no P50 ou antes" fica também sob a tabela de quantidade (`T6-itens`), onde o P50 quer dizer "pelo menos tantos itens", e "ou antes" ali está errado; troque por uma frase que valha para as duas tabelas, por exemplo "Em 50 de cada 100 simulações, o prazo sai no P50 ou antes e a quantidade fica no P50 ou mais."
- A4 (bloqueante) web/src/features/complementares/notas.ts:130 · a mesma frase está no Como ler do T6, cujo `oQueE` diz "previsão de prazo ou de quantidade de itens"; use o mesmo texto corrigido do A3.

## Suíte na revalidação

O brief informa Vitest verde no commit (711 testes); não rerrodei. Não há teste novo nem guarda, então não há mutante a declarar. Carga de 1 minuto em 1,41 (`uptime` às 15:50).

## Revalidação seguinte

Na volta basta o delta de A3 e A4 (uma frase em `previsao.tsx` e outra em `complementares/notas.ts`).

## Revalidação (head 541c2ea)

Delta lido por `forge-check parecer delta docs/reviews/113-p50-regua.md`, intervalo `4f40cc6..541c2ea`, 2 arquivos no domínio: `complementares/notas.ts` e `complementares/previsao.tsx`, 3 linhas trocadas, só literal de texto; nenhuma guarda nem interpolação.

- **A3 resolvido.** `previsao.tsx:112` diz "Em 50 de cada 100 simulações, o prazo sai no P50 ou antes e a quantidade fica no P50 ou mais.", que vale para as duas tabelas do cartão (`T6-termino` e `T6-itens`) e concorda com `prev-itens-p50` ("pelo menos"). A quebra de linha dentro do `<Leia>` vira um espaço no JSX ("no P50 ou mais").
- **A4 resolvido.** `complementares/notas.ts:130` tem o mesmo texto do A3.
- `git grep "P50 ou antes"` em `web/src` e `e2e/tests` acha só essas duas linhas; nenhum teste fixa a frase antiga.

## Suíte na última revalidação

O brief informa o Vitest de complementares verde (422 testes); não rerrodei. Sem teste novo nem guarda, não há mutante a declarar. Carga de 1 minuto em 2,07 (`uptime` às 15:54). A suíte completa fica para o CI do PR.

Parecer: aprovado no head `541c2ea`. A1 a A4 resolvidos; nenhum recomendado aberto.
