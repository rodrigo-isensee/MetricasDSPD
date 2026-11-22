---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k516-k458-k518-preferencias
commit: e5df110d8795dca6bdf410d6938b83cafc10de2f
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: lote do front K-516, K-458 e K-518 (E1.170, revalidado na E1.194)

## Revalidação (E1.194): volta do A1

Delta lido com `forge-check parecer delta`: intervalo `3d474bd..e5df110`, só `web/src/features/preferencias/ProvedorPreferencias.tsx` e `web/src/features/preferencias/provedores.test.tsx`. O resto do lote não mudou, e vale o review abaixo. O commit `e5df110` tem cerca de 26 linhas de código fora de teste e um comportamento só, dentro do teto H1.

- **A1 resolvido.** `gravar` e `gravarMarcadores` devolvem um `ResultadoSalvar` e não escrevem mais o estado. O novo `concluir` (`:140-146`) junta as gravações com `Promise.all` e escreve uma vez só, na ordem versao-nova, erro, salvo. Restaurar (`:181`), Desfazer (`:189-194`), `definirSalvos` (`:158-164`) e `definirMarcadoresOcultas` (`:155`) passam por ele. Um grep em `web/src` acha `setEstadoSalvar` só no `useState` (`:77`) e no `concluir` (`:142`). Nenhuma outra chamada escreve o estado.
- **Sucesso sem mudança.** Quando todas as gravações resolvem, o estado final continua 'salvo', como antes. As escritas na tela (`setPrefs`, `setMarcadores`, `setVisita`, `setAbertas`, `setRestauracao`) seguem iguais, e a escolha fica na tela quando salvar falha.
- **Os testes novos falham com o código anterior.** Copiei `3d474bd` por `git archive`, pus o `provedores.test.tsx` de `e5df110` e rodei `vitest --cache=false --maxWorkers=2 -t "review A1"`. Os 2 testes novos falham, com o estado vazio no lugar de 'erro' e de 'versao-nova'. No head, os 2 passam. Mutante extra no head: com o `concluir` guardando só o último resultado (`rs[rs.length - 1]`), os 2 falham. Apaguei a cópia depois.
- **Suíte do item no head**, com 2 workers: `vitest run src/features/preferencias src/components/ui` deu 282 de 282 verdes. Ainda não há PR. A suíte inteira fica para o CI do PR, e este parecer não afirma CI verde.
- Fica o A3 (recomendado): trocar a ordem entre 'erro' e 'versao-nova' no `concluir` não derruba nenhum teste.

## Review original (E1.170, head 3d474bd)

Intervalo `b37587f..3d474bd` do repositório do front, 3 commits: `02907ba` (K-516), `ec7bc72` (K-458), `3d474bd` (K-518). O `Revisar-sha` do brief (`d41f972f`) é do repositório do core e não existe aqui; o `commit` acima é o head revisado do front. Código fora de teste por commit: K-516 cerca de 44 linhas, K-458 cerca de 34, K-518 cerca de 43. Os três ficam dentro do teto H1, cada um com um comportamento.

Ferramentas: o brief dispensa o `pronto` e o pg. Ainda não há PR, então a suíte inteira fica para o CI do PR e este parecer não afirma CI verde. Rodei no head, com 2 workers, `vitest run src/features/preferencias src/components/ui src/features/percepcao`: 318 de 318 verdes. `forge-check docs` nesta worktree: rc=0, com o aviso "base ilegível". O front não tem `docs/engineering/praticas.md`, então não há regra "ferramenta" para citar.

## O que conferi

