---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/118-w2-f7-pacotes
commit: 4058683a77a5a7442fef732faaa11653a1e410f1
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Code review: W2-F7 parte 1 (pacotes 0.10.0, K-751, K-753, K-616) (E6.438, revalidações E6.457 e E6.468)

## Revalidação (E6.468): delta lido

Delta lido: `f36b718a..4058683a` (volta E6.467, commits `e9258155` e `4058683a`), só testes: 5 arquivos, 40 linhas a mais e 4 a menos, nenhum código de produção. A branch contém `gitlab-front/develop` (`1b5ea4d2`, `git merge-base --is-ancestor` ok depois do `git fetch gitlab-front`): nada a juntar.

- `vazio-nota-exclusao.test.tsx:78`: regex com o texto novo do S8 ("sem resposta à pergunta dos 90 dias"). `e2e/tests/complementares.spec.ts:326`: "com resposta à pergunta dos 90 dias", o mesmo texto de `sustentacao.tsx:111` (o e2e é playwright e não roda aqui, ordem do dono).
- `k753-campo-nao-informado.test.tsx`: caso novo com taxa publicada que afirma o resumo (`sustentacao.tsx:111`) e a legenda da tabela (`:141`) do S8.
- `k751-aviso-piso.test.tsx`: piso de 1 no singular ("1 pessoa") e a leitura "Sem limite de itens em progresso para esta equipe" com aviso e quebra por coluna.
- `complementares/ramos.test.tsx:360`: só o título do teste do S12.
- A6 cai: o teste do S8 passa e o e2e espera o texto que existe na tela.
- Grep dos textos removidos pelo delta inteiro da branch (`gitlab-front/develop..HEAD`, literais de string das linhas tiradas em `web/src` e `e2e`, 56 literais): nenhum texto de UX trocado segue em `web/src` nem `e2e`. Os 21 literais que ainda aparecem são caminhos vivos: "Sem limite definido para esta equipe" e "... todas as equipes do recorte" seguem como o ramo sem aviso do piso (`CartaoO1.tsx:54-55`, `diaria.test.tsx`); "Campo sem fonte" é o padrão de `CampoSemFonte` para E4 e S11; "Trabalho de produto" fica na paleta de tipos (`tema.ts:32`) e em comentário; `trabalho-produto` só no teste do link antigo; o resto são trechos genéricos (imports, `package.json`, hashes em comentário).

### Ferramentas (head 4058683a)

- vitest: `vazio-nota-exclusao`, `k753-campo-nao-informado`, `k751-aviso-piso` (3 arquivos, 37 ok); `complementares/ramos` (43 ok).
- `prettier --check` nos 5 arquivos do delta: "All matched files use Prettier code style!". `eslint --max-warnings 0` nos 4 de `web/src`: rc=0.

Branch `feature/118-w2-f7-pacotes` do repositório do front. 1.ª rodada (E6.438) sobre `874eb108`, reprovada por A1. Esta revalidação (E6.457) cobre o head `ec694bda` depois das voltas E6.446 (`deb1ed22`) e E6.453 (`ec694bda`). A branch contém a ponta atual de `gitlab-front/develop` (`1b5ea4d2`, `git merge-base --is-ancestor` ok depois do `git fetch gitlab-front`): nada a juntar. Sem pipeline no front: este parecer não afirma CI verde; vale a saída local abaixo, só teste leve (ordem do dono 12:15).

## Revalidação (E6.457): delta lido

Delta lido: `forge-check parecer delta docs/reviews/118-w2f7-parte1.md`, intervalo `874eb108..ec694bda` (o aviso sobre `1b5ea4d` vem de o comando olhar `origin/develop`; no front o remoto é `gitlab-front`, e `1b5ea4d2` é a ponta de `gitlab-front/develop`). Código de produção: 6 arquivos, 77 linhas a mais e 39 a menos (H1 dentro do teto).

