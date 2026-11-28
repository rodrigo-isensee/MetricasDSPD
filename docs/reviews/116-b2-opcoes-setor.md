---
tipo: review
contrato: 1
pedido: 116-setor-no-acelerato
branch: feature/116-b2-opcoes-setor
commit: b9d9a46048399a1ab7a77d5ec1dd2535152a25d4
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-26
---

# Code review do B2 do pedido 116 (opções da Sustentação com `setores` e `setorId`), rodada 2 (E2.10), sobre a rodada 1 (E2.7)

Escopo: `git diff ad86649a..4e1f3984`, ou seja, só o commit do B2. O merge da B1 já foi revisado em `docs/reviews/116-setor-no-acelerato.md`. São 9 arquivos, dos quais 6 contam. A especificação é o lote B2 de `docs/architecture/116-setor-no-acelerato.md` (§2 "Ligação com o chamado", §3 Contrato, §4 B2), com as decisões do dono P-116-1 = 4a e P-116-3 = 5a.

## Parecer (rodada 1, sobre 4e1f3984)
**Reprovado pelo A1.** A equipe do chamado é ligada ao setor pelo nome exato. O desenho manda ligar por `slug` igual a `slug`, o mesmo id que o filtro de equipe e a biblioteca usam. Uma diferença só de caixa ou de acento entre o nome gravado no chamado e o rótulo do arquivo deixa a equipe sem `setorId`. Pela P-116-3, ela some quando um setor está escolhido, e a sonda S1 prova isso. A correção é de 2 linhas mais 1 teste. Na volta, leio só o delta.

## O que foi conferido e está certo
- **Contrato compatível:** `setores` e `equipes[].setorId` são opcionais no esquema (`referencia.ts:31-34`), na interface (`filtros.ts:87-91`) e no `openapi.json`. O esquema continua estrito: setor com chave a mais e `setorId` vazio são recusados (teste novo). A resposta sem mapa é igual à de hoje: sem `setores` e sem chave `setorId`. A leitura derivada (`leitura.test.ts:71`, `paraLeitura`) cobre a forma nova, e os 451 testes dos contratos passaram.
- **Teste antigo removido (`referencia.test.ts:43-51`, no pai):** ele exigia que a Sustentação recusasse `setores`. A remoção inverte o sentido por ordem do dono (K-664, E1), e o desenho a previa (§3, tabela do contrato). Não afrouxa nada além disso: o teste novo confere que o campo é aceito, que continua estrito e que a resposta antiga segue válida. Os mutantes M11 (`setores` obrigatório) e M12 (`equipes` sem `setorId`) morrem.
- **Fontes separadas:** `lerSetoresAC` lê só `${S.ac}.ref_dominio`. Nenhum `S.bm`, `setor_quadro` ou dicionário do BusinessMap entra. O teste confere que o domínio `businessmap` não consulta `setor_equipe`. A lista fechada usada é a `SETORES_SUSTENTACAO` do próprio Acelerato.
- **Pessoa e grants:** a consulta lê só `codigo` e `rotulo` de `ref_dominio`, sem coluna de pessoa e sem grant novo. O aviso cita só os códigos, e o teste confere que nenhum rótulo aparece nele.
- **Comportamento do desenho:** os setores vêm em ordem alfabética (`localeCompare` pt-BR) e só aparecem quando têm equipe presente. A equipe sem setor vem sem `setorId`. O par fora da lista fechada é descartado. Cada um desses pontos tem teste.
- **Teto (H1):** cerca de 37 linhas de produção contra o teto de 70 do lote, e 6 de 7 arquivos da lista fechada (o `package.json` não foi tocado, ver A5). Um comportamento só.
- **Commit:** um só, em Conventional Commits em português.

