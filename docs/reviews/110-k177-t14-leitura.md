---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k177-t14-leitura
commit: f26e4a9c42b8f76d33ea79a8d80681915a032d3b
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-177 do front, leitura da T14 sem ocultos, nota da ordem e linha oculta anunciada (E2.469)

Intervalo `gitlab-front/develop...535756ff` do repositório do front (1 commit, `535756f` `fix(web): leitura da T14 sem contar ocultos, ordem explicada e linha oculta anunciada (K-177)`, 3 arquivos, +58 −16: `taticas.tsx`, `taticas.test.tsx`, `notas.ts`). Lido só com `git diff` e `git log`. Referência: a ficha da T14 na `develop` do back (`docs/ux/metricas-tambem-disponiveis/02-especificacao.md`, §5 T14 e CA-52, mesclada no !73) e os achados M-2, M-3, B-1 e B-2 de `docs/ux/revisao-048-t14.md`.

Ferramentas citadas, sem refazer: a suíte roda no CI do PR; o repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar. Não rodei `pnpm` (restrição do brief); o teste novo do B-2 foi lido, não executado.

## O que conferi

- **M-2, leitura sem contar ocultos.** `leituraT14` (`taticas.tsx:525`) mantém o total só dos visíveis (K-130) e, com algum oculto, acrescenta ", nos projetos com outros times exibidos," sem motivo nem número, como a ficha pede. "As outras N estão em outros times" usa `total.n − total.k`, que já é a soma dos outros times dos visíveis (publicados linha a linha): não abre caminho para calcular nada de projeto oculto. O exemplo de menor participação continua filtrando `!p.oculto` e só aparece em texto.
- **B-2, todos ocultos.** Com `total.n = 0` e todos os projetos ocultos, a frase vira "Em todos os projetos só a parte do meu time é mostrada.", sem "k de n". O defeito que o autor achou procede: a base só dos visíveis é 0, a API marca o cartão como `vazio` e o corpo (as fatias do meu time) não aparecia. `todosOcultos` (`taticas.tsx:559`) entra no `comoOk`, que só troca `vazio` por `ok` (erro e carregamento seguem como estão), e também em `semBase`, para não exibir uma base 0. O teste novo (`taticas.test.tsx:620`) cobre frase, ausência de "k de n" e de `%`, ausência do aviso `t14-oculto`, as duas linhas com o sufixo e a tabela com "não exibido"; contra o código anterior ele falharia (o corpo não renderiza no estado `vazio`).
- **Aviso `t14-oculto` com todos ocultos (desvio da letra da CA-52).** A CA-52 diz "SE ao menos um projeto tem outros times oculto ENTÃO avisar que o total do destaque não inclui esses projetos e que neles só a parte do meu time é mostrada". Com todos ocultos não há destaque nem total, e a ficha (§5 T14, "Regra da frase") e o B-2 da revisão de UX pedem exatamente a frase única "Em todos os projetos só a parte do meu time é mostrada.", que cobre a segunda metade da CA-52 e torna a primeira vazia. **Não é defeito do código: a letra da CA-52 deve mudar** para excluir o caso "todos ocultos" (achado A2, cartão do ux-designer).
- **B-1, linha oculta anunciada.** O sufixo "(parte dos outros times não exibida)" fica na própria linha, no mesmo `span` que o leitor de tela lê, sem motivo nem número. O `data-testid` `t14-fatia-<código>` passou para o `span` interno e continua com só "Meu time: k demandas", então os testes de plural seguem válidos.
- **M-3, nota da ordem.** `notas.ts:331` agora diz "os que têm outros times ocultos vêm depois, por código", igual à Q-T14-12 = B, à CA-30 e à legenda da tabela.
- **Regras invioláveis.** Nenhum outro time é nomeado, listado nem ordenado; "outros times" segue como soma única. Nenhuma comparação entre times nem dado de pessoa. Só BusinessMap.
- **Tamanho.** Cerca de 30 linhas de código fora testes e texto, um comportamento (a leitura da T14 com ocultos): dentro do teto H1.

## Delta 535756ff..f26e4a9c (E2.474)

Lido só pela saída de `forge-check parecer delta docs/reviews/110-k177-t14-leitura.md`: domínio "código e testes", intervalo `535756ff..f26e4a9c`, 4 arquivos no domínio (`e2e/tests/t14-oculto-axe-k177.spec.ts`, `notas.ts`, `taticas.test.tsx`, `taticas.tsx`). Nada fora do domínio foi relido. Sem `pnpm` (restrição do brief); a suíte fica para o CI do PR, e o front não tem CI com jobs para citar.

- **Textos A1 a A6 da UX** (`docs/ux/110-k177-t14-revisao.md`), conferidos contra o texto proposto: A1, o escopo abre a frase ("Nos projetos com outros times exibidos, ...", `taticas.tsx:535` e 545); A2, "...; por isso não há total nem percentual." (`taticas.tsx:530`), sem citar o motivo; A3, sufixo "(restante do projeto não exibido)" (`taticas.tsx:635`); A4, nota da ordem igual à proposta (`notas.ts:331`); A5, legenda da tabela sem "ordem da API" (`taticas.tsx:670`); A6, com todos ocultos a legenda das barras some e o selo fica "Não compara times." (`todosOcultosB`, `taticas.tsx:589`, 597 a 613). Todos iguais ao proposto.
- **Meu A1 (concordância).** `outras` = 1 dá "Uma outra está em outro time."; `outras` ≤ 0 omite a frase; acima disso, "As outras N estão em outros times.". Os dois substantivos da granularidade (`demandas`, `frentes`) são femininos, então "Uma outra" concorda nos dois. Resolvido; saiu dos achados.
- **Testes sem asserção enfraquecida.** As linhas removidas de `taticas.test.tsx` são só troca do texto esperado (leitura com oculto, sufixo, frase de todos ocultos); o tipo e o alvo de cada asserção seguem iguais. Entraram asserções novas: legenda ausente e selo exato com todos ocultos (A6), legenda da tabela (A5) e o teste do A1 (`taticas.test.tsx:645`).
- **Spec e2e** `t14-oculto-axe-k177.spec.ts`: espera o sufixo novo "(restante do projeto não exibido)" na linha oculta, sem `%`, "k de n" nem "sem time informado" na linha, com axe no cartão e na página a 1280 e 375 px.
- **Regras invioláveis.** Nenhum texto novo nomeia, lista ou compara outro time nem revela número ou motivo do projeto oculto. Delta de cerca de 20 linhas de código: dentro do H1.

## Achados

- A2 (recomendado) docs/ux/metricas-tambem-disponiveis/02-especificacao.md:374 · (repositório do back) A letra da CA-52 manda o aviso sempre que há oculto; com todos ocultos a tela (certa, pela ficha e pelo B-2) troca o aviso pela frase única. Ajustar a CA-52 para ressalvar esse caso; cartão do ux-designer.
- A3 (recomendado) web/src/features/complementares/taticas.test.tsx:645 · O teste diz "some quando não sobra nenhuma", mas só exercita outras = 1; o ramo `outras <= 0` (taticas.tsx:540) não tem caso com k = n e o mutante `<= 0` para `< 0` sobrevive. Acrescentar um caso k = n sem "outra".
