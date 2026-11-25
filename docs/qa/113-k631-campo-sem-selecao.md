---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k631-campo-sem-selecao
commit: 90cb192f064ad56bf07c5de4b42317b0f083458b
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: campo personalizado sem seleção (K-631, E18.98)

Diff 90ae6597..90cb192f: `allow-list.ts` (+9/-3: `reduzirCamposCustomizados` devolve `valor: null` quando `value` e `values[]` estão vazios), dois arquivos de teste do autor. O normalizador já separava `campo_sem_selecao` (nulo ou vazio) de `campo_fora_do_dominio` (K-393); o defeito estava na fronteira, que gravava `desconhecido` para o campo vazio. Pedido de correção sem especificação de UX: sem plano antecipado; obrigações tiradas do brief.

## Ambiente e limites

- Vitest com `--maxWorkers=2`; sem pronto inteiro; sem PR para a branch: a suíte inteira fica para o CI do PR e este parecer não afirma `bateria` verde.
- Mutantes só numa cópia por `git archive` em pasta de `mktemp -d`, nunca na worktree.
- Teste novo do QA: `server/tests/campo-sem-selecao-qa.test.ts` (23 casos, não commitado; o assistente commita). Ele percorre a cadeia real: `reduzirCamposCustomizados` e depois `colunasDeLista`, conferindo a nota.

## Critério, teste, resultado

| Critério (brief) | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Vazio de cada forma gera `campo_sem_selecao`: `value` ausente, nulo, vazio | QA `value ausente`, `value nulo`, `value vazio`; autor `K-631: campo sem seleção` | vazio de `value` | passou |
| `values` ausente, nulo, lista vazia, só itens nulos ou vazios | QA `values nulo`, `values lista vazia`, `values so itens nulos`, `values so itens vazios`, `value vazio e values vazio` | vazio de `values` e de cada item | passou |
| Valor fora da lista gera `campo_fora_do_dominio` (nunca `campo_sem_selecao`) | QA `value escalar fora`, `value numerico zero`, `value so espaco`, `values com id fora`, `values com um vazio e um fora`, `value objeto`, `values nao e lista` (2); autor `valor presente fora da lista` e o do normalizador | logo fora do vazio: 0, espaço, objeto, lista malformada | passou |
| Valor válido segue igual | QA 5 casos (escalar, texto, `value_id`, vazio antes do válido, `value` vazio com `values` válido); `field_id` fora do domínio segue sem entrar, mesmo vazio | caminho feliz e domínio fechado | passou |
| Nota é contagem, nunca o valor | QA `nota e contagem` (texto recebido não aparece em nota nem em saída) | vazamento de texto livre | passou |

## Vermelho antes do verde

O mutante M8 (remove a linha `if (semSelecao(c)) ...`) equivale à base 90ae6597: com os testes do head, na cópia por `git archive`, `Tests 11 failed | 137 passed (148)`. Com a implementação, 150 de 150 (arquivos do QA, `allow-list` e `normalizador-businessmap`). Os dois arquivos do autor, rodados sozinhos no head: 127 de 127.

## Mutação no código alterado (`allow-list.ts`)

Cópia por `git archive` do head, com 3 arquivos de teste. Controle verde antes e depois.

| Mutante | Mudança | Resultado |
| --- | --- | --- |
| M1 | `vazio` sem `null` | morreu (5 falhas) |
| M2 | `vazio` sem `''` | morreu (4) |
| M3 | `vazio` sem `undefined` | morreu (10) |
| M4 | `&&` vira `\|\|` em `semSelecao` | morreu (24) |
| M5 | `values` só por `vazio()`, sem a lista de itens vazios | morreu (6) |
| M6 | `every` vira `some` | morreu (7) |
| M7 | sem seleção devolve `desconhecido` | morreu (11) |
| M8 | remove o tratamento (igual à base) | morreu (11) |
| M9 | ignora `value` | morreu (13) |
| M10 | remove `Array.isArray` | sobreviveu só com os testes do autor; morreu (2 falhas) com `values` não lista no teste do QA |

Placar final: 10 de 10 mortos com o teste do QA. M10 mostra que a proteção contra `values` não lista (texto ou objeto, que lançaria `TypeError` na coleta) só existe no teste do QA; o arquivo precisa entrar no commit.

## Observação

Item de `values[]` que é objeto sem chave útil (`{}` ou `{ value_id: null }`) conta como seleção presente e sai `desconhecido`, não `campo_sem_selecao`. É coerente com "só itens vazios" (nulo ou texto vazio) do brief. Se o dono quiser tratá-lo como vazio, é pergunta ao usuário, nunca inferência.

## Parecer

Aprovado. Zero bug aberto. O arquivo `server/tests/campo-sem-selecao-qa.test.ts` entra no commit do assistente junto com este parecer.