## Verificação
- `vitest run tests/opcoes tests/referencia --maxWorkers=1` em `server/`: 56 passaram e 28 foram pulados (os `.pg`, sem `PG_TESTE_URL`).
- `vitest run --maxWorkers=1` em `packages/contratos`: 16 arquivos e 451 testes passaram.
- `tsc --noEmit` em `server` e em `packages/contratos`: rc 0. `eslint` nos `.ts` do diff (em `server/` e na raiz): sem saída. `pnpm run docs:check`: `ok (2255 páginas Markdown, 71 métricas, 2 eventos)`.
- Mutantes rodados numa cópia própria (`src`, `tests` e `docs/architecture/fontes`), com os testes de opções e de referência:
  - M1, `SETORES_SUSTENTACAO.includes` → `true` (`repositorio.ts:106`): morto.
  - M5, sem `s.vigente_ate IS NULL` (`:104`): morto.
  - M7, filtro `typeof` → `true` (`:105`): morto.
  - M9, `setores` sempre presente (`servico.ts:47`): morto.
  - M11 e M12 (contrato): mortos.
  - M2, sem `rotuloDeSetorSeguro` (`:106`): **vivo**, ver A3.
  - M3, `if (fora.length > 0)` → `if (true)` (`:108`): **vivo**, ver A2.
  - M4, sem `e.vigente_ate IS NULL` no JOIN (`:103`): **vivo**, ver A4.
  - M6, sem `trim()` (`:106`): **vivo**, ver A4.
  - M8, sem `slug(setor) === ''` (`servico.ts:80`): vivo, mas equivalente (todo nome da lista fechada tem slug não vazio).
  - M10, `setorId` sempre como chave (`servico.ts:46`): vivo, mas equivalente no fio (`JSON` descarta `undefined`).
- CI da rodada 1: pendente. A branch não estava no remoto e não havia MR.

### Achados da rodada 1 (lista integral; o estado atual está em `## Achados`)
- A1 (bloqueante, resolvido na rodada 2): `servico.ts:76` usava como chave do mapa o rótulo exato, e `:79` buscava pelo nome exato. O desenho §2 manda comparar por `slug` dos dois lados.
- A2 (recomendado, resolvido): nenhum teste conferia a ausência de aviso (M3 vivo).
- A4 (recomendado, resolvido no teste): faltava teste para `e.vigente_ate IS NULL` (M4) e para o `trim()` (M6).
- A6 (recomendado, resolvido): textos de `docs/api/metricas.md:94` e de `referencia.ts:6`.
- A3, A5 e A7: seguem, listados em `## Achados`.
- Sonda S1 da rodada 1: chamado com a equipe `SSSC Totvs` e par `SSSC TOTVS` → `Sistemas Corporativos`. Esperado: `setorId` igual a `sistemas-corporativos` e 1 setor. Obtido: equipe sem `setorId` e sem `setores`. Na rodada 2, o teste S1 repete a sonda e dá o esperado.

## Rodada 2 (E2.10): revalidação pelo delta
Delta lido: `forge-check parecer delta docs/reviews/116-b2-opcoes-setor.md`, intervalo `4e1f3984..b9d9a460` (commit `b9d9a4604`, 6 arquivos, +34 -5). Nada fora dele foi relido.

**Parecer da rodada 2: aprovado.** O A1, único bloqueante, foi corrigido. O A2, o A4 e o A6 também foram resolvidos. O A3, o A5 e o A7 seguem como recomendados e viram cartão depois do merge. O merge ainda depende do CI verde no MR (ver a linha `ci:` abaixo).

