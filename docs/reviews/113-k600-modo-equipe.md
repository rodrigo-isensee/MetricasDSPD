---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k600-modo-back
commit: 181f882e25cd2930562afd4040267cbedb979557
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Review: K-600 L4a e L4b, modo equipe do Apontamento (E18.386, revalidado em E18.405)

As seções até "Mutantes" são da 1.ª rodada (head `c97e77d8`). A revalidação vem logo depois delas.

- Branch `feature/113-k600-modo-back`. Revisados só os commits `e6a8c008` (L4a) e `c97e77d8` (L4b), contra o `7afdcbdb` (L3, já aprovado em `113-k600-modo-contrato.md`).
- Referências: plano `docs/architecture/113-apontamento-dois-modos.md` (seção 5) e `113-setor-da-pessoa.md`, os dois na worktree `k600-apont`. Decisões do dono 16a, 19a, 21a, 22a e 28 (aceite de risco, 2026-11-24 09:46).
- ci: este projeto não tem pipeline no MR. Não afirmo CI verde. Os testes que rodei estão abaixo.
- **Teto H1:** o L4a tem 10 linhas de produção (`filtros.ts` e `tipos.ts`). O L4b tem 62 (`repositorio.ts` e `servico.ts`). Os dois ficam dentro de 150.
- **Testes rodados** numa cópia do `c97e77d8`, fora da worktree, porque o QA roda mutantes nela ao mesmo tempo. Todos com vitest `--maxWorkers=1`:
  - biblioteca, `src/businessmap/apontamento`: 77 de 77;
  - `apontamento-modo-equipe`, `apontamento-rota` e `apontamento-montagem`: verdes;
  - demais `*apontamento*.test.ts` do server: verdes, menos `apontamento-config`, que falha só na cópia, porque ela não tem `.github/`.
- **exactOptionalPropertyTypes:** `tsc --noEmit` passa em `packages/metricas` e no `server`. O único erro do server vem de `web/` ausente na cópia. O campo opcional é omitido com espalhamento condicional (`servico.ts:233`) e nunca passado como `undefined`. Está correto.
- **Segurança e LGPD:** as duas leituras novas usam SQL fixo, sem entrada da requisição. Leem só `pessoa_ref`, `centro_custo`, a vigência e o mapa de domínio. O `.pg` prova as leituras com o papel `dspd_api_apontamento`. A resposta não ganha campo de pessoa nem de vínculo (teste de forma). O parecer de segurança é do `security-engineer`, e não o refaço.

## Conferência contra o plano e as decisões

- **L4a.** `pessoasDoRecorte` ausente mantém o comportamento de antes; presente e vazio, nada passa; linha sem pessoa fica de fora. Vale nos dois modos de `filtrar`. Confere com a seção 3 do plano. Mutante M1 morto.
- **Setor da pessoa (19a, 21a, 22a).** O CLT segue o centro vigente na data. Antes da primeira vigência, vale a primeira (22a). Depois de fechada a vigência, a pessoa volta a ser terceira (`113-setor-da-pessoa.md:174`, oráculo d). Centro fora do mapa ou rótulo fora da lista fechada vai a "Sem setor". O terceiro segue o quadro. A equipe vale pelo card. Mutantes M7, M11 e M12 mortos.
- **Pontos do autor:**
  1. *Setor por linha, além do conjunto de pessoas.* **Aceito.** É o predicado por linha de `113-setor-da-pessoa.md:108`. O teste com o terceiro que entra com parte das horas prova isso.
  2. *Incompletos por pessoa inteira.* **Aceito como entrega do L4b**, porque o plano `113-apontamento-dois-modos.md:83` manda o parâmetro de pessoas. A imprecisão fica registrada no A5 e vira cartão.
  3. *Modo equipe sem setor nem equipe escolhidos não restringe.* **Aceito.** Lista vazia é ausência de filtro (CA-4). O oráculo (c), equipe sem membro, está coberto pelo setor escolhido sem ninguém, que dá recorte vazio.

## Mutantes (rodados à mão na cópia, um por vez, restaurando o arquivo)

- M1 · `filtros.ts:51`, linha do recorte removida · morto
- M2 · `servico.ts:225`, ramo `equipe.length > 0` trocado por `false` · **vivo**
- M3 · `servico.ts:225`, ramo `setor.length > 0` trocado por `false` · morto
- M4 · `servico.ts:226`, `!== PESSOA_OUTRA_AREA` removido · morto
- M5 · `servico.ts:228`, `!== PESSOA_OUTRA_AREA` das opções de equipe removido · **vivo**
- M6 · `servico.ts:64`, `x.de <= data` removido · **vivo**
- M7 · `servico.ts:64`, `data < primeira.de ? primeira : undefined` trocado por `primeira` · morto
- M8 · `servico.ts:237`, setor do card de volta nos incompletos do modo equipe · morto
- M9 · `servico.ts:224`, parte de equipe de `nosFiltros` trocada por `true` · **vivo**
- M10 · `servico.ts:228`, `equipesDoModo` sempre `noRecorte` · morto
- M11 · `servico.ts:67`, rótulo fora da lista fechada aceito · morto
- M12 · `servico.ts:186`, `modoEquipe` trocado por `c.modo !== 'projeto'` · morto

## Revalidação (E18.405, volta única, head 181f882e)

