---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.367
agente: ux-designer
---

# E2.367 (pedido 110): texto do cartão O22 com dado real e nota de fora do cálculo

Base (`lido`, nada medido): cartão atual em `web/src/features/complementares/operacionais.tsx` (`leituraO22`, `CartaoO22`) e `content/catalogo-metricas.ts`/`notas.ts` na worktree `front-termos`; contrato e plano na worktree `o22-b7c` (`docs/contratos/metricas/O22.md`, `docs/architecture/features/105-o22-primeiro-toque.md`); regras de redação de `docs/ux/110-resumo-linguagem-simples.md` (seção 2, vale inteira: frase de gestor, sem sigla, sem código visível, sujeito é o pedido, nunca pessoa). Decisões do dono aplicadas: card encerrado com uma atualização só fica fora do cálculo e contado na nota (P2 A); Bug interno fora (P4 A); sem jargão ("mediana de restauração" e "em calibração" rejeitados). Só texto e critérios: nenhum cálculo, regra ou layout muda.

## 1. O que o dado real muda no cartão atual

| # | Achado | Efeito |
|---|---|---|
| D1 | O texto atual diz "Só o comentário conta como reação; mudar de coluna ou atribuir não conta". A regra real (pedido 105, dono, 2026-11-16) é: conta a primeira atualização de pessoa (mover, editar ou comentar), depois da criação; comentário de pessoa de fora não conta. | O texto "Leia" fica errado e precisa ser trocado. |
| D2 | O título "Primeiro toque" e as frases "tocados", "toque", "reação" não são linguagem de gestor. | Trocar por "atualização" (palavra que o próprio quadro usa). |
| D3 | "P50 · P85 · P95" aparece solto acima do histograma. | Trocar por frase (regra 3 do Resumo). |
| D4 | `foraDoCalculo` é um número só para o cartão (não vem por tipo). | A nota fica no cartão, fora da aba de tipo, para não parecer que é do tipo escolhido. |
| D5 | Antes da carga do histórico, `porTipo` vem vazio e o código faz `if (!b \|\| !atual) return null`: o cartão fica em branco, sem explicação. | Estado novo na seção 5 (achado de implementação, A1 abaixo). |

## 2. Texto do cartão (com dado)

Convenção: `{tipo}`, `{J}` (= `textoJanela(JANELA_PERCENTIS_PADRAO)`, "12 semanas"), `{n}` e os números vêm dos dados, nunca digitados.

| Campo | Atual | Novo |
|---|---|---|
| Título | Primeiro toque | Tempo até a primeira atualização do pedido |
| Pergunta (catálogo) | Quanto tempo um pedido fica sem nenhuma reação nossa? | Quanto tempo um pedido espera até alguém atualizá-lo pela primeira vez? |
| Frase de leitura (acima do gráfico) | Metade dos pedidos de {tipo} recebe a primeira reação em até X; 85% em até Y. | Em {tipo}, metade dos pedidos teve a primeira atualização em até {p50 dias úteis}; 85 de cada 100, em até {p85 dias úteis}. |
| Faixa de números | P50 {a} · P85 {b} · P95 {c} dias úteis | Tempo típico: {a} · Prazo seguro: {b} · Casos mais demorados: {c} (dias úteis). Cada rótulo com a dica de `termos.ts` (`p50`, `p85`, `p95`; sem texto à mão). |
| Leitura: bom ou ruim | não existe | Quanto menor, melhor: pedido atualizado cedo é pedido que não ficou esquecido. Não há meta de prazo: serve para ver se o tempo está subindo. |
| Título do gráfico | Pedidos de {tipo} por tempo até a primeira reação | Quantos pedidos de {tipo} tiveram a primeira atualização em cada faixa de dias úteis |
| Base | (padrão do cartão) | Calculado com {n} pedidos de {tipo} que já tiveram a primeira atualização nas últimas {J}. |
| Bloco "Ainda sem toque" (título) | Ainda sem toque | Ainda sem nenhuma atualização |
| Bloco, texto | {k} pedidos abertos sem nenhuma reação; o mais antigo espera há {d} | {k} pedidos abertos ainda sem nenhuma atualização; o mais antigo espera há {d dias úteis}. (k=1: "1 pedido aberto ainda sem nenhuma atualização") |
| Bloco, leitura | não existe | Estes pedidos não entram no cálculo acima: o tempo deles ainda está correndo. |
| Poucos pedidos (n < 20 no tipo) | Em {tipo}, só {n} pedidos foram tocados: o tempo até a primeira reação não é publicado. | Em {tipo}, só {n} pedidos tiveram a primeira atualização (o mínimo é {20, do parâmetro único}). Por isso não mostramos o tempo, para não induzir a uma conclusão frágil. (n=1: "só 1 pedido teve") |
| Nota "Leia" | Só o comentário conta como reação; mudar de coluna ou atribuir não conta. O cartão guarda o instante, nunca quem comentou nem o texto. | Conta como atualização a primeira vez que uma pessoa move, edita ou comenta o pedido depois de criado. Atualização feita por pessoa de fora da equipe não conta. Bug interno não entra neste cartão. Guardamos só a data e a hora da atualização, nunca quem fez nem o texto. |
| Leia junto | O9, O10 (por código) | Mantém o mecanismo `LeiaJunto`; o texto visível nomeia o destino, não o código. |

