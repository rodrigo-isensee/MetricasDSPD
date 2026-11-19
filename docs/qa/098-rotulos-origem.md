---
tipo: qa
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-a2-rotulos-origem
commit: c3cba39dc78fb5e60b596eb5a06287df91fd1594
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# QA: rótulos da origem do recorte do Acelerato (098, E1.26)

parecer: aprovado para E1.26. Os três arquivos de teste pedidos passam no head c3cba39d (34, 19 e 17 testes, rc=0, um de cada vez). Mutante 1 (tira o espaço final da equipe 103) cai em `dominio-acelerato-real`. Mutante de "valor no erro" na forma realista (valor em `coluna`) cai em `acelerato-allow-list` (2 testes). A forma `valor: nome` sobrevive, mas é equivalente (ver abaixo). Limites: suíte inteira e `.pg.` ficam para o CI do PR; sem `forge-testes --vermelho`; não li `.env` nem a base.

## Diff contra a obrigação
Diff base 5c313531..c3cba39d: rótulo 103 com espaço final em `docs/architecture/fontes/acelerato-dominio.json`; `conferirRecorte` em `server/src/modulos/acelerato/allow-list.ts` passa a citar só o nome da coluna que divergiu; 2 testes novos em `acelerato-allow-list.test.ts` e 1 em `dominio-acelerato-real.test.ts`.

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Rótulo da 103 igual à origem, com espaço final | `dominio-acelerato-real`: "rótulos do recorte iguais ao texto da origem..." | espaço final (limite de texto) | passa; cai sem o espaço (M1) |
| Erro do recorte diz qual das 6 colunas divergiu, sem valor | `acelerato-allow-list`: "fora-do-recorte diz qual campo divergiu" (chave e nome de tipo, organização, equipe; `MARCADOR` fora do JSON) | valor de origem não vaza | passa; cai com valor em `coluna` (M3) |
| Nome sem o espaço final é recusado | `acelerato-allow-list`: "rótulos do dicionário iguais ao texto da origem" | espaço final | passa; cai em M3 |
| Sem regressão no apoio | `apoio-l9c` | n/a | passa (17) |

## Execução (head c3cba39d, worktree com node_modules)
```
=== acelerato-allow-list   Test Files 1 passed | Tests 34 passed (34)   rc=0
=== dominio-acelerato-real Test Files 1 passed | Tests 19 passed (19)   rc=0
=== apoio-l9c              Test Files 1 passed | Tests 17 passed (17)   rc=0
```

## Mutantes (cópia em TMPDIR, árvore do autor intocada)
```
M1 json: "PROJETO NOVA ERA " -> "PROJETO NOVA ERA" (rótulo da 103 sem espaço final)
  acelerato-allow-list   Tests 34 passed         rc=0
  dominio-acelerato-real FAIL "rótulos do recorte iguais ao texto da origem..."
      AssertionError: expected 'PROJETO NOVA ERA' to be 'PROJETO NOVA ERA '   Tests 1 failed | 18 passed  rc=1
  apoio-l9c              Tests 17 passed         rc=0
  => morto.

M2 allow-list.ts:113 { ..., coluna: colunaNome } -> { ..., coluna: colunaNome, valor: nome }
  acelerato-allow-list 34 passed rc=0 | dominio-acelerato-real 19 passed rc=0 | apoio-l9c 17 passed rc=0
  => sobrevive, EQUIVALENTE: `ErroColeta` (erros.ts:54-60) copia só entidade, idOrigem e coluna do detalhe; a chave `valor` é descartada
     e nada chega ao erro (o tipo `DetalheErro` também não a aceita). A guarda real é o construtor.

M3 allow-list.ts:113 { ..., coluna: colunaNome } -> { ..., coluna: nome } (valor da origem no lugar da coluna)
  acelerato-allow-list FAIL x2: "fora-do-recorte diz qual campo divergiu..." e "rótulos do dicionário iguais ao texto da origem..."
      AssertionError: expected { codigo: 'fora-do-recorte', ... } to match object   Tests 2 failed | 32 passed  rc=1
  dominio-acelerato-real 19 passed rc=0 | apoio-l9c 17 passed rc=0
  => morto.
```

Mutante 2 equivalente aceito por este QA: o vazamento só é possível pelos três campos que o construtor copia, e o M3 cobre o único que aceita texto livre (`coluna`, até 400 caracteres de `[A-Za-z0-9_.,]`). Observação sem bloqueio: o teste usa `MARCADOR-X` (hífen), que o filtro de `coluna` rejeitaria; o M3 morre pela asserção de `coluna` (valor diferente do nome da coluna), não pelo filtro.
