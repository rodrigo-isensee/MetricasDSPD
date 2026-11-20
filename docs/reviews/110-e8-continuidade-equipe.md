---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-e8-equipe-apontamento
commit: 4ce4a45097559626074a8f82262517e5489c8d19
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: E8 A1, a equipe do fluxo segue para o Apontamento e volta (E2.371)

Intervalo `ec2196a6..5e6cb512` do repositório do front (1 commit, `5e6cb51` `feat(110): equipe do fluxo segue para o Apontamento e volta (E8 A1)`, 7 arquivos, +300 −23). Lido só com `git diff`, `git log` e `git rev-parse`, contra a seção 2 da UX (`docs/ux/110-e8-equipe-visao-geral-apontamento.md`, CA-110-E8-17 a 24) e a seção 5 da arquitetura (`docs/architecture/110-e8-visao-geral-por-fonte.md`), as duas no repositório principal. Para a origem de `opcoes.equipes` li `server/src/modulos/apontamento/servico.ts` da `develop` do repositório principal (só leitura).

Ferramentas citadas, sem refazer (o brief manda não rodar teste): provas do autor no histórico do pedido (E2.369): continuidade 8, filtro-setor 10, barra-e-ramos 28, rota 1, apontamento 62, visoes 19; `tsc` e `eslint` rc 0. O repositório do front não tem CI com jobs (parecer `110-front-k424.md`): não há CI de head para citar.

## O que conferi

- **Só a equipe atravessa (CA-17, 18, 21).** `OperacionalPage.tsx` monta a URL do Apontamento só com `equipe` da memória do fluxo. `ApontamentoPage.tsx` volta ao fluxo com uma `URLSearchParams` nova que recebe só `equipe`. Projeto, tipo, subgrupo, subtarefa, qualidade, período e ordem não seguem.
- **Sustentação (CA-22).** `irParaVisao` não leva nada quando o destino é `sustentacao`. No sentido contrário, a memória (`features/filtros/memoria.tsx`) guarda só filtros do fluxo: da Sustentação para o Apontamento segue a equipe do BusinessMap, nunca uma do Acelerato. Nenhum cálculo mistura as duas fontes.
- **Sem-time e slug histórico (Q-E8-1, seção 5 da arquitetura).** `equipesLevaveis` filtra pelos ids de `opcoes-filtro/businessmap`. A chave de cache é a mesma de `useOpcoesFiltro`, então a busca não se repete. Sem a lista do fluxo, nada é levado na navegação.
- **Memória de sessão.** Só em memória (`atualizar`), nunca `localStorage`; `null` apaga, como em `useFiltros`.
- **Regras invioláveis.** O diff não toca em cálculo, dado de pessoa nem credencial. Tamanho: cerca de 128 linhas de código, um comportamento, dentro do teto H1.

## Achados da rodada anterior (5e6cb512, reprovado)

Um bloqueante e quatro recomendados, todos resolvidos no delta abaixo.

1. A1 (bloqueante) `ApontamentoPage.tsx:74`: o efeito descartava a equipe a cada resposta. Trocar o período apagava uma equipe válida (CA-20).
2. A2 `filtros.ts:261`: sem a lista do fluxo, a memória ficava com a equipe anterior.
3. A3 `continuidade-equipe.test.tsx:149`: o teste voltava pelo seletor (URL) e não provava a memória.
4. A4 `filtros.ts:222`: o rótulo `'equipe'` diferia de `ROTULOS.equipe`.
5. A5 `equipesDoFluxo.ts:12`: cast `as NonNullable` sem comentário.

## Delta da volta (E2.375)

Lido só pela saída de `forge-check parecer delta`: intervalo `5e6cb512..84b88249`, 1 commit (`84b8824` `fix(110): equipe validada só na chegada e testes pela memória do fluxo`), +121 −18. No domínio: `ApontamentoPage.tsx`, `continuidade-equipe.test.tsx`, `equipesDoFluxo.ts` e `filtros.ts`. Não rodei teste (o brief manda não rodar); as provas do autor estão no histórico do pedido (E2.374). O repositório do front não tem CI de head.

