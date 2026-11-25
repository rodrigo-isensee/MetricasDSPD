---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-comp01-estrategico
commit: 6c6ad4a0a8dafec0faf1ea4ba4ef31159ec562a7
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: K-643, e2e COMP-01 sem o E4 na lista de fictícios (E18.100)

Branch `fix/113-comp01-estrategico` do repositório do front, head `6c6ad4a0`, um commit sobre `4bcb89d`. O `Revisar-sha` do brief é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `e2e/tests/complementares.spec.ts`, 2 linhas (o `E4` sai do conjunto `MOCK` e o comentário ganha a razão). Teste só, dentro do teto H1. Sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## Lido

- O E4 é dado real: no `CATALOGO_CARTOES` do `@metricas-dspd/contratos` 0.6.0 (o pin do front, lockfile idêntico ao da worktree usada para a leitura) o cartão `e4` tem `status: 'disponivel'`. Os `mock` do catálogo são `pv1,o22,o26,t13,t14,e6,e8,s8`; o `pv1` é de outra seção e não aparece nos 4 painéis do COMP-01. A lista `MOCK` do teste (`O22, O26, T13, T14, E6, E8, S8`) bate com ela.
- A asserção não foi afrouxada: o ramo `else` continua exigindo `selo-ficticio` com `toHaveCount(0)` para quem não está em `MOCK`; o E4 passa a cair nele, ou seja, exige 0 selos. Nada mais mudou no corpo do teste.
- Sugestão do autor (derivar `MOCK` do catálogo): não recomendo agora. O teste e2e existe para pegar divergência entre o que a interface mostra e o contrato; se a lista vier do mesmo catálogo que a interface usa (`Ficticios.tsx`), o teste vira tautologia e deixa de pegar um selo errado. A lista literal é o oráculo independente, e o custo é este ajuste de 1 id a cada mudança de status, que o próprio teste denuncia (como aconteceu aqui).

## Execução (cópia por `git archive 6c6ad4a` em pasta de `mktemp -d`; `node_modules` da worktree `front-113-amostra`, mesmo lockfile; a worktree indicada está sem `node_modules` e a instalação não grava no sandbox)

- `playwright test tests/complementares.spec.ts -g "COMP-01 /estrategico" --project=chromium --workers=1`: 2 de 2 verdes (1280 px e 375 px).

## Sondas e mutantes (revisor, só na cópia)

- M1 `E4` volta ao conjunto `MOCK` · espera: falha · obtido: 2 de 2 falham (`toHaveText` esperava "Dados fictícios"). A guarda do selo pega o erro nos dois sentidos.
