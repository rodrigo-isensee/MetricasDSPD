---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k543-links-paineis
commit: 2af66cebf543f79628eac1a820f1dd5f06d6f90f
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: K-543, e2e dos links dos painéis com 44 px no toque (E1.264)

Diff lido: `84a4fcc...2af66ce` (2 arquivos de teste, +33 −0; zero linhas de código de produção, dentro do teto H1, um comportamento só). O `Revisar-sha` do brief (`9084c835`) é do repositório principal e não existe neste; revisei o head da branch, `2af66ce`. Sem MR para a branch: a suíte inteira, o pronto e o CI ficam para o MR; este parecer não afirma CI verde.

Origem: A2 e A3 do review E1.206 e A1 do QA E1.207 (K-444).

## O que foi rodado

Tudo numa cópia por `git archive 2af66ce` na pasta temporária, com carga de 1 minuto abaixo de 4 em cada rodada; a worktree não foi tocada além deste parecer.

- `prettier --check` nos 2 arquivos: limpo.
- `tsc --noEmit -p e2e/tsconfig.json`: rc=0, sem saída (fecha a pendência do autor "tsc do e2e sem saída clara").
- `vitest run --maxWorkers=2 src/features/visao-geral/visao-geral.test.tsx`: 12/12.
- e2e do spec, build mock, porta própria, 1 worker, projetos `chromium` e `celular-chromium`: 14/14 (fecha a pendência "e2e não rerodado após o prettier": o arquivo commitado é o formatado).

## Mutantes

- M1 `VisaoGeralPage.tsx:244` sem `alvo`: morto no vitest (`ei-resumo-fl1: toHaveClass("alvo")`) e no e2e de `/` (4 links a 20 px: um por nível do resumo da espera invisível, o mesmo `Link` renderizado 4 vezes). Isso explica as "4 falhas extras no mutante 1" do autor: não é defeito, é um mutante num componente repetido.
- M2 `CartaoT4.tsx:125` sem `alvo`: morto no e2e de `/tatico` ("Veja o lead time (T1) 146x20").
- M3 `BlocoSustentacao.tsx:58` sem `alvo`: **sobrevive**. O link "Abrir a aba Sustentação" fica na visão Resumo de `/operacional` (padrão), e o spec mede só `/operacional?cadencia=semanal`. Ver A1.

## Sondas

- S1 · M3 aplicado, spec com a rota `/operacional` · espera: falha · obtido: falha, "Abrir a aba Sustentação 145x16"
- S2 · build limpo, spec com a rota `/operacional` · espera: verde · obtido: verde (1/1)

## Leitura

- Faz o que o cartão pede: a varredura dos links sozinhos sai de `/ajuda` para três rotas de painel (A2 do E1.206 e A1 do QA) e a Visão geral ganha a asserção de classe do item de amostra (A3).
- O teste de varredura afirma mínimo de itens (`medidas.length > 0`) e confirma o toque emulado antes de medir; o vitest falha se um nível não tiver link (`getAllByRole`). Não há teste vazio.
- A mensagem de falha nomeia o link e a medida: o defeito aparece legível no relatório.
- Commit único, Conventional Commits em português, escopo coerente.

## Achados

- A1 (recomendado) e2e/tests/mob-links-toque-k444.spec.ts:39 · A visão Resumo de `/operacional` (padrão da rota) fica fora da varredura; o link de `BlocoSustentacao.tsx:58`, citado no A2 do E1.206, sobrevive ao mutante (S1). Incluir `'/operacional'` na lista de rotas: passa no build limpo (S2) e mata o M3. Outras telas com links sozinhos (`/estrategico`, `/sustentacao`, `/apontamento`) também ficam sem medida; não bloqueia, porque o A2 pedia estender a pelo menos uma rota de painel e o cartão o cumpre.