- **A1 resolvido** (`servico.ts:76` e `:79`): agora o mapa usa `slug(x.equipe)` como chave e a busca usa `slug(nome)`, como manda o desenho §2. O teste novo "S1" (`opcoes-recorte.test.ts`) repete a sonda. Resultado no head: a equipe vem como `{ id: 'sssc-totvs', nome: 'SSSC Totvs', setorId: 'sistemas-corporativos' }`, com 1 setor. Mutantes M13 (chave do mapa sem `slug`) e M14 (busca sem `slug`): os dois morrem, cada um com 3 testes falhando, entre eles o S1.
- **A2 resolvido** (`repositorio.ts:108`): o teste "sem par recusado, nenhum aviso é emitido" exige a lista de avisos vazia. M3 (`if (fora.length > 0)` trocado por `if (true)`) agora morre por esse teste.
- **A4 resolvido no teste, falta rodar no PostgreSQL** (`repositorio.ts:103` e `:106`): o caso novo em `opcoes-recorte.pg.test.ts` exige exatamente `[{ equipe: 'SSSC Nova', setor: 'Plataformas' }]` e nenhum aviso. Os dados do caso são:
  - a equipe `v`, com uma linha encerrada e uma vigente;
  - o setor `' Plataformas '`, com espaços nas pontas;
  - a equipe `w`, só com a linha encerrada, mas com setor vigente.

  Pela leitura, os dois mutantes morrem: M4 (sem `e.vigente_ate IS NULL`) traria também `SSSC Velha` e `SSSC Fechada`, e M6 (sem `trim`) descartaria o par e emitiria aviso. Aqui o `.pg` é pulado porque falta `PG_TESTE_URL`. Pelo brief, o assistente roda esse teste e guarda a evidência.
- **A6 resolvido**: `docs/api/metricas.md:94` agora diz "`setores` no BusinessMap e na Sustentação", e o comentário de `opcaoEquipe` (`referencia.ts:6`) passou a "Equipe (fluxo ou Sustentação)". Em `opcoes-setores.test.ts`, o teste foi renomeado para "sem mapa do Acelerato, a Sustentação não ganha setores", e a asserção continua a mesma.
- **Teto (H1):** a volta muda 2 linhas de produção e mantém um comportamento só.
- **Commit:** um só, `fix(server): ...`, em Conventional Commits em português.

### Verificação da rodada 2
- `vitest run tests/opcoes tests/referencia --maxWorkers=1` em `server/` no head `b9d9a460`: 4 arquivos passaram e 4 foram pulados; 58 testes passaram e 29 foram pulados (os `.pg`).
- Mutantes rodados numa cópia própria (scratchpad), com esses mesmos testes: M13, M14 e M3 morreram. O sed do M3 mudou também o `if` igual do BusinessMap, mas o teste novo da Sustentação falhou por conta própria.
- `tsc --noEmit` em `server/`: rc 0. `eslint` nos 4 arquivos de `server/` do diff: rc 0, sem saída.
- ci: pendente. Daqui, o `git ls-remote` foi recusado (chave SSH no sandbox), e `glab mr list --source-branch feature/116-b2-opcoes-setor` respondeu "No open merge requests". A linha `- ci: <sha40> verde` entra neste parecer depois do pipeline do MR (PARECER-LE-O-CI), e o `forge-check pr` recusa o merge sem ela.

## Achados
- A3 (recomendado) server/src/modulos/referencia/repositorio.ts:106 · `&& rotuloDeSetorSeguro(x.setor)` nunca decide, porque a lista fechada exata já recusa (M2 vivo). É a mesma classe do A2 do B1: remova ou comente por que fica como defesa.
- A5 (recomendado) packages/contratos/package.json:3 · o B2 do desenho publica `contratos` com versão menor nova, e o diff fica em 0.7.0. Pela versão única (ADR 0034, item 4), suba os três pacotes ou registre no MR que a subida vai com o B3a, antes de qualquer publicação.
- A7 (recomendado) server/src/modulos/referencia/servico.ts:79 · o desenho (§2 e o aviso estruturado da §3) pede aviso, só com o slug, para a equipe presente sem setor por nome divergente. Hoje ela fica sem setor em silêncio. O critério do aviso não pode disparar para as 6 equipes que ficaram sem setor por decisão (P-116-2): combine-o com o arquiteto.
