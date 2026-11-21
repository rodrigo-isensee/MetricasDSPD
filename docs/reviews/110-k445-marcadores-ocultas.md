---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: feature/ux-marcadores-ocultas
commit: 50d312607ebfc8f0b74aa4c9ab3c65f6a40b1eb7
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-445 (F2b), marcadores de métricas ocultas nas Preferências (E2.2)

Intervalo `2d5ad93..2d890f8` do repositório do front (a branch sai da F5; 1 commit de autor, `2d890f8`). São 9 arquivos, +221 −9. Li tudo só com `git diff` e `git log`, sem pnpm. Item revisado: U2 da linha F2 de `docs/ux/110-k074-k075-fatias.md` ("Marcadores de métricas ocultas: mostrar / esconder"; padrão mostrar; com esconder somem os marcadores e a linha do topo segue com a contagem). O repositório do front não tem CI com jobs nem PR no GitHub (`gh` não reconhece o remoto `gitlab-front`), então não há CI do head para citar; a suíte fica para o `pronto` do autor e o CI do PR.

## O que conferi

- **Chave própria no localStorage.** `fonte.ts:16` define `CHAVE_MARCADORES = 'metricas-dspd:marcadores-ocultas:v1'`, separada de `CHAVE_PREFERENCIAS`. O motivo está no comentário: o schema versionado do contrato descarta campo que não conhece. O teste `fonte.test.ts` confirma que gravar o marcador não muda o perfil (byte a byte). O teste de tela confirma que a lista `ocultar` do perfil segue `['o3']`.
- **Ausente ou inválido vira mostrar.** `obterMarcadores` (`fonte.ts:73-82`) só devolve `esconder` na igualdade exata e cai em `mostrar` em qualquer outro valor e na exceção de leitura. O teste unitário cobre os três casos: sem valor, `'lixo'` e `getItem` que lança. A tela parte de `'mostrar'` no estado inicial (`ProvedorPreferencias.tsx:74`). No provedor, a falha de leitura também vira mostrar (`:90-92`).
- **Esconder some o marcador e a faixa segue contando.** `CartaoMetrica.tsx:469-471` só devolve `null` quando a métrica está oculta e os marcadores estão escondidos. Fora de um painel com preferências (contexto ausente), `!== false` mantém o marcador. `ProvedorPainelPreferencias.tsx:165` deriva `marcadoresVisiveis` de `marcadoresOcultas !== 'esconder'`, de novo com mostrar como padrão. Com esconder, o anúncio de "Ocultar" aponta a faixa do topo em vez do "Mostrar" do cartão, que deixou de existir. A faixa não foi tocada.
- **Os testes caem se a regra regredir.** Mutantes lidos contra os testes:
  - padrão `esconder` na leitura: morre no 1º `expect` de `fonte.test.ts` e no teste "padrão mostrar".
  - leitura que devolve o valor cru: morre no caso `'lixo'`.
  - `return null` removido ou condição invertida: morre em "esconder: … marcadores somem" (unitário) e no PREF-16 (E2E).
  - ternário do anúncio trocado: morre em "ocultar no cartão … o anúncio aponta a faixa".
  - `salvarMarcadores` rejeitando sem aviso: morre em "falha de gravação: mostra e avisa".
  - persistência ao recarregar: coberta pelo PREF-16 (`page.reload()`).
- **Acessibilidade.** `fieldset` com `legend`, dois `radio` com o mesmo `name`, rótulo clicável e `aria-describedby` no texto de ajuda. A escolha mostra "Salvo neste navegador" pelo `estadoSalvar` já existente, e a falha usa o mesmo alerta das demais preferências.
- **Tamanho (H1).** Código fora de teste: 3+2+38+5+36+28 = 112 linhas mudadas (adições e remoções), abaixo de 150. É um comportamento só (U2). **Escopo:** bate com o U2 e nada além. O U1 (lembrado) não entrou aqui.
- **Contrato da porta.** `obterMarcadores` e `salvarMarcadores` são opcionais em `FontePreferencias`. Uma fonte HTTP futura que não os implemente cai em mostrar e grava no-op, sem quebrar. A troca de `fonte.origem` por `fonte` nas dependências do `useMemo` está correta, porque o valor agora usa métodos da fonte.

