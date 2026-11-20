---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-pacotes-040
commit: 5d3dbe5b836a03a3c3d30643b89d685855f612ea
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: pacotes 0.4.0 no front, filtros da Sustentação (E4.14)

Intervalo `aed2e8b..5d3dbe5` do repositório do front, com 2 commits: `18e8171` `chore(web): pacotes contratos, metricas e mock 0.4.0` (2 arquivos, +21 −21) e `5d3dbe5` `fix(web): teste do recorte ... (E4.8)` (6 arquivos, +35 −10). Li só com `git log` e `git show`, sem pnpm. A base é a ponta de `gitlab-front/develop`, que é a mesma `aed2e8b`.

Ferramentas citadas sem refazer, da prova do autor (pedido 111, Histórico 2026-11-20 17:20): typecheck sem erro com 0.4.0, cobertura com 2067 testes e e2e com 278 de 280. As duas falhas são CA-20 e CT-51, já corrigidas na `fix/ca20`. O repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar.

## O que conferi

- **Pacotes.** `web/package.json` fixa os três pacotes em `0.4.0`, na versão exata e na mesma versão. No lock mudam só o importer, as três entradas de `packages:` (com integridade nova, tarball do registro do GitDev) e os `snapshots:` com as dependências cruzadas em 0.4.0. Não sobra `0.3.0` dos três no grafo do `web`.
- **Causa e correção.** Comparei o `dist/referencia.js` de 0.3.0 com o de 0.4.0. A única mudança é o `recorte` opcional e `.strict()` em `opcoesFiltroSustentacaoSchema`. Na 0.3.0 o objeto externo é `.strict()` e recusa a chave que o back 0.4.0 manda (K-215). Esse era o defeito da homologação (Histórico 16:18).
- **O teste novo cai sem o 0.4.0.** Rodei `filtros-sustentacao-recorte.test.ts` com o vitest da worktree, sem pnpm, com a config num diretório de rascunho fora da árvore. No head ele passa (1 de 1). O mutante troca `@metricas-dspd/contratos` pelo `dist` da 0.3.0 por alias. Com ele o teste reprova com `ErroApi: API 200 RESPOSTA_INVALIDA` em `HttpFonteMetricas.ts:92`. O controle, com a mesma config sem o alias, passa.
- **Valores novos vêm da semente, não de defeito.** Os hashes de `nucleoMock.paridade` (base `c2340ec0` → `f7a52f35`, extensão `82329bc3` → `fac7c94b`, Acelerato `797abc95` igual) conferem com `0de8ba1a` do back (semente do lote 3, K-298), revisado em `110-bl3-mock-semente.md`. O mesmo vale para os números da espera invisível (22 → 19%, 62 → 59%, 8 → 7 de 20) e da Visão geral (Melhoria 60%, 405 demandas). As expectativas são linha a linha iguais às que o back gravou no mesmo commit em `web/`. Nenhuma asserção foi retirada ou trocada por outra mais larga.
- **origem.test e gerar.test.** A 0.4.0 põe `VISAO_GERAL` no mapa de origem real (`origem.js`, E2.321). O fake "como a API" agora força o sem dado real só para a Visão geral. Assim os testes do estado sem dado real e do bloco de exportação continuam cobertos, e nenhuma asserção foi afrouxada. Falta o caminho positivo (A1).
- **Regras invioláveis.** O `recorte` traz só rótulos de organização, tipo e equipe do Acelerato, sem dado de pessoa. O diff não mistura BusinessMap com Acelerato e não toca cálculo nem credencial. Tamanho: 3 linhas de código em `web/package.json` mais o lock gerado, com um comportamento.

## Achados

- A1 (recomendado) web/src/features/coleta/origem.test.tsx:41 · O fake força VISAO_GERAL em sem dado real, mas na 0.4.0 o mapa diz real, e nenhum teste prova a Visão geral real com a API. Portar `fonteSemAlvos` e o teste positivo do back (origin/develop b040fb7e). O mesmo vale para gerar.test.ts:71.
- A2 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:308 · O front ignora o `semDadoReal` da 0.4.0: com a API real, Estratégico, FL2 e FL3 somem sem "Sem dado real ainda" (P-110-52; o back já trata). Não é regressão, porque a 0.3.0 já descartava o campo. Abrir um cartão.
- A3 (recomendado) web/src/data/http/filtros-sustentacao-recorte.test.ts:21 · O teste afirma só `equipes`. Afirmar também `r.recorte` igual ao enviado prova que o campo atravessa o schema. O `console.error` silenciado (l.12) pode virar `expect(...).not.toHaveBeenCalled()`.

## Pendente

- `pendente:` CI do repositório do front (lint, pronto, e2e mock e smoke), já registrado no parecer `110-front-raiz.md`. A medida deste head é só a do autor.

## Pode seguir?

Sim, no head `5d3dbe5`. Os achados são recomendados e viram cartão depois do merge.