- **A1 resolvido.** Em `ApontamentoPage.tsx:73-79`, um `useRef` faz a validação contra `opcoes.equipes` rodar uma vez só, na primeira resposta, que é a da chegada. Trocar o período não descarta mais a equipe. O teste novo `review A1` responde com opções sem `fluig` (`BASE_DO_PERIODO`) quando o pedido traz `de=`. Depois de trocar o período, ele confere a URL `fluig,erp-protheus`, a falta do aviso e o link do Tático. Com o efeito antigo, `fluig` cairia e o teste falharia: ele prova o defeito.
- **A2 resolvido.** Em `filtros.ts:260-262`, `equipesLevaveis(ids, undefined)` devolve `[]`, e a memória grava `null` em vez de manter a equipe velha.
- **A3 resolvido.** Os testes leem o `href` do Tático na navegação global, que vem da memória de sessão e não da URL. O teste do CA-20 abre o Tático pelo link. O caso do Q-E8-1 grava cada navegação (`gravarBuscas`) e prova que "Sem time" e o nome antigo não saem do Apontamento em nenhum instante.
- **A4 resolvido.** `ROTULO_EQUIPE_IGNORADA = ROTULOS.equipe`. O teste confere "Equipe." sem repetição e o `role="status"` do aviso.
- **A5 resolvido.** Um comentário no cast explica que `enabled: fonte !== null` garante a fonte.
- **Regras invioláveis e teto.** O delta não toca em cálculo, dado de pessoa, credencial nem na fonte Acelerato. O código muda em poucas linhas, dentro do teto H1.

## Delta da ponte fora da aba (E2.403)

Lido pela saída de `forge-check parecer delta` (intervalo `84b88249..4ce4a450`; o merge `c2bc393` da `develop` do front põe 70 arquivos no domínio, fora do que este delta revisa) e só pelo último commit, `git diff c2bc3937..4ce4a450` (`4ce4a45` `fix(110): equipes do fluxo chegam ao Apontamento por uma ponte fora da aba (regra do 060)`, 6 arquivos, +36 −21). Não rodei teste (o brief manda não rodar); o repositório do front não tem CI de head.

- **Isolamento de verdade, não contorno do teste.** O hook `useEquipesDoFluxo` saiu inteiro de `features/apontamento/equipesDoFluxo.ts` para `app/useEquipesDoFluxo.ts`, com a mesma consulta (chave `['opcoes-filtro', 'businessmap']`). Na pasta da aba, nenhum arquivo de produção importa `@/data`, `useFonte*` nem `@/app`; o único `@/data/...` é `api.ts:1` (`ErroApi`), anterior e fora do padrão proibido. A aba não sabe de onde vem a lista: recebe `equipesDoFluxo` opcional por prop (`ApontamentoPage.tsx:62-66`). O teste `sem-fonte-metricas.test.ts` não mudou no commit (nem o padrão, nem o filtro de arquivos).
- **O que a ponte entrega.** `app/ApontamentoRota.tsx` só repassa os ids de equipe do BusinessMap, usados para decidir o que volta ao fluxo (`ApontamentoPage.tsx:89`, `filtros.ts:261`). Nenhum número da aba sai da fonte de métricas: os dados seguem só de `GET /api/apontamento`. A ponte fica na camada de composição (`app/`), que já monta as rotas.
- **Router e pré-carga.** `router.tsx:31` e `SeletorVisao.tsx:14` apontam para a ponte, que reexporta o `handle` da aba. Os testes de continuidade sobem a aplicação por `renderizarApp`, então passam pela ponte.
- **Sem a prop, nada é levado (Q-E8-1).** `equipesLevaveis(ids, undefined)` devolve `[]` (`equipesDoFluxo.ts:5-8`); a aba montada sem a prop não leva equipe ao fluxo.
- **Regras invioláveis e teto.** O commit não toca em cálculo, dado de pessoa, credencial nem na fonte Acelerato. O código muda em poucas linhas, dentro do teto H1.
