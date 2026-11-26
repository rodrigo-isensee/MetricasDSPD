---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-eifl1-textos
commit: 931dda5238f9fdb61158dc47991fc07b28967be9
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: textos novos da Espera invisível do Operacional, EI-FL1 (E18.80, revalidação E18.88)

Branch do front `feature/113-eifl1-textos`. 1.ª rodada em `7d63334` (reprovado, A1 e A2); esta revalidação lê só o delta `7d63334..931dda5` (`forge-check parecer delta`). O `Revisar-sha` do brief (`8e92fa7`) é do repositório do back; o campo `commit` acima é o head revisado aqui. Referência: Parte 1 de `docs/ux/113-ei-fl1-e-cfd.md` (branch `docs/113-ux-ei-cfd` do back) e a revisão de UX `docs/ux/113-eifl1-textos-revisao.md`. Sem MR: a suíte inteira fica para o CI; este parecer não afirma CI verde.

## Delta lido (7d63334..931dda5)

No domínio, segundo `forge-check parecer delta`: `e2e/tests/espera-invisivel-nos-paineis.spec.ts`, `web/src/content/termos.test.ts`, `CartaoEI.tsx`, `espera-invisivel.test.tsx`, `notas.ts` e `qa-fl1-frase.test.tsx` (novo, do QA). Código fora dos testes: +6 −2.

- **A1 resolvido.** `TITULO_FL1` separado (`espera-invisivel-nos-paineis.spec.ts:7`) e usado só para `EI-FL1` (linha 115); FL2, FL3 e SUST seguem com `TITULO`. S1 refeita: verde nos 4 painéis e nas 2 larguras.
- **A2 resolvido.** `CartaoEI.tsx:156`: "foram" só com Z arredondado > 1; "1 foi" e "menos de 1 foi" no singular. O regex de `espera-invisivel.test.tsx:89` aceita só as três formas certas; `qa-fl1-frase.test.tsx` fixa "1 foi", "menos de 1 foi" e "2 foram". Mutante M3 (`z > 1` → `z >= 1`) morre.
- **A4 resolvido no código.** `CartaoEI.tsx:158-159`: D é a diferença dos dois valores já arredondados a 1 casa, como pede 1.2; com 248,54 e 247,06 sai "cerca de 1,4" (antes, 1,5). O teste ainda não prova isso (A6).
- **A5 resolvido.** CA-3 ("menos de 1", Z 0,49) e CA-4 (frase "Acima de 50%" com e sem `acimaDe50`) têm teste em `qa-fl1-frase.test.tsx`; M1 e M2, que sobreviviam, agora morrem. O singular "1 dia útil" com D = 1,0 também tem teste.
- **Textos novos da UX (A1, A2, A3, A5, A6 da revisão de UX).** "coluna de compromisso" explicada na nota e na frase; regra da amostra mínima (menos de 20, nenhuma visão publicada) de volta ao "Como se calcula"; unidade "dias úteis" no "leva" do time e em "de cada 100 dias úteis"; rótulo "parte do tempo total da demanda" igual ao texto para leitor de tela; leitura do limite de 50% no "Como ler"; "Exemplo (números de ilustração)". Tudo só em `NOTAS_EI.FL1` e no ramo `nivel === 'FL1'`; o teste "FL2 igual" fixa a frase do FL2.
- **Sem cálculo novo no front.** O único número novo é D arredondado (formatação de dois valores que o servidor entrega; sem tempo, percentil nem Monte Carlo). Regras invioláveis: sem pessoa, sem mistura de fontes, sem ranking.
- **A3 da 1.ª rodada** (título antigo no pacote de contratos do back) fica como estava: cartão.

## Achados

- A6 (recomendado) web/src/features/espera-invisivel/qa-fl1-frase.test.tsx:27 · nenhum teste usa valores com 2 casas: o mutante M4 (`d = v.cliente - v.time`, sem o arredondamento do A4) sobrevive. Acrescentar o caso 248,54 e 247,06 esperando "cerca de 1,4 dias úteis"
- A7 (recomendado) web/src/content/termos.test.ts:97 · `CartaoEI.tsx` entrou na lista fechada do CA-17 sem `TermoDica` ao lado do "(P50)" da frase-resumo (o "P50" já estava em `7d63334`; o termo só é explicado na nota). Pôr a dica de `termos.ts` no "(P50)" da frase ou registrar a exceção no comentário da lista

## Sondas

- S1 · playwright `espera-invisivel-nos-paineis.spec.ts -g "seção com título-pergunta"`, chromium, 1 worker, cópia por `git archive` de `931dda5` · espera: verde · obtido: 8 de 8 verdes (4 painéis × 1280 e 375 px)
- S2 · mutante M4 `d = v.cliente - v.time` (CartaoEI.tsx:159), cópia por `git archive` de `931dda5`, `src/features/espera-invisivel` · espera: algum teste vermelho · obtido: 33 de 33 verdes (sobrevive, A6)
- S3 · mutantes M1 `z === 0` → `z === -1`, M2 `v.acimaDe50 ?` → `true ?`, M3 `z > 1` → `z >= 1`, mesma cópia e testes · espera: algum teste vermelho · obtido: M1 1 vermelho, M2 2, M3 2 (morrem)

## Verificação

- `TZ=UTC vitest run --maxWorkers=2` em `src/features/espera-invisivel` (2 arquivos), `src/content/termos.test.ts` e `src/features/operacional/semanal.test.tsx`, cópia de `931dda5`: 4 arquivos, 65 de 65 verdes.
- A worktree não tem `node_modules` e o `pnpm install` falha no sandbox (store só de leitura); os testes rodaram na cópia do `git archive`, com as dependências de outra worktree do front de lockfile idêntico.
- Suíte inteira não rerrodada; o CI do MR confirma.
- Mensagem do commit `931dda5` sem acentos ("revisao", "concordancia", "titulo"); o squash do MR pode corrigir.

## Parecer

Aprovado em `931dda5`. Os bloqueantes A1 e A2 foram corrigidos, e os recomendados A4 e A5 entraram na mesma volta. A6 e A7 são recomendados e viram cartão depois do merge, junto do A3 da 1.ª rodada.