## Delta: merge da develop com a F5 (E2.27, head `50d3126`)

Merge `50d3126` (pais `1d08b02` da K-445 e `ab891ba` da develop, base `20efb8e`). Li só a resolução, com `git show --remerge-diff 50d3126` (o `--cc` sai vazio: cada trecho ficou igual a um dos lados). São 8 arquivos com conflito; os outros vieram sem conflito.

- **Fontes de preferências, lado da K-445.** `PreferenciasPainel.ts` mantém `marcadoresVisiveis?` e o `ocultoNoPadrao` da develop. `ProvedorPainelPreferencias.tsx` mantém o ternário do anúncio com `marcadoresOcultas`, e o ramo mostrar é o texto da develop. `PreferenciasPage.tsx` mantém o `fieldset` `MarcadoresOcultas` antes do `RestaurarPadrao` da F5. Em `ProvedorPreferencias.tsx` ficam o import de `MarcadoresOcultas` e o memo `[prefs, marcadores, pronto, estadoSalvar, visita, abertas, restauracao, fonte, gravar]`: `marcadores` e `fonte` são da K-445 e `restauracao` é da F5. As duas dependências estão presentes.
- **`percepcao.test.tsx`.** Ficou o texto da develop ("… Use Mostrar no lugar do cartão para voltar."), que é o ramo mostrar do anúncio, o padrão.
- **Testes das duas branches.** Comparei os títulos de `it(`/`test(` em `preferencias.test.tsx`, `provedores.test.tsx`, `fonte.test.ts` e `percepcao.test.tsx`. A união dos dois pais é igual ao head, sem perda nem sobra (58, 13, 11 e 35 testes). O bloco K-445 de `fonte.test.ts` e o de `preferencias.test.tsx` estão no head. O teste `F5: Mostrar todas sem nada oculto…` de `provedores.test.tsx` também está.
- **Nada da F5 se perdeu.** As linhas de `git diff ab891ba 50d3126 -- web e2e` são as mesmas de `git diff 2d5ad93 1d08b02` (o delta próprio da K-445 sobre a F5), tirado `e2e/tests/ocultar-lembrado-k074-f2.spec.ts`. Esse arquivo é igual na develop e no head. O merge acrescenta à develop só a K-445. `git grep` no head não acha `aplicarSugestao`, `ocultosDaSugestao`, `PAINEIS_DO_PAPEL` nem o toast `MS_AVISO`. Os únicos usos de "Aplicar sugestão" e `aviso-desfazer` são as guardas de ausência da F5 (`preferencias.test.tsx:72`, `:359` e `:427`, e `e2e/tests/preferencias.spec.ts:136`). Não há marcador de conflito em `web/` nem em `e2e/`.
- **Suíte.** Não rodei pnpm (brief). O front não tem CI nem PR no `gh`, então a suíte fica para o `pronto` do autor e o CI do PR.

Os achados A1 a A3 continuam como estavam, e o merge não traz achado novo.

## Achados

- A1 (recomendado) web/src/features/preferencias/ProvedorPreferencias.tsx:90 · o `.catch(() => 'mostrar')` do provedor não tem teste (a fonte local nunca rejeita); sem ele, fonte que rejeite deixa a tela sem `pronto`. Somar caso com `obterMarcadores` rejeitando.
- A2 (recomendado) web/src/features/preferencias/preferencias.test.tsx:864 · grava `'lixo'`, mas a fonte falsa devolve `'mostrar'` fixo: o valor não é lido. Tire a linha ou use a fonte real e afirme `Mostrar` marcado antes do clique.
- A3 (recomendado) web/src/features/preferencias/PreferenciasPage.tsx:96 · o texto diz que o lugar "fica vazio", mas `CartaoMetrica` devolve `null` e a grade se refaz. Ajustar o texto ou confirmar com o UX.