Dicas de termos: `p50` ("Tempo típico"), `p85` ("Prazo seguro") e `p95` já seguem a revisão do E2.354/110-percentis-autoexplicativos; o termo novo `atualizacao-pedido` fica em `termos.ts` (seção 6).

## 3. Nota de fora do cálculo (em linguagem simples)

Dado: `foraDoCalculo { leituraIncompleta, origemPendente }`, dois inteiros; soma `t = leituraIncompleta + origemPendente`. Aparece abaixo do gráfico, ao lado do bloco "Ainda sem nenhuma atualização", uma vez por cartão (não por tipo), como texto corrido, sem depender de cor.

| Situação | Texto |
|---|---|
| t = 0 | (a nota não aparece; nenhum "0 pedidos fora") |
| Os dois > 0 | **Ficaram de fora desta conta {t} pedidos**, porque ainda não dá para saber quando foram atualizados pela primeira vez: {a} porque não conseguimos ler o histórico completo deles e {b} porque têm só uma atualização registrada e ainda não dá para saber se foi feita por uma pessoa. Eles não contam como "sem atualização". |
| Só leituraIncompleta > 0 (a = t) | **Ficou de fora desta conta 1 pedido** / **Ficaram de fora desta conta {a} pedidos**, porque não conseguimos ler o histórico completo deles. Eles não contam como "sem atualização". |
| Só origemPendente > 0 (b = t) | **Ficou de fora desta conta 1 pedido** / **Ficaram de fora desta conta {b} pedidos**, porque têm só uma atualização registrada e ainda não dá para saber se foi feita por uma pessoa. Eles não contam como "sem atualização". |

Concordância: singular em t = 1 ("Ficou de fora ... 1 pedido ... porque tem só uma atualização"); plural nos demais; os verbos do trecho "porque" acompanham o número. Palavras proibidas na nota: "autor", "revisão", "leitura incompleta", "origem pendente", "censo", "toque". Nenhum nome, id ou lista de pedidos: só contagem (nada de pessoa na superfície, CA-12).

Leitura da nota (uma frase, abaixo): "Isso não muda os números acima; só mostra quantos pedidos não puderam entrar neles." Sem cor de alerta: é informação, não falha.

## 4. Leitura do número (bom ou ruim)

O O22 tem ordem neutra e "Sem meta numérica" (contrato e catálogo). Portanto o cartão não mostra selo "Dentro/Fora da meta". Diz em texto: "Quanto menor, melhor" e "Não há meta de prazo". O "mais antigo espera há N dias úteis" é só retrato de hoje, sem cobrança. Nenhuma comparação entre tipos além da escolha de um tipo por vez, nenhuma entre times ou pessoas.

