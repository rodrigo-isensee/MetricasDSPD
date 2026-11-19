---
tipo: qa
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: feature/098-a2-recorte-todos-os-times
commit: da131a4392a5b3037b0d1da6a20eab75009891f3
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# QA: A2, recorte de todos os times (098, E1.21)

parecer: aprovado para o escopo E1.21. 27 arquivos de teste (565 testes, sem `.pg.`) passam no head da131a43; os 4 mutantes pedidos morrem; o controle restaurado volta a passar. Limites: os testes `.pg.` (E3/E4) e a suíte inteira ficam para o CI do PR; não li a base real nem `.env`. Sem vermelho antes do verde por `forge-testes --vermelho` (o brief pediu mutantes em cópia).

## Escopo e diff contra a obrigação
Diff `d6b64938..da131a43` (9 arquivos): `acelerato-dominio.json` (organizações 3 e 13, 20 equipes), `apoio-l9c.ts` e sua entrada (recorte vem do dicionário), `coletor.ts`, `sql.ts`, critério `098:recorte-todos-os-times` e três testes. Obrigações: decisões do dono P-098-1 (a), 6 (organizações 3 e 13; a 8 fica fora), 11 (série recalculada) e P-110-40 (sem REMOVER EQUIPE nem 00. Geral).

## Critério, teste e resultado
| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| Organizações do recorte = 3 e 13, a 8 fora | `dominio-acelerato-real.test.ts` (recorte, decisão 6); `apoio-l9c.test.ts` T-A2.2 | passa; mutante M1 mata os dois | lista de organizações |
| 20 equipes, únicas, sem REMOVER EQUIPE (10) e 00. Geral (1) | os mesmos dois testes | passa; M2 e M3 matam os dois | tamanho e exclusões da lista |
| Apoio L9-c usa o recorte do dicionário, sem número fixo | `apoio-l9c.test.ts` (placeholders `IN (?, ?)`, 20 equipes, sem `RECORTE_APOIO` no código) | passa | expansão de placeholders |
| Marca T2.6 da série recalculada em todas as métricas de sustentação | `criterios-acelerato.test.ts` CT-49 (12 entradas, 15 métricas da `098`) | passa; M4 mata | marca por métrica |

## Execução (worktree 098-a2, head da131a43)
Comando: `cd server && pnpm exec vitest run <27 arquivos de tests/ com acelerato, dominio, apoio, criterios, metricas-acelerato no nome, sem .pg.>`
```
 Test Files  27 passed (27)
      Tests  565 passed (565)
rc=0
```

## Mutantes (cópia em `$TMPDIR/mut`, sem `.git`, três testes: dominio-acelerato-real, apoio-l9c, criterios-acelerato)
```
M1 organização 13 fora do recorte (JSON)
  FAIL apoio-l9c.test.ts > T-A2.2 ...: expected [ 3 ] to deeply equal [ 3, 13 ]
  FAIL dominio-acelerato-real.test.ts > recorte (pedido 098, decisão 6) ...: expected [ '3' ] to deeply equal [ '3', '13' ]
  Test Files 2 failed | 1 passed; rc=1   -> morreu
M2 reincluir REMOVER EQUIPE (código 10)
  FAIL apoio-l9c.test.ts T-A2.2: length 20 but got 21
  FAIL dominio-acelerato-real.test.ts recorte: length 20 but got 21
  rc=1   -> morreu
M3 reincluir 00. Geral (código 1)
  FAIL os mesmos dois, length 20 but got 21; rc=1   -> morreu
M4 tirar S1 das métricas da marca 098:recorte-todos-os-times
  FAIL criterios-acelerato.test.ts CT-49: metricas toEqual (29 pares em vez de 30); rc=1   -> morreu
Controle (arquivos restaurados): Test Files 3 passed, Tests 41 passed; rc=0
```
Nenhum sobrevivente.

## Achados
- A1 (recomendado) server/tests/dominio-acelerato-real.test.ts:98 · M2 e M3 morreram pelo `toHaveLength(20)`, não pelas asserções de rótulo e código; um troca de equipe (uma sai, REMOVER EQUIPE entra, total 20) só as asserções de rótulo/código pegariam, e não as provei. Mutante de troca sugerido no autor.

## Provas
- PQ-1 (push) e CI: não cumprido; sem commit nem push nesta rodada (brief proíbe). A suíte inteira fica para o CI do PR.