- `codec.ts`: `idsTipo` passa a aceitar todos os ids de `opcoes.tipos`; `tipoPorId` troca o nome do tipo na URL pelo id da opção antes da validação; `tipoDoId` devolve o rótulo do tipo fixo ou o nome real. `tipo=trabalho-produto` cai em `invalidos`, e a URL só é corrigida com as opções carregadas (`useFiltros.ts:299`), então a leitura sem opções não apaga o link.
- `BarraFiltros.tsx`: a lista oferece todos os tipos de `opcoes.tipos`; `tiposDe` e `idDaOpcaoDoTipo` fazem a ida e a volta entre id da opção e nome do tipo. O chip e a URL usam o nome (`filtros-componentes.test.tsx`, "Xyz").
- `taticas.tsx` (T11): abas com todos os tipos de `opcoes.tipos`, rótulo `TIPO_POR_ID.get(id) ?? t.nome`; o clique grava o rótulo da aba. O antigo `?? v` (A2) saiu.
- `CartaoO1.tsx`, `notas.ts`, `sustentacao.tsx`: só textos da UX (O1 pela equipe; S8 e S12 com a pergunta dos 90 dias). O aviso do O1 continua só com nomes de equipe e o piso, sem pessoa nem ranking.
- Testes: `qa-f6-tipo-produto` e `k680-acessibilidade` deixam "Trabalho de produto" (passam a usar o link antigo e `habilitador`); o teste de opção estranha em `filtros-componentes` e em `taticas` agora afirma que ela aparece e filtra pelo nome; o e2e `intensivo-filtros` tira `trabalho-produto` da lista.
- A1 cai: os 7 testes que estavam vermelhos passam, e a perda da opção agora é o comportamento do contrato 0.10.0 (tipo pelo nome real), com o link antigo descartado e o aviso. A2 cai: o fallback novo `?? t.nome` tem teste (M13 morto).

## Ferramentas (head ec694bda)

- `tsc -b` em `web/`: rc=0.
- `eslint --max-warnings 0` nos 16 arquivos de `web/src` do delta: rc=0.
- `prettier --check` nos mesmos e em `e2e/tests/intensivo-filtros.spec.ts`: "All matched files use Prettier code style!".
- vitest, de 3 em 3 arquivos, dos arquivos que citam `trabalho-produto`, `TIPOS_FILTRO`, `TIPO_POR_ID` ou "Trabalho de produto" em `web/src` e `e2e` (grep), mais os do delta: `codec`, `qa-f6-tipo-produto`, `k680-acessibilidade` (39 ok); `filtros-componentes`, `complementares/taticas`, `tatico/ramos` (152 ok); `graficos`, `k753-campo-nao-informado`, `k751-aviso-piso` (36 ok); `complementares/ramos`, `estados`, `useFiltros` (232 ok). O e2e é playwright e não roda aqui (ordem do dono).

## Mutantes da revalidação (cópia em subpasta do scratchpad, `e6457/copia`)

- M9 T11 `idDaAba` `?? idDoTipo(nome)` → `?? ''`: vivo (ver A4).
- M10 T11 `onChange` sem o rótulo da aba: morto.
- M11 `codec` `tipoPorId` sempre devolve `p`: morto.
- M12 `codec` `tipoPorId` `?? v` → `?? ''`: morto.
- M13 T11 rótulo `?? t.nome` → `?? t.id`: morto.
- M14 `codec` `idsTipo` sem `toLowerCase`: vivo (ver A5).
- M15 `codec` `tipoDoId` sem o nome real: morto.
- M16 `BarraFiltros` `tiposDe` sem o nome real: morto.
- M17 `BarraFiltros` `idDaOpcaoDoTipo` só com `idDoTipo`: morto.
- M18 `CartaoO1` `SEM_LIMITE` ignorando o aviso: morto.

## 1.ª rodada (E6.438, head 874eb108)

### O que foi lido