## 5. Estado antes da primeira carga do histórico (O22 real com 0 tocados)

Quando o O22 passa a vir do dado real (versão 0.5.0) e o histórico ainda não foi carregado, o contrato devolve `base.n = 0`, `porTipo = []`, `foraDoCalculo = {0, 0}` (exemplo do contrato). Isso significa "ainda não medimos", nunca "ninguém foi atualizado" e nunca "tempo zero".

Texto do estado (no lugar do seletor de tipo, do gráfico e dos blocos):

- Título do estado: "Ainda não há dados para este número"
- Corpo: "O histórico de atualizações dos pedidos ainda está sendo carregado. Quando terminar, o tempo até a primeira atualização aparece aqui. Até lá, este cartão não mostra tempo nem contagem, para não passar uma ideia errada."
- Sem nenhum "0 pedidos", "0 dias", percentil, histograma, nota de fora do cálculo nem bloco "Ainda sem nenhuma atualização".
- Padrão do cartão: usa o estado "vazio" do `CartaoComplementar` com este texto; não é erro (sem botão "Tentar de novo") e a base do cartão fica oculta.

Diferença para "poucos pedidos": com `porTipo` preenchido e tipo com n < 20, vale a frase de poucos pedidos (seção 2). Com `porTipo` vazio, vale este estado. Períodos filtrados sem nenhum pedido (por exemplo um sistema sem dados) usam a frase: "Nenhum pedido neste filtro tem a primeira atualização no período. Tente ampliar o período."

Achado de implementação (A1, recomendado): `CartaoO22` hoje devolve `null` quando `porTipo` está vazio, e o cartão fica em branco. Precisa do estado acima; está coberto por CA-8.

## 6. Termo novo (`content/termos.ts`)

| id | rotulo | curto |
|---|---|---|
| `atualizacao-pedido` | Atualização do pedido | Quando uma pessoa move, edita ou comenta o pedido depois de criado. Comentário de pessoa de fora da equipe e mudança feita por sistema não contam. |

(Hipótese H-1: "pessoa de fora da equipe" traduz "comentário externo" do plano; confirmar com o dono. Sem confirmação, a dica diz só "comentário externo não conta".)

## 7. Perguntas ao dono (uma por vez, R-DECISAO)

- P-1 (produto) Trocar o título "Primeiro toque" por "Tempo até a primeira atualização do pedido" no cartão e no catálogo? Recomendação: sim, pelo mesmo motivo do Resumo (jargão que o dono rejeitou). Alternativa: manter "Primeiro toque" com dica. Não bloqueia: o react-frontend segue com a recomendação.
- P-2 (produto) A nota de fora do cálculo é um total do filtro atual (todos os tipos) e não troca ao escolher o tipo; está bom ou o gestor espera a nota por tipo? Recomendação: total, porque o contrato só devolve o total. Se quiser por tipo, é mudança de contrato do back.

## 8. Critérios de aceite (EARS)

