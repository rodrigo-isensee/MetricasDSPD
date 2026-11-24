# K-533 F3 · Revisão de UX (nomes antes dos códigos)

Revisor: ux-designer · Etapa E1.296 · Branch `feature/ux-nomes-antes-de-codigos`.

## Limites desta revisão

- Sem Bash nesta sessão: não rodei teste, `uptime`, `forge-check` nem `git`. O `forge-check docs` fica para o Jarvis.
- A linha da F3 em `docs/ux/110-k074-k075-fatias.md` mora só em `origin/develop` do back (o arquivo não existe na worktree nem na árvore de trabalho do back) e eu não consegui lê-la sem `git show`. Revisei o código contra o enunciado do brief (nome antes do código; alerta do O1). Conferir a linha da F3 é pendência do Jarvis ou do tech-lead.
- Itens de acessibilidade abaixo são `lido` (pelo código); nada foi `medido`.

## Decisão 1: nome completo ou curto

**Recomendo o nome completo do catálogo ("Idade do trabalho em progresso (O2)"), sem campo de nome curto no catálogo.**

- Consistência: o mesmo texto já é o título do cartão e o rótulo nas Preferências; um segundo nome vira duas fontes de verdade para o mesmo termo.
- "Idade do trabalho" sozinho perde "em progresso", que diz de qual item se fala (o que ainda não terminou).
- Custo de largura baixo: o maior nome do catálogo tem cerca de 40 caracteres ("Capacidade por objetivo estratégico"). A faixa já quebra linha (`flex-wrap`, `max-w-full`, `min-w-0` em `FaixaAtencao.tsx:197-242`), então não corta nem rola.
- Revisitar só se a medição em 320 px mostrar quebra feia; aí o campo curto entra por decisão do dono (`R-DECISAO`), não por padrão.

## Decisão 2: novo alerta do O1

Texto atual (`web/src/features/visao-geral/textos.ts:52`): "Trabalho em andamento dentro do limite em só N de M dias úteis (meta: 90% dos dias)".
Aprovado com ajustes. Direção boa: troca "WIP" por linguagem simples, diz o que é medido, dá a meta e usa a unidade escrita ("dias úteis"). Cabe nele a regra de não mostrar percentual abaixo de 20 dias: "k de n" não é percentual.

## Achados

| Id  | Severidade | Onde                                                                                                        | Achado                                                                                                                                                                                                                              | Correção                                                                                                                                                                                                                                                                   |
| --- | ---------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | alto       | `textos.ts:52` x `catalogo-metricas.ts:28` e o link "Ver Trabalho em progresso e limite (O1)" no mesmo item | A frase diz "Trabalho em **andamento**" e o link logo ao lado, "Trabalho em **progresso**". Dois nomes para a mesma coisa na mesma linha; a pessoa pode achar que são duas métricas.                                                | Escolher uma palavra e usá-la nos dois lugares (alerta e catálogo). Se o dono preferir "andamento", renomear a entrada O1 do catálogo; se "progresso", trocar a frase. Decisão de vocabulário do dono; recomendo "progresso", que é o termo do catálogo, do O2 e da Ajuda. |
| A2  | médio      | `textos.ts:96` (indicador do cartão de nível)                                                               | O mesmo O1 aparece como "WIP dentro do limite em 3% dos dias (O1)": sigla em inglês, código depois do texto e unidade "dias" (não "dias úteis"). Contradiz o alerta novo e a regra de nome antes do código.                         | Alinhar ao alerta: "Trabalho em progresso dentro do limite em 3% dos dias úteis (O1)". Mesma revisão vale para os demais indicadores que ainda terminam em código solto.                                                                                                   |
| A3  | médio      | `FaixaAtencao.tsx:26-30` + `catalogo-metricas.ts:47`                                                        | Para o cartão de bloqueados o código do catálogo é `BLOQUEADOS`, então o rótulo vira "Ver Bloqueados agora (BLOQUEADOS)" e "Mostrar Bloqueados agora (BLOQUEADOS) nesta visita": repetição e identificador interno exposto.         | Em `nomeComCodigo`, omitir o código quando ele não é um código curto (por exemplo, quando é igual ao nome em maiúsculas ou não casa `^[A-Z]{1,2}\d+$`/`EI`). Cobrir com teste.                                                                                             |
| A4  | baixo      | `textos.ts:52`                                                                                              | "(meta: 90% dos dias)" usa "dias" e o numerador usa "dias úteis". A meta está digitada no texto e também em `catalogo-metricas.ts:33` ("90% dos dias"): duas fontes.                                                                | Dizer "meta: 90% dos dias úteis" e ler o percentual da mesma fonte da meta, não de uma constante digitada no texto.                                                                                                                                                        |
| A5  | baixo      | `textos.ts:43-44,52`                                                                                        | Sem denominador (`a.de === null`) a frase vira "só 3 dias úteis", que se lê como "3 dias no total". Com `de = 1`, "1 de 1 dias úteis" erra a concordância.                                                                          | Sem `de`, usar "só 3 dias úteis dentro do limite" ou não emitir o alerta; com `de = 1`, "dia útil" (singular). Basta um teste por caso.                                                                                                                                    |
| A6  | baixo      | `FaixaAtencao.tsx:229-232`                                                                                  | Cada item repete o nome da métrica: frase do alerta + link "Ver {nome} ({código})". Em telas estreitas a pílula fica longa (frase + nome completo). Aceitável com o nome completo, porém é o ponto a observar na medição em 320 px. | Nenhuma agora; se a medição em 320 px mostrar rolagem horizontal, aí sim o nome curto (ver Decisão 1).                                                                                                                                                                     |

