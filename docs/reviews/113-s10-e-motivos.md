---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-s10-e-motivos
commit: 2d6a06255b5ae44d5965fe51fd13962b40af1a08
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: S10 abre na prioridade com dado e explica a fila (40a); frases dos motivos do O22 e do O12 (E18.64)

Commit `7f1510a` do repositório do front (`fix(web): S10 abre na prioridade com dado e explica a fila (40a); frases dos motivos do O22 e do O12 (113)`), sobre `4bcb89d` (develop do front). O `commit` do frontmatter é o `Revisar-sha` do brief (repositório do back). Diff: 4 arquivos, +100 −37; 2 de código (`sustentacao.tsx`, cerca de 20 linhas novas fora a reindentação; `fraseDoMotivo.ts`, +7) e 2 de teste. Um commit, mensagem em Conventional Commits. Dentro do teto H1.

## Conferência

- **Decisão 40a (DECISÃO DO DONO 2026-11-24 20:47).** O S10 segue só com Incidente: o diff não toca filtro, consulta nem contrato. A linha `resumo-S10` diz em palavras simples que incidente raramente passa pela fila de atribuição e mostra quantos passaram por prioridade (`fmtInteiro(p.n)`), como a 40a pede. A abertura usa a escolha do usuário, depois a primeira prioridade com `n > 0`, e só então a primeira da lista (`sustentacao.tsx:225-228`); com tudo vazio, cai na P1 e mostra a amostra insuficiente, como antes.
- **Nenhum cálculo novo.** Os percentis seguem vindo do back (`estatistica.valor`); o front só escolhe qual prioridade exibir. O mínimo de 20 continua decidido pelo `status` da estatística, e não pelo `n` do resumo. A contagem por prioridade é de chamados, não de pessoa (ADR 0020); só Acelerato, sem mistura com o BusinessMap.
- **Frases dos motivos.** O O22 ganha frase própria e o O12 também; as duas dizem o mesmo que o texto do contrato (`origem.d.ts:26` e `:83`), com maiúscula e ponto. O motivo do O12 continua sem nome nem pessoa.
- **Teste de cobertura dos motivos** (`fraseDoMotivo.test.ts:90`): percorre os `MOTIVO_` exportados do contrato, tira os rótulos de categoria e o export obsoleto, e afirma um mínimo de itens (`> 10`), então não passa vazio (checklist 11). Motivo novo no contrato sem frase passa a quebrar o teste, que era a causa do O22 cair na frase genérica (cartão K-628).
- **Acessibilidade:** o resumo é um `<p>` de texto antes do seletor; o seletor e o histograma não mudaram.

## Achados

- A1 (recomendado) web/src/lib/fraseDoMotivo.ts:42 · a data "16/11/2026" repete à mão a `O12_INICIO_RESPONSABILIDADE` exportada do contrato; se a data mudar lá, a frase fica velha sem teste quebrar. Interpolar a constante, como o contrato já faz no próprio motivo.

## Suíte

Arquivos tocados, vitest do web com 1 worker (`--maxWorkers=1`) no head `7f1510a`: `fraseDoMotivo.test.ts` e `ramos.test.tsx`, 2 arquivos, 57 testes verdes. Não há PR para a branch: a suíte inteira fica para o CI do PR, e este parecer não afirma CI verde.

Mutantes numa cópia por `git archive` em pasta de `mktemp -d` (nunca na worktree):

- M1 · `sustentacao.tsx:227`, sem o `find((p) => p.n > 0)` (volta a abrir sempre na P1) · morto pelo teste "S10 com P1 vazia abre na primeira prioridade com dado".
- M2 · `fraseDoMotivo.ts:39`, sem a entrada do O22 · morto por "o motivo O22 aguardando a carga tem a frase própria" e por "todo MOTIVO_ de sem dado exportado do contrato tem frase própria".
