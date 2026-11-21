---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k480-visao-geral-segmento
commit: fc69c44270c3967d4c96ea449053b5bf26662220
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-480 do front, recomendados A1 a A3 da UX do K-466 (E2.47)

Intervalo `be8138e2..646ddccd` do repositório do front (1 commit, `646ddcc` `fix(web): recomendados A1 a A3 da UX do K-466 na Visão geral (K-480)`, 5 arquivos, +58 −7, dos quais 19 linhas de código fora de teste). Lido com `git diff`.

Ferramentas: o repositório do front não tem CI com jobs (parecer `k430-playwright-versao.md`) e a branch não tem PR, então não há CI de head para citar; a suíte inteira fica para o PR. Pronto inteiro, cobertura completa e e2e não rodados (restrição do brief). Rodado aqui: `npx vitest run src/features/visao-geral/ramos.test.tsx -t "selo da Sustentação"`, 1 de 1 verde.

## O que conferi

- **A1, título do bloco S1 na exportação** (`web/src/features/exportar/modelo.ts:557`): o título vem de `entradaDoCatalogo('S1').nome` ("Primeiro atendimento e restauração"), sem texto duplicado à mão; o teste em `modelo.test.ts:349` fixa o título completo.
- **A2, frase do motivo** (`web/src/features/visao-geral/textos.ts:37`): redação nova sem "na base"; o teste em `ramos.test.tsx:241` passa a proibir `na base` além de `escala_p` e `ac:reprojetar`, e o da exportação acompanha a frase.
- **A3, selo do cartão Sustentação** (`web/src/features/visao-geral/VisaoGeralPage.tsx:119-122`): só troca o texto quando o status da API já é `dentro` e há motivo do S1; o `status` visual continua o de `ROTULO_STATUS.dentro`, e os demais status passam sem mudança. O `motivoS1` só chega ao cartão da Sustentação (`VisaoGeralPage.tsx:394`). Nenhuma regra de status é calculada no front: o selo qualifica o rótulo, não decide meta.
- **Testes do selo** (`ramos.test.tsx:250-273`): cobrem os dois casos pedidos, S1 sem dado real com status `dentro` (texto "Dentro da meta, sem o S1") e S1 avaliado (sem "sem o S1"). A fonte `SemCalibracao` zera a calibração para o selo aparecer, já que o selo de calibração o substitui.
- Regras invioláveis: sem mistura de fonte, sem métrica individual, sem cálculo novo. Credenciais e dados de pessoa fora do alcance do diff.

## Achados

- A1 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:120 · a guarda `n.status === 'dentro'` não tem teste do ramo de falha: com status `atencao` e S1 sem dado real, removê-la mostraria "Dentro da meta, sem o S1" e nenhum teste quebra. Acrescentar o caso `atencao` + S1 sem dado real esperando "Atenção".

## Revalidação (E2.51): head fc69c442

Delta lido: `git diff 646ddccd fc69c442` (1 commit, `fc69c44` `fix(web): volta do K-480 no front, frase no e2e, selo sem o código nu e caso atenção`, 3 arquivos, +28 −3, 1 linha de código fora de teste). Frontmatter: `commit` passa a `fc69c44270c3967d4c96ea449053b5bf26662220`. Sem PR para a branch: a suíte inteira fica para o CI do PR, sem CI verde a citar.

- **Frase do motivo no e2e** (`e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts:7-13`): `FRASE_ESCALA` agora é igual, letra a letra, à de `web/src/features/visao-geral/textos.ts:37`; o comentário diz a origem e por que é literal (o projeto do e2e não importa do web). e2e não rodado (restrição do brief).
- **Selo** (`web/src/features/visao-geral/VisaoGeralPage.tsx:121`): o texto usa `NOME_S1` (`entradaDoCatalogo('S1').nome`, linha 52, o mesmo nome do bloco S1 na linha 162), sem o código nu; o teste em `ramos.test.tsx:267-270` fixa "Dentro da meta, sem Primeiro atendimento e restauração" e proíbe "sem o S1".
- **A1 confirmado e resolvido** (`ramos.test.tsx:278-296`): caso `atencao` com S1 sem dado real espera "Atenção", sem a qualificação, e com o aviso `s1-sem-dado`. Mutante rodado numa cópia do head fora da worktree (guarda `n.status === 'dentro' &&` removida da linha 120): `npx vitest run src/features/visao-geral/ramos.test.tsx -t "selo da Sustentação"` deu `Tests 1 failed | 1 passed`, falha em `ramos.test.tsx:292` (`Unable to find an element with the text: Atenção`). Sem a mutação, 2 de 2 verdes. Mutante morto.

Parecer mantido: **aprovado** no head `fc69c442`, sem achado novo; o A1 acima está resolvido nesta volta e não vira cartão.