- Delta lido com `forge-check parecer delta docs/reviews/113-k600-modo-equipe.md`, intervalo `c97e77d8..181f882e`. Arquivos: `docs/api/apontamento.md`, `server/src/modulos/apontamento/servico.ts`, `server/tests/apontamento-modo-equipe.test.ts` e `server/tests/apontamento-rota.test.ts`. O código está no `92ca8d26`. O `181f882e` só traz pareceres.
- ci: este projeto não tem pipeline no MR. Não afirmo CI verde.
- **Testes:** rodados numa cópia do `181f882e` (`git archive` em pasta `mktemp -d`), com vitest `--maxWorkers=1`. `apontamento-modo-equipe`, `apontamento-rota` e `apontamento-montagem`: 141 de 141. O `tsc --noEmit` do server só acusa erro em `web/`, porque a cópia não tem os `node_modules` do web.
- **Teto H1:** o delta de produção tem 12 linhas em `servico.ts`. O L4b soma 74, dentro de 150.
- **A1 resolvido.** O dono decidiu P-K600-5 = 1a em 2026-11-26 11:43. `servico.ts:226` não tira mais a Outra área do conjunto: ela segue o setor do quadro do card, como o terceiro.
  - O teste `:112` prova a soma (3600 + 7200 + 600).
  - O teste `:132` prova que o setor da Outra área é oferecido e devolve horas.
  - O bug de opções do QA fica coberto pelo mesmo teste, porque cada setor oferecido dá mais de 0 apontamentos.
- **A2 resolvido.** `docs/api/apontamento.md:27` e `:137` descrevem o L4b: setor da pessoa, equipe pelo card, Outra área pela P-K600-5 e opções pelo recorte.
- **A3 resolvido.** Teste `:171`: incompletos só com equipe e com setor e equipe juntos. M2 e M9 mortos.
- **A4 resolvido.** Teste `:88`: intervalo entre duas vigências. M6 morto.
- **A6 resolvido.** Quatro casos de `modo` entraram na tabela de 400 (`apontamento-rota.test.ts:364`).
- **Mutantes do delta** (na cópia, um por vez, restaurando o arquivo):
  - N1 · `servico.ts:226`, `l.pessoaRef !== null` do conjunto removido · **vivo**
  - N2 · `servico.ts:229`, `l.pessoaRef !== null` das opções trocado por `true` · morto
  - N3 · `servico.ts:229`, `modoEquipe ?` trocado por `true ?` · **vivo**
  - N4 · `servico.ts:239`, filtro da Outra área nos incompletos removido · morto
  - N5 · `servico.ts:263`, setores tirados de `noRecorte` · morto
  - N6 · `servico.ts:230`, equipes do setor escolhido tiradas de `noRecorte` · **vivo**
  - Os vivos não escondem defeito no código atual. Viram A8 e A9.
- **Segurança:** o delta não pede nova rodada.
  - Não há SQL novo, coluna nova nem campo novo na resposta, e a consulta não ganhou entrada.
  - A Outra área já era um agregado sem identificação (`PESSOA_OUTRA_AREA`).
  - O parâmetro `pessoas` dos incompletos manteve a forma: só refs numéricas, porque a Outra área sai antes do `slice`.

## Achados

- A5 (recomendado) server/src/modulos/apontamento/servico.ts:239 · Segue da 1.ª rodada, incompletos por pessoa inteira: terceiro com horas em dois setores leva ao setor A o card incompleto do quadro de B, e o conjunto sai de linhas (todo o histórico), não de noRecorte. Cartão ao arquiteto: predicado por linha nos incompletos.
- A7 (recomendado) server/src/modulos/apontamento/servico.ts:239 · A Outra área entra nas horas do modo equipe (P-K600-5), mas sai do conjunto dos incompletos: card incompleto só de gente de fora não aparece no setor do quadro. docs/api/apontamento.md:137 não diz isso. Junto do cartão do A5: documentar ou incluir.
- A8 (recomendado) server/tests/apontamento-modo-equipe.test.ts:132 · Mutantes vivos nas opções novas. N3 (servico.ts:229): a linha sem pessoa some das opções sem modo e no modo projeto. N6 (servico.ts:230): equipes do setor escolhido vindas de noRecorte. Falta caso com linha sem pessoa nesses dois ramos.
- A9 (recomendado) server/tests/apontamento-modo-equipe.test.ts:171 · Mutante N1 vivo (servico.ts:226): nenhum teste tem linha sem pessoa com setor ou equipe escolhidos. Sem a guarda, null entra no conjunto e o r.slice(1) dos incompletos quebra com 500.
- A10 (recomendado) server/tests/apontamento-modo-equipe.test.ts:151 · O nome do teste ainda diz "sem Outra área", o contrário da P-K600-5. A asserção não depende disso. Renomear.

## Resultado

Aprovado no head `181f882e`.

- Os bloqueantes A1 e A2 da 1.ª rodada estão resolvidos, e os recomendados A3, A4 e A6 também.
- O A5 segue aberto. A7 a A10 são novos. Todos são recomendados e viram cartão depois do merge.

Na 1.ª rodada (head `c97e77d8`) o parecer foi reprovado, com A1 e A2 bloqueantes (Outra área por inferência e doc da API desatualizada) e A3 a A6 recomendados. O texto completo está em `git show 181f882e:docs/reviews/113-k600-modo-equipe.md`.
