---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-indice-com-resumo
commit: 18c39f85a274d9ba2eeded665ee990bfc34c3a71
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: F8 do K-074, índice "Ir para" com resumo por seção (E2.666)

Branch revisada `feature/ux-indice-com-resumo` do repositório do front, head `ff0098b` `feat(operacional): índice Ir para com resumo por seção (F8, U3)`, que sai da F9b (`60978d68`). O selo no repositório principal (`fix/110-bl5-diag-trava`, `Revisar-sha` `e678068`) é só carimbo; o `commit` acima é o head do front, como o brief pede. Lido com `git diff 60978d68...HEAD` (12 arquivos, +245 −40) contra a linha F8 de `docs/ux/110-k074-k075-fatias.md`.

Ferramentas: sem pnpm nesta revisão (brief); o front não tem CI com jobs para citar. A suíte fica para o CI do PR.

## O que conferi

- **`resumoDaSecao` e a prop `atencao`** (`web/src/features/operacional/IndiceDeSecoes.tsx:20-30`, `:41`): função pura, conta os itens cujo `id` cai nos cartões da seção e os cartões ocultos; "Mais métricas" fica sem resumo. Cada item de `atencao.ts` tem um `id` de cartão só (`o3`, `o10`, `o12`, `s2`, `s1`), então a contagem é de cartões, não de linhas. Só texto e contagem: nada de nota, percentual, cor ou equipe. Testes unitários cobrem 0, 1, plural e oculto.
- **`IndiceSemanal`** (`AtencaoFluxo.tsx:46-59`): as mesmas três chaves (`O3`, `O10`, `O12`) com os mesmos `filtros` da `AtencaoSemanal`, logo o mesmo cache do `useMetrica`; nenhuma consulta nova à API. Na Sustentação, `S2` e `S1` com os mesmos `filtros` da faixa (`VisaoSustentacao.tsx:59`), mesma situação.
- **BusinessMap e Acelerato não se somam:** o índice do fluxo recebe só `itensSemanal` (BM) e o da Sustentação só `itensSustentacao` (AC), em telas distintas; nenhum ponto junta as duas listas.
- **Pares em 2 colunas só a partir de 1280 px:** O10, O7, O15 e O18 ficam `lg:col-span-12 xl:col-span-6` (o `xl` do Tailwind é 80rem = 1280 px; não há breakpoint redefinido no projeto). O15/O18 antes iam a 2 colunas já em `lg` (1024); agora só em `xl`, como pede a fatia. O `xl:grid-cols-3` saiu da grade interna do O7 (`CartaoO7.tsx:68`).
- **Fixação do índice não muda** (D-1 = a): `fixo` segue só no Apontamento; E2E CA-F8-3 confere.
- **Apontamento sem resumo: atende.** A fatia manda resumir "só com o que o Pede atenção já publica"; o Apontamento não tem faixa "Pede atenção" nem cartões ocultáveis (sem `SecaoPainel` nem preferências), então o resumo dele seria vazio por construção. Pôr um resumo ali exigiria inventar um critério, o que a fatia veda.
- **Tamanho:** cerca de 70 linhas de código fora testes, um comportamento; abaixo do teto H1.

## Delta da volta (E2.715): head `18c39f8`

Lido só `git show 18c39f8` (`fix(operacional): índice conta só o que a faixa publica; resumo em lista com "métrica"`), 11 arquivos, +245 −55; código fora testes: +70 −41, abaixo do teto H1.

- **A1 e A2 do review: resolvidos.** `useItensPublicados` (`web/src/components/ui/FaixaAtencao.tsx:76-98`) é agora a regra única: a `FaixaAtencao` o usa (`:118`) e o índice também, na Semanal (`AtencaoFluxo.tsx:56-58`) e na Sustentação (`VisaoSustentacao.tsx:58-62`), com o mesmo `estadoFaixa` sobre as mesmas consultas da faixa. Métrica em calibração sai (`codigo ?? id`); com carga, erro, sem dado real ou calibração não pronta, `publicados` é `null` e o índice não mostra resumo nenhum, nem de ocultas (`IndiceDeSecoes.tsx:72-73`). Testes: `itensPublicados.test.tsx` (calibração pelo código e pelo id, parcial, calibração não pronta, carregando/erro/sem dado real) e `indicePublicados.test.tsx`, que confere a soma do índice igual aos itens da faixa nas quatro rotas (Semanal e Sustentação, com e sem calibração). A troca em `visoes.test.tsx:335` para `Prazos` sem resumo é o gatilho do A2 corrigido (S2 em calibração no mock padrão).
- **A3: resolvido.** `e2e/tests/indice-com-resumo-f8.spec.ts:7-18`: a regex ancora a lista fechada de nomes de seção e o formato exato do resumo entre parênteses; não casa mais qualquer texto.
- **A4: resolvido.** O espaço literal fica e o `ms-1` saiu do `span` (`IndiceDeSecoes.tsx:79`).
- **UX A1:** "métrica pede atenção" e "métricas ocultas" no texto (`IndiceDeSecoes.tsx:27-29`). **UX A2:** `ul`/`li` dentro do `nav`, `gap-x-4`, resumo entre parênteses com vírgula entre as partes. **UX A3:** sem resumo enquanto a faixa não sabe (o `null` acima). **UX A4:** o "·" saiu do nome acessível; o link lê "Tempo (1 métrica pede atenção)". **UX A5:** casos de item oculto que pede atenção (`indice.test.tsx:113-131`) e de `atencao` nulo (`:96-111`). A conferência visual fica com a UX.
- Sem pnpm nesta revisão (brief); a suíte e o e2e ficam para o CI do PR do front.

Parecer: **aprovado** no head `18c39f8`. Os achados abaixo são os da rodada anterior (`ff0098b`), mantidos como histórico.

## Achados

- A1 (bloqueante) web/src/features/operacional/AtencaoFluxo.tsx:57 · O índice conta itens que a faixa não publica: `FaixaAtencao` tira os de métrica em calibração (CA-05) e nada afirma antes da calibração pronta ou em erro; o índice usa a lista crua. Gatilho: O3 em calibração e P85 subiu, faixa omite, índice diz "Tempo · 1 pede atenção".
- A2 (bloqueante) web/src/features/sustentacao/VisaoSustentacao.tsx:59 · Mesmo defeito do A1 na Sustentação: `itensSustentacao` cru, sem o filtro de calibração nem o estado da faixa. Sugestão para A1 e A2: extrair de `FaixaAtencao.tsx:91-96` um hook único de "itens publicados" usado pela faixa e pelo índice, com teste de métrica em calibração.
- A3 (recomendado) e2e/tests/indice-com-resumo-f8.spec.ts:7 · A regex `RESUMO` começa com `^.+?` e os dois grupos são opcionais, então casa qualquer texto: a asserção por link é vazia. Ancorar o nome da seção (lista de nomes) ou exigir o formato exato após o nome.
- A4 (recomendado) web/src/features/operacional/IndiceDeSecoes.tsx:75 · O link leva um espaço literal e `ms-1` no `span`: margem dupla visual entre o nome e o "·". Um dos dois basta.