- **K-516, foco da FaixaAtencao.** `mostrar(id, 'faixa')` grava `{tipo:'visita', de:'faixa'}`, e `focar` procura primeiro `[data-atencao-ver=id]`, que fica no `<a>` e no `<Link>` do mesmo item. Se o seletor não acha nada, o foco cai no título do cartão, como antes. O parâmetro opcional mantém a assinatura de `PreferenciasPainel.mostrar` compatível. As classes de 44 px com ponteiro grosseiro seguem o padrão do K-514.
- **K-516, anúncio.** `setAnuncio('')` antes do `mostrar` deixa o leitor de tela reler o mesmo "O3 oculta.". `fraseParaVoltar` junta os três casos numa função (seção que esvaziou, marcadores escondidos, marcador). O caso de marcadores escondidos deixou de ser síncrono: agora passa pelo efeito, depois da renderização, e assim nomeia a seção quando ela esvazia (A4 da UX).
- **K-458.** Em `CartaoMetrica.tsx:491-492`, a âncora `sr-only aria-hidden` com o `id` do cartão segura o link direto `#o3`. Ela não entra na ordem do Tab nem na árvore de acessibilidade. A faixa traz "Nome (código)" e o aviso só com marcadores escondidos, e a contraprova testa o outro modo. Os radios trazem o objeto e "(padrão)". O item vem antes dos grupos. Com marcadores escondidos, o foco vai ao "Mostrar todas" da faixa. O `.catch` de `obterMarcadores` do cartão já tem teste em `provedores.test.tsx:59`. O teste do valor-lixo agora lê o radio e o painel.
- **K-518.** `restauracao.marcadores` guarda a escolha anterior, e o Desfazer a devolve. Quando a escolha já era `mostrar`, nada é gravado, e o teste confere a chave nula. A confirmação só fala dos marcadores quando eles estão escondidos. A decisão do dono (21/11 19:48) está atendida. A gravação, porém, tem o defeito do A1.
- **Prazo de 180 s no `beforeAll` do `percepcao.test.tsx:506`.** Justificado: só mexe no relógio do hook de aquecimento, e o comentário registra a causa (HookTimeoutError sob os 10 workers do `pronto`). Não há comportamento para testar, e o prazo não esconde nenhuma asserção, porque os `it` seguem com o prazo herdado.
- **`test.fail` do e2e do selo a 375 px.** Aceitável até o K-537, que implementa a especificação do K-536 e já tem no cartão a tarefa de tirar o `test.fail`. Ressalva no A2.
- **Avaliação individual.** Nada no lote ranqueia, compara ou mede pessoas. Só mexe na visibilidade de métricas e nas preferências do navegador.
- **e2e.** PREF-17 percorre o caminho só pelo teclado, a partir do h2, e PREF-18 mede 44 x 44 px com toque emulado. Os dois afirmam o comportamento, não as classes. O helper `segurarRespostasDoMock` tira as duas cópias do `addInitScript` (A3 do review E1.134). Não rodei o e2e, que fica para o CI do PR.
- **Mutantes.** Refiz 7 numa cópia por `git archive 3d474bd`, com `vitest --cache=false --maxWorkers=2`, todos no `preferencias.test.tsx`, e os 7 morreram:
  - M1: o `'faixa'` sai do `FaixaAtencao`.
  - M2: sai o `setAnuncio('')`.
  - M3: sai o `gravarMarcadores('mostrar')` do restaurar.
  - M4: sai a devolução no Desfazer.
  - M5: a âncora volta a `null`.
  - M6: `if (escondido)` vira `if (false)`.
  - M7: sai o destino "Mostrar todas" do `focar`.

## Achados

- A2 (recomendado) e2e/tests/atualizando-contraste-k450.spec.ts:87 · O `test.fail` passa com qualquer falha, inclusive nas pré-condições (3 selos, resposta retida). Até o K-537, o teste não distingue o defeito de uma quebra do próprio teste. Vale anotar no K-537 que se deve conferir que a falha é a da altura.
- A3 (recomendado) web/src/features/preferencias/ProvedorPreferencias.tsx:143 · A prioridade de 'versao-nova' sobre 'erro' no `concluir` não tem teste: o mutante que troca a ordem sobrevive aos testes novos (S2). Vale um caso com o perfil em versão nova e os marcadores com erro.

## Sondas

- S1 · perfil com o9 oculta, marcadores esconder, `salvar` rejeita e `salvarMarcadores` resolve; Restaurar padrão, depois Restaurar · espera: alerta "Não foi possível salvar" · obtido: nenhum alerta (null) em `3d474bd`; em `e5df110`, os testes novos repetem a sonda e passam
- S2 · head `e5df110` com a linha :143 trocada para erro antes de versao-nova; `vitest -t "review A1"` · espera: algum teste falha · obtido: 3 de 3 passam
