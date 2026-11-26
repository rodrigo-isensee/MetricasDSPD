---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-recomendados-back
commit: e599f74a972cd275ca822b14d216310531423714
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: recomendados do back, início da janela do Acelerato e prazo do teste lento do O1 (E18.247)

Head e599f74a, base b660c34e (develop). Sem especificação de UX nova. Obrigações: o início da janela do Acelerato (`lerInicioAC`) usa o corte `CORTE_CHAMADOS` de `lerChamados`, sem recuar por chamado fora do recorte, sem equipe ou sem abertura; o início do BusinessMap não muda; o teste lento do O1 passa com o prazo novo e a mesma asserção.

## Limite desta rodada

- Sem PR para a branch: não afirmo CI verde e não uso `.verde` local. Rodei só os cenários do diff (vitest, 1 worker) e o mutante numa cópia por `git archive` em `mktemp -d`, removida ao fim.
- Esta máquina não tem Postgres (`PG_TESTE_URL` ausente, `pg_isready` inexistente): o caso `.pg` que escrevi compila e é carregado, mas fica **pulado** aqui (`describe.skipIf(!url)`, padrão do projeto). Não foi executado contra o banco; quem o executa é o lote com Postgres do assistente ou o CI. Isto não é `skip` para passar a suíte: é a guarda de ambiente de todo `.pg.test`.

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| `lerInicioAC` aplica `CORTE_CHAMADOS` no esquema do Acelerato; `lerInicioBM` não o recebe | `corte-unico.test.ts` "lerInicioAC usa o corte dos chamados..." (do autor, texto da consulta) | WHERE presente; BM sem `fora_do_recorte` | verde; cai com o WHERE removido (abaixo) |
| Chamado fora do recorte, sem equipe ou sem abertura não recua o início; só o dentro do recorte define a data | `qa.recomendados-back.pg.test.ts` (meu, banco real) | base só com excluídos devolve `null`; o mais antigo excluído não vence o mais antigo válido (2026-03-05) | escrito; **não executado** (sem Postgres aqui); pulado |
| Teste lento do O1 passa com o prazo novo, mesma asserção | `painel-real-f6.test.ts` (`limite: 0`, `sem-referencia`, prazo 30 s) | só o prazo muda no diff | verde: 1 arquivo, 68 testes, 52 s, 1 worker |

## Vermelho antes do verde e mutação

Mutante M1 na cópia: `lerInicioAC` sem `WHERE ${CORTE_CHAMADOS}` (equivale à base). Rodado `corte-unico.test.ts`:

```
× lerInicioAC usa o corte dos chamados, no esquema do Acelerato, e o início do BusinessMap não o recebe
AssertionError: expected 'SELECT to_char(min(aberto_em) AT TIME…' to contain 'dim_chamado WHERE aberto_em IS NOT NU…'
Tests  1 failed | 3 passed (4)
```

O teste do autor morre com o mutante. O meu caso `.pg` também cairia nele (o chamado de 2020 passaria a ser o início e o `null` viraria data), mas é inferência: não o vi falhar sem o banco.

## Verde local

- `corte-unico.test.ts` + `qa.recomendados-back.pg.test.ts`: 4 passam, 1 pulado (o `.pg`).
- `painel-real-f6.test.ts`: 68 passam.
- `tsc --noEmit` do pacote server: sem saída (rc=0).

## Pendência para o lote com Postgres

Rodar `qa.recomendados-back.pg.test.ts` (projeto `pg`) e confirmar verde; é a evidência de banco que falta. Sem ela, a aprovação cobre o texto da consulta (provado) e não o comportamento contra dados reais.