## Verificações positivas (`lido`)

- Ordem nome antes do código aplicada de forma única em `nomeComCodigo` (`termos.ts:40`) e reaproveitada por faixa, avisos de critério, "Mostrar todas", painel de Preferências e provedores; sem nome conhecido cai no código (sem "undefined").
- A faixa mantém ícone + texto (não depende só de cor), alvo de toque `alvo` e `min-h-11` em ponteiro grosso no botão "Mostrar" (WCAG 2.5.8).
- O link e o botão "Mostrar ... nesta visita" nomeiam a métrica afetada, o que ajuda leitor de tela a distinguir vários itens iguais.
- "Espera invisível · Operacional/Tático/Estratégico/Sustentação" têm todas o código `EI`; o nome as distingue, então a regra nome antes do código é o que as torna distinguíveis (reforça a decisão 1).

## Revalidação (E1.374, sobre o último commit da branch)

Sem Bash nesta sessão também: não rodei `uptime`, teste, `git` nem `forge-check`. Tudo abaixo é `lido` (código e testes), nada `medido`. Não pude confirmar o sha do último commit (20aa8d26 vem do brief).

| Id                                    | Estado                     | Evidência (`lido`)                                                                                                                                                               |
| ------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1 (andamento x progresso, alerta O1) | resolvido (decisão 11a)    | `textos.ts:52` e `textos.ts:96` dizem "Trabalho em progresso"; sem "WIP" nem "andamento" nos textos de `features/visao-geral` (Grep). `ramos.test.tsx:30` cobre a frase nova.    |
| A2 (indicador do cartão de nível)     | resolvido                  | `textos.ts:96`: "Trabalho em progresso dentro do limite em N% dos dias úteis (O1)"; sigla WIP e "dias" soltos saíram. Código ainda depois do nome, como pede a regra.            |
| A3 (BLOQUEADOS como nome)             | resolvido                  | `termos.ts:43` só acrescenta o código se casa `^[A-Z]{1,2}\d*$`; BLOQUEADOS fica fora. `componentes.test.tsx:628` espera o link "Ver Bloqueados agora" terminando no nome (`$`). |
| A4 (meta "dias úteis")                | parcial                    | O texto já diz "90% dos dias úteis"; a meta segue digitada no texto (duas fontes com o catálogo). Baixo, sem mudança de gravidade.                                               |
| A5 (sem denominador; "1 de 1 dias")   | aberto                     | `kde` (`textos.ts:43-44`) inalterado. Baixo.                                                                                                                                     |
| A6 (largura em 320 px)                | aberto, depende de medição | Nada medido.                                                                                                                                                                     |

Piora: nenhuma encontrada. Observações novas, baixas: (a) a regex aceita também letras soltas sem dígito (ex.: "EI"), o que é desejado para o código EI; códigos como `EI-FL1` caem fora e aparecem só pelo nome, o que condiz com o objetivo; (b) conferir se algum teste cobre `nomeComCodigo('X','BLOQUEADOS')` direto, hoje a cobertura vista é só pelo link da faixa.

Conclusão: A1, A2 e A3 resolvidos; A4 a A6 baixos, sem bloqueio.

## Pendências para o Jarvis

1. Rodar `forge-check docs` na worktree (não tive Bash).
2. Conferir a linha da F3 em `docs/ux/110-k074-k075-fatias.md` (`git show origin/develop:...`) contra este parecer.
3. Medir 320 px e contraste (QA, `@axe`); nada aqui é `medido`.
