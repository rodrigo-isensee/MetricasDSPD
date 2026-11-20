---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-times-fluxos-ativos
commit: b2e11a94c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# QA: filtro de times só de workflows habilitados (E2.391, regra E2.389)

parecer: aprovado, com a ressalva do A1. Diff `a80c3d5a3..b2e11a94c` (11 arquivos). Sem PR e sem CI: não afirmo suíte inteira verde. Rodei quatro arquivos, um de cada vez, na worktree. O teste pg (`opcoes-equipes-nome-setor.pg.test.ts`) não roda aqui (sem PostgreSQL), então o SQL do filtro não foi executado por mim. Sem `CA-n` de UX: as obrigações vêm da decisão do dono do E2.389.

## Obrigação, teste e resultado
| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| `is_enabled` 0/1/booleano vira `habilitado`; ausente ou estranho vira nulo | `referencia-businessmap.test.ts` "E2.389: is_enabled do workflow vira habilitado..." e "workflows, tipos e colunas fora do formato" | verde (26/26); cai em M3 e M4 | ausente, string `'sim'`, 0 |
| Mudança de `is_enabled` abre vigência nova e fecha a anterior, sem marca de cálculo | mesmo teste E2.389 (`mudancas`, `metricasMarcadas`, `fechar`) | verde | histórico não sobrescrito |
| `is_enabled` passa pela allow-list e nada de pessoa entra | `diagnostico-businessmap.test.ts` "E2.389: is_enabled na allow-list" | verde (34/34) | e-mail e username fora |
| Coluna nasce nula, sem reescrever linha; migração registrada | `migracoes.estatico.test.ts` | verde (23/23) | checksum da 0043 |
| Filtro tira time de workflow desabilitado; nulo fica; vigência anterior habilitada não vale; dois workflows, um habilitado, fica | `opcoes-equipes-nome-setor.pg.test.ts` "E2.389..." (`lerTimesOpcoes` e `lerTimesAtivos`) | não rodado (pg) | nulo, histórico, 2 workflows |
| Regressão do filtro de opções sem pg | `opcoes-equipes-nome-setor.test.ts` | verde (6/6); não cobre o SQL | n/a |

## Provas de mutação (temporária, restaurada)
Cada mutante rodou nos quatro arquivos, um de cada vez. Restauração por `git show HEAD:<arquivo> > <arquivo>` (o `git checkout` falhou: `.git/worktrees` é somente leitura no sandbox) e `git status --short` vazio ao final.

| Mutante | Arquivo | Resultado |
|---|---|---|
| M1 (a): remove `AND w.habilitado IS DISTINCT FROM false` nas duas consultas | `referencia/repositorio.ts` | SOBREVIVE nos 4 arquivos (26, 34, 6, 23 verdes); só o pg o mataria |
| M2 (b, SQL): `IS NOT FALSE AND IS NOT NULL` (nulo passa a desabilitado) | `referencia/repositorio.ts` | SOBREVIVE nos 4 arquivos; só o pg o mataria (caso "Time Nao Lido") |
| M3 (b, coleta): `habilitadoDe` devolve `false` em vez de nulo (acumulado com M2, que ainda estava aplicado) | `businessmap/referencia.ts` | MORTO: 2 testes caem em `referencia-businessmap.test.ts` (E2.389 e "fora do formato") |
| M4 (c): coleta ignora `is_enabled` (`habilitado: null`) (acumulado com M2) | `businessmap/referencia.ts` | MORTO: 1 teste cai (E2.389) |

Observação: M3 e M4 rodaram com M2 ainda no disco, porque restaurei os arquivos só no fim de cada par. M2 não afeta esses arquivos de teste (sobreviveu sozinho), então a morte vem de M3 e M4.

## Só o teste pg cobre
- O filtro SQL de `lerTimesOpcoes` e de `lerTimesAtivos`: desabilitado sai (M1).
- Nulo conta como habilitado (M2).
- Vigência anterior habilitada com a atual desabilitada: o time sai e as duas linhas ficam na base.
- Dois workflows, um desabilitado e um habilitado: o time fica.
- O time desabilitado continua em `ref_time` (histórico intacto).
- A coluna `habilitado` existir no banco migrado (também no `esquema.snapshot.json`).

## Achados
- A1 (recomendado) server/src/modulos/referencia/repositorio.ts:20 · M1 e M2 sobrevivem fora do pg: o filtro novo (regra do dono) só tem teste que exige PostgreSQL. Confirmar o `opcoes-equipes-nome-setor.pg.test.ts` verde no CI do PR antes de aprovar o merge.