- Pacotes (`a0631ba3`): pin exato `0.10.0` em contratos, metricas e mock; instalado `0.10.0` nos três. `TipoFiltro` virou `string` no contrato, e `idDoTipo` (`TIPO_ID[t] ?? t`) substitui `TIPO_ID[t]` em `filtrosParaQuery`, `BarraFiltros`, `codec`, `useFiltros` e `taticas`: para os sete tipos fixos o id é o mesmo de antes; para tipo com nome real cai no rótulo, onde antes saía `undefined`. Hashes do mock regravados com comentário de origem; extensões iguais.
- K-616 (`40ce2267`): `nucleoMock.ts` passa `mock.foraDoRecorteMock(dominio, coletas)` a `montarEstadoColeta` em vez do `null` fixo; o teste de paridade chama a mesma função, e o de contrato fixa BusinessMap `null` e Acelerato com `CHAMADOS_FORA_DO_RECORTE_MOCK`. Só mock: a fonte HTTP não muda.
- K-751 (`9135be33`): `CartaoO1.tsx:45-46` e `:75-79`. O aviso só aparece com `avisoPisoTime` presente e lista não vazia; o texto usa só os nomes de time e o piso vindos do contrato, com plural e `listaComE`. Regra inviolável de nada individual: o aviso não traz pessoa, contagem de pessoas por time nem ranking; diz só que o time está abaixo do piso. Atende a decisão do dono P-K621-1 = 1a (pedido 118, linha 555).
- K-753 (`4f1de7bf`): `CampoSemFonte` ganha `titulo` opcional (padrão "Campo sem fonte", os demais chamadores não mudam); `CartaoComplementar` repassa `avisoSemCampo`; S8 e S12 dizem "Campo sem resposta nesta janela" e que ninguém informou o campo. Como ler do S8 com a pergunta dos 90 dias; notas do S12 sem "Hoje só o volume por sistema". E4 e S11 seguem com "Campo sem fonte" (`estados.test.tsx`).
- Tamanho: 68 linhas a mais e 34 a menos de código de produção em 11 arquivos, fora testes (H1 dentro do teto); a troca de pacote e os três cartões são commits separados.

### Ferramentas (head 874eb108)

- `tsc -b`, `eslint --max-warnings 0` e `prettier --check` nos 18 arquivos do diff: verdes.
- vitest dos arquivos tocados: 9 arquivos, todos verdes.
- vitest fora do diff: `qa-f6-tipo-produto.test.tsx` 2 falhas e `k680-acessibilidade.test.tsx` 5 falhas, pelo `TIPOS_FILTRO` do contratos 0.10.0 sem "Trabalho de produto" (A1, resolvido na E6.446).

### Mutantes (`e6438/copia`)

- M1 a M7 (CartaoO1, listaComE, piso, S8, CartaoComplementar, S12, nucleoMock): mortos.
- M8 `taticas.tsx:258` `?? v` → `?? ''`: vivo (A2, resolvido na E6.453: a linha saiu e o fallback novo tem teste).

## Achados

- A3 (recomendado) web/src/data/http/contrato-0-6-0.test.ts:16 · O arquivo e os describe seguem com "0.6.0" e agora fixam o pin 0.10.0; renomear evita ler o teste como do contrato antigo.
- A4 (recomendado) web/src/features/complementares/taticas.tsx:252 · O fallback `?? idDoTipo(nome)` do T11 (tipo do filtro sem aba de mesmo nome) não tem teste: o mutante `?? ''` sobrevive em taticas.test.tsx e tatico/ramos.test.tsx.
- A5 (recomendado) web/src/features/filtros/codec.ts:154 · O `toLowerCase` dos ids de opcoes.tipos não tem teste: sem ele a suíte segue verde. Falta um caso com id de opção em maiúsculas, ou tirar a conversão se o id da API é sempre slug minúsculo.

## Veredito

Aprovado no head `4058683a` (E6.468): A6 caiu na volta E6.467; A3, A4 e A5 seguem recomendados e viram cartão depois do merge.

Veredito anterior (E6.457): reprovado no head `ec694bda` por A6 (texto do S8 em `vazio-nota-exclusao.test.tsx:78` e no e2e `complementares.spec.ts:326`). A1 e A2 caíram; os testes do filtro de tipo e os que citam os símbolos que mudaram passam, e os mutantes das guardas novas morrem, fora A4 e A5, que são recomendados e viram cartão depois do merge. A3 continua recomendado, da 1.ª rodada.

Correção desta revalidação: o commit `1e61d34d` gravou "aprovado"; o QA (E6.458, `e7ad8dcd`, bug `docs/qa/bugs/w2f7-1-testes-com-texto-antigo.md`) achou A6 em paralelo, e o review o reproduziu (`npx vitest run src/features/complementares/vazio-nota-exclusao.test.tsx`: 1 falha de 22, regex `/^Fora da conta: 2 incidentes sem resposta no campo/`). O grep deste review cobriu os símbolos do filtro de tipo, não os textos de UX que o delta trocou. Na volta: ajustar os dois testes ao texto novo; este review lê só o delta.
