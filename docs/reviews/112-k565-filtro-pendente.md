---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k565-filtro-pendente
commit: feda25cd3c0a85366bc34299a06bc613a798307a
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: busca pendente do filtro vale até a navegação (K-565; E1.290, revalidação E1.388)

- Branch `fix/112-k565-filtro-pendente`, base `develop` em `9084c835`, head `feda25cd`. Dois commits, 4 arquivos em `web/src/features/filtros/`. Classe N, defeito. Código do item: cerca de 60 linhas fora dos testes, dentro do teto H1.
- O relógio de 3 s sai da busca pendente: ela vale enquanto a URL renderizada for a de partida ou uma intermediária registrada, e some quando a renderizada a alcança, quando muda a rota, quando chega URL nunca registrada, ou depois de 20 leituras sem avanço. `VALIDADE_MS` fica só para o `FiltroMulti.tsx:339` (K-566).

## Revalidação (volta 1)

Delta lido por `forge-check parecer delta`: `d82ff3e3..feda25cd`, no domínio `buscaPendente.ts`, `buscaPendente.test.ts`, `useFiltros.ts` e `useFiltros.test.tsx` (+85 −10). O primeiro parecer (head `d82ff3e3`) reprovou pelo A1.

1. **A1 resolvido.** `informarRenderizada` (`buscaPendente.ts:61-75`) grava a URL renderizada e descarta a pendente quando a renderizada a alcança, muda de rota ou é uma URL nunca registrada. `useFiltros.ts:297-299` chama a função num efeito sobre `location.pathname` e `location.search`, então o descarte acontece no commit do render, e não na próxima ação. `buscaVigente` passou a delegar a ela (`buscaPendente.ts:79`), e as três saídas não foram duplicadas. Cenário do A1: B renderiza, o efeito descarta a pendente, o usuário aperta Voltar para A, e a próxima ação parte de A. As sondas S1 e S2 do primeiro parecer agora dão o esperado e viraram o teste `buscaPendente.test.ts:53`.
2. **Quem informa.** O efeito existe só no `useFiltros`. Os outros escritores (`useParametroLocal.ts:24`, `useVisaoOperacional.ts:38`) ficam em páginas que montam o `PainelPagina`, que chama `useFiltros` (`OperacionalPage`, `TaticoPage`, `EstrategicoPage`; a `VisaoSustentacao` fica dentro da `OperacionalPage`). Nenhuma página escreve URL sem o efeito montado. Os dois conjuntos do Resumo informam a mesma `location`, e a chamada é idempotente (`mudou` falso).
3. **A2 resolvido.** A contagem volta a zero quando a renderizada avança para uma intermediária (`buscaPendente.ts:74`, só com `mudou`). O comentário das linhas 11 a 16 descreve isso. Releituras da mesma URL não zeram a contagem, então a rede de segurança continua valendo.
4. **Guarda de rota testada.** O caso "troca de rota descarta a pendente" (`buscaPendente.test.ts:34`) lê antes de registrar, e agora mata o mutante sem a guarda de rota (M4). Esse era o A1 recomendado do parecer do front.
5. **Teste de hook do Voltar** (`useFiltros.test.tsx:278-297`): MemoryRouter real, `definir`, `navigate(-1)`, outro `definir`. O `setup.ts:30` limpa o estado do módulo em cada teste. Ele falha sem o efeito (M1) e prova o defeito pelo caminho que o usuário faz.
6. **Igual no front.** O delta K-565 dos dois repositórios (`9084c835..feda25cd` aqui e `84a4fcc..9d1057f2` no front) é idêntico linha a linha nos 4 arquivos (`diff` das linhas `+` e `−`). Correção ao brief: o `useFiltros.ts` inteiro **não** é idêntico. O front tem a cascata setor para equipe (110, E2.270), que não toca as linhas do K-565. `buscaPendente.ts` e os dois testes são iguais.
7. **Verificadores.** A suíte não foi rodada por mim (brief: carga); ela vale pelo CI do MR. Rodei `buscaPendente.test.ts` e `useFiltros.test.tsx` numa cópia por `git archive feda25cd` em `mktemp -d`, com 2 workers e carga de 1 minuto abaixo de 4: 36 de 36 verdes. Rodei os mutantes um por vez na mesma cópia (abaixo). `forge-check docs` na worktree: rc 0.
8. **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem a separação entre BusinessMap e Acelerato.
9. Nenhum achado novo na volta.

## Mutantes (cópia `git archive`, os 2 arquivos de teste)

- M1 sem a chamada no efeito (`useFiltros.ts:298`): morto, pelo teste de hook do Voltar.
- M2 sem `if (mudou) pendente.consultas = 0`: morto, pelo teste da contagem que recomeça.
- M3 `if (mudou)` trocado por `if (true)`: morto, por 2 testes (contagem e rede de segurança).
- M4 sem `pendente.pathname !== pathname`: morto, pelo teste da troca de rota.
- M5 sem `pendente.search === search`: vivo, e é equivalente. `registrarBusca` tira a própria pendente de `anteriores` (`buscaPendente.ts:45`), então `!anteriores.has(search)` já a descarta. Já estava assim no primeiro parecer.
- M6 sem `!pendente.anteriores.has(search)`: morto, pelo teste da URL nunca registrada.

## Achados

- A1 (bloqueante) web/src/features/filtros/buscaPendente.ts:55 · resolvido em `feda25cd` (conferências 1 e 5; M1).
- A2 (recomendado) web/src/features/filtros/buscaPendente.ts:61 · resolvido em `feda25cd` (conferência 3; M2, M3).