- `CA-1` QUANDO o O22 é exibido com dado real e `t > 0` O SISTEMA DEVE mostrar a nota de fora do cálculo da seção 3 com as contagens `leituraIncompleta` e `origemPendente`, escrita no singular quando o total é 1 e no plural nos demais.
- `CA-2` QUANDO `foraDoCalculo` é `{0, 0}` O SISTEMA DEVE não exibir a nota de fora do cálculo nem a expressão "0 pedidos fora".
- `CA-3` QUANDO só uma das contagens é maior que zero O SISTEMA DEVE citar só o motivo dela, sem mencionar o motivo que tem zero.
- `CA-4` O SISTEMA DEVE não exibir nenhuma destas expressões no texto visível do cartão O22: "autor", "revisão", "leitura incompleta", "origem pendente", "toque", "tocado", "P50", "P85", "P95", "O22" (teste de componente com varredura do texto renderizado; o código fica só em `data-testid`).
- `CA-5` QUANDO o tipo escolhido tem o resultado publicado O SISTEMA DEVE mostrar a frase de leitura da seção 2 com p50 e p85 em dias úteis, a linha "Quanto menor, melhor" e "Não há meta de prazo", em texto e sem selo de meta.
- `CA-6` SE o tipo escolhido tem menos de 20 pedidos com primeira atualização ENTÃO O SISTEMA DEVE exibir a frase de poucos pedidos com o n real e o mínimo vindo do parâmetro único, sem percentil, faixa nem histograma, e DEVE manter a nota de fora do cálculo e o bloco "Ainda sem nenhuma atualização".
- `CA-7` QUANDO o cartão exibe a base O SISTEMA DEVE usar "Calculado com {n} pedidos de {tipo} ... nas últimas {J}", com {J} vindo de `textoJanela(JANELA_PERCENTIS_PADRAO)`.
- `CA-8` QUANDO `porTipo` vem vazio (histórico ainda não carregado, `base.n = 0`) O SISTEMA DEVE exibir o estado da seção 5 em vez de um cartão em branco, sem seletor de tipo, sem gráfico, sem "0 pedidos" e sem a nota de fora do cálculo.
- `CA-9` QUANDO o estado da seção 5 é exibido O SISTEMA DEVE usá-lo como estado vazio informativo, sem botão "Tentar de novo" e sem anúncio de erro.
- `CA-10` QUANDO o bloco "Ainda sem nenhuma atualização" é exibido O SISTEMA DEVE mostrar a contagem e, se houver, o tempo do mais antigo em dias úteis, mais a frase "não entram no cálculo acima", e DEVE concordar no singular com 1 pedido.
- `CA-11` QUANDO a pessoa lê o cartão com leitor de tela O SISTEMA DEVE anunciar título, frase de leitura e nota de fora do cálculo como texto na ordem visual, sem depender de cor; o contraste do texto DEVE ser de pelo menos 4,5:1 e as linhas DEVEM quebrar sem rolagem horizontal em 360 px (QA mede com `@axe`).
- `CA-12` O SISTEMA DEVE não exibir nenhum nome, id de usuário, texto de comentário, lista de pedidos por pessoa nem comparação entre times no cartão; a nota mostra só contagens.
- `CA-13` QUANDO o filtro de tipo troca O SISTEMA DEVE manter a mesma nota de fora do cálculo (total do filtro atual) e DEVE trocar só a frase, a faixa, o gráfico e o bloco "Ainda sem nenhuma atualização" do tipo escolhido.
- `CA-14` O SISTEMA DEVE ler o texto do termo `atualizacao-pedido` de `termos.ts`, e a verificação estática DEVE falhar se ele aparecer escrito à mão no componente.
- `CA-15` QUANDO a nota "Leia" é exibida O SISTEMA DEVE dizer que conta a primeira atualização de pessoa (mover, editar ou comentar), que comentário de pessoa de fora não conta e que Bug interno não entra, em lugar do texto antigo "só o comentário conta".

Rastreabilidade: cada `CA-n` vira ao menos um teste com o identificador no nome; os testes atuais do O22 (`operacionais.test.tsx`, `secao.test.tsx`, `estados.test.tsx`, `nucleoMock.paridade.test.ts`) que fixam o texto antigo ou a ausência de `foraDoCalculo` mudam junto (efeito esperado, não regressão); o mock `nucleoMock.ts` precisa de `foraDoCalculo` para a paridade com o contrato.

## 9. Fora do escopo

Cálculo, janela, mínimo de 20, ordem do cartão no painel, layout geral, textos dos outros cartões, Ajuda (o glossário atualiza pela fonte única).

## 10. Estado

Proposta de texto e critérios. Sem validação do dono: estado "aguardando o usuário". Hipóteses: H-1 (tradução de "comentário externo") e P-1/P-2 acima. Tudo `lido`; nada medido.
