---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o1-wip
commit: cb10bae03e2bf98b15aaa0ce906898a3dba8f701
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-587, o número grande do O1 passa a ser o WIP de hoje (E4.3; classe N)

Branch `fix/113-o1-wip` do repositório do front, head `cb10bae0`, base `3e31eed` (develop local). O `Revisar-sha` do brief, `ce224f15`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `CartaoO1.tsx` (16 inserções, 11 remoções) e `diaria.test.tsx` (+35). Dentro do teto H1. Sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## O que foi lido

- Número grande (`o1-wip-hoje`) = `fmtInteiro(h.total)`; rótulo e `textoCompleto` trazem o limite só quando `h.limite > 0`, senão "sem limite definido". Fecha o "0 de 0" do número grande (E4, decisão 2a).
- "Dias dentro do limite" vira linha secundária (`o1-dias-dentro`), só com limite; percentual só com status `ok`, como antes.
- Frase de leitura: o trecho do limite e o dos dias dentro do limite saem juntos sem limite.
- Nenhum cálculo mudou: o diff não toca `packages/`, contrato, consulta nem formatação; só escolhe qual campo já entregue pela API aparece em destaque. Regras invioláveis intactas (nada por pessoa, nenhuma estatística nova).
- Limite igual a 0 como sinal de "sem limite": no contrato (`packages/contratos/src/schemas.ts:53`) `hoje.limite` é `z.number()`, não anulável; no cálculo (`packages/metricas/src/businessmap/o1.ts:22-25`) é a soma de `limite_wip_fluxo[equipe] ?? 0`. Logo 0 sai quando nenhuma equipe selecionada tem limite configurado. É o sinal de fato, mas implícito: não separa "configurado 0" de "ausente" e, com várias equipes, uma sem limite soma 0 sem aviso (A2). Para esta entrega, `> 0` é a leitura correta.

## Testes (worktree, 2 workers, carga abaixo de 4)

- `diaria.test.tsx`, `ramos.test.tsx`, `bloqueio-sem-dado.test.tsx`: 38 de 38 verdes. Novos: sem limite (número 5, "sem limite definido", nenhum "0 de 0", sem `o1-dias-dentro`) e com limite (número 5, "limite 6", linha secundária presente).

## Mutantes (revisor, cópia por `git archive cb10bae0` em pasta de `mktemp -d`)

- M1 `h.limite > 0` → `h.limite >= 0` (CartaoO1.tsx:38) · espera: falha no unitário · obtido: 1 falhou ("sem limite configurado: ... nunca 0 de 0"), 13 passaram.

## Achados

- A1 (recomendado) web/src/features/operacional/components/CartaoO1.tsx:124 · sem limite, o mesmo cartão segue mostrando a linha "Limite" em 0, a faixa "WIP acima do limite" em todos os dias e "Dias acima do limite no período: N" (linha 149), e o servidor manda `statusMeta: 'fora'` com 20 dias ou mais (`o1.ts:96-101`): contradiz o "sem limite definido" do número grande. Anterior ao K-587 e fora do número grande; esconder série, faixa e contagem quando `limite` é 0, e o status ir a `sem-referencia` no servidor. O dono verá isso na homolog se alguma equipe estiver sem limite.
- A2 (recomendado) packages/contratos/src/schemas.ts:53 (repositório do back) · `hoje.limite` não anulável: o "sem limite" depende de 0 por convenção. Tornar `limite: z.number().nullable()` (como `porColuna[].limite`) e não somar equipe sem limite em silêncio; pesa quando entrar a regra do dono "2 itens por pessoa do time".
