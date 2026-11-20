---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k128-mock-com-tambem
commit: 8757a904c7570680028a35d7871f1c0e5293ebd8
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-128 do front, COM_TAMBEM do mock com T11, T13 e T14 (E2.422, revalidado em E2.441)

## Revalidação (E2.441): delta `fd20f1ca..8757a904`

Lido com `git diff fd20f1ca 8757a904 -- web/`: só `web/src/data/mock/nucleoMock.paridade.test.ts` (+14 −3); o resto do delta é este parecer e o do QA. Código de produção intocado.

- **A1 resolvido.** `filtrosDe` (`nucleoMock.paridade.test.ts:89-94`) acrescenta para o T14 um filtro com a primeira equipe da base (`lib.slug`); base sem equipe lança erro em vez de pular o caso. Rodado no head: 8 de 8 verdes. Mutante sem `'T14'` em `COM_TAMBEM` de `nucleoMock.ts`, numa cópia fora da worktree (`git archive HEAD`, `node_modules` por link): 2 testes caem (sementes `undefined` e `12345`), com `AssertionError: T14 {"equipe":["erp-protheus"],...}: expected { base: { n: +0, … } } to strictly equal { base: { n: 362, … } }`. Morto, e pela razão certa.
- **A2 resolvido.** A cópia da lista saiu: `COM_TAMBEM` do teste (`:73`) é `fonteDaMetrica(id) === 'businessmap'`. Toda métrica do BusinessMap recebe `tambem` na referência e a paridade segue verde, o que prova que a biblioteca ignora a extensão onde não a lê; id esquecido na produção quebra a paridade. O Acelerato não recebe a extensão do BusinessMap: sem mistura de fontes.
- **Tamanho.** 0 linhas de código de produção; nenhuma guarda de produção mudada.

## Review anterior (head `fd20f1ca`, reprovado pelo A1)

Intervalo `gitlab-front/develop...fd20f1ca` do repositório do front (1 commit, `fd20f1c` `fix(web): COM_TAMBEM do mock com T11, T13 e T14 (K-128)`, 2 arquivos, +14 −5). Lido só com `git diff`, `git log` e `git rev-parse`. Ferramentas citadas, sem refazer: parecer do QA `docs/qa/110-k128-mock-com-tambem.md` (aprovado, 9 arquivos verdes um a um, mutante M1 sem T13 derrubado). Sem PR nem CI com jobs no front: a suíte inteira fica para o CI do PR.

- **Correção.** `@metricas-dspd/metricas` 0.3.0 (`calcular.js:43-46`) passa `c.tambem` a `calcularT11`, `calcularT13` e `calcularT14`; antes do commit o núcleo do mock não montava `tambem` para esses ids, e as três métricas calculavam como "sem extensão" (T11 vazio com `historicoCurto`, T13 sem vínculos, T14 com todo projeto oculto). Os dados vêm de `mock.gerarExtensaoTambemMock` do pacote `@metricas-dspd/mock` 0.3.0 (`web/package.json:37`), o mesmo gerador já usado por E6, E8, O22 e O26: nenhum dado inventado no front.
- **Regras invioláveis.** `ExtensaoTambemBM` é só BusinessMap e T11, T13 e T14 são métricas do fluxo: sem mistura com o Acelerato. A regra dos 20 fica na biblioteca (`t11.js:65`, taxa do T14 por `core/estatistica`); o front não decide amostra. O T14 conta só `meu` x `outro` x `sem valor`, sem nome de outra equipe nem contagem de pessoas (cabeçalho de `t14.js`): o diff não cria comparação entre times.
- **Comentário de contrato.** `nucleoMock.ts:56-61` diz corretamente que T13 e T14 estão em `COM_EXTENSAO_MOCK` e que o T11 lê `entradasSazonais` sem ser rotulado como fictício (o T11 não está em `COM_EXTENSAO_MOCK`, `contratos/dist/cartoes.js:22-31`).
- **Tamanho.** 13 linhas de código, um comportamento. Nenhuma linha de guarda mudada: só pertença a um conjunto.
- **Mutantes** (um id retirado de `COM_TAMBEM` em `nucleoMock.ts` por vez): sem `T11` e sem `T13`, 2 testes caem; sem `T14`, 8 de 8 verdes no head `fd20f1ca` (A1, agora resolvido). A2 (cópia da lista no teste) resolvido no mesmo delta.

## Achados

- A3 (recomendado) web/src/data/mock/nucleoMock.ts:59 · O comentário manda atualizar a lista "aqui e no teste de paridade", mas o teste não tem mais lista (A2). Trocar por: a paridade derruba o id esquecido aqui.

## Pode seguir?

Sim, no head `8757a904`. A1 e A2 resolvidos; o A3 vira cartão depois do merge. A suíte inteira fica para o CI do PR.
