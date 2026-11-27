---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: chore/118-grupo-0120
commit: 1cc117c0cb2859c394c256d94a3a28fe06aa8954
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# QA da integracao do grupo 0.12.0 (E6.489)

Cabeca revisada: `b54842565` = `09457c2b6` + merge da `origin/develop` atual (`13d6aded0`; so `.forge/versao`, sem conflito). O merge e meu, local e sem push proprio alem deste parecer; o brief exige a develop atual antes de aprovar. Ordem do dono de 15:35 respeitada: uma suite pg por vez (Postgres descartavel de `scripts/test-pg.sh`), vitest de ate 3 arquivos, `tsc` de um pacote.

## Resultado por obrigacao

| Obrigacao | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| K-623b L2b: projetor e migracoes | `projetor-businessmap.pg` (24), `projetor-businessmap-qa.pg` (6), `migracoes.pg` (4) | verde | esquema/snapshot, projecao da etapa do bug |
| K-600 e L4b: apontamento com modos | `apontamento-modo-equipe.pg` (2); unit `apontamento-modo-equipe`, `apontamento-capacidade-parcial`, `criterios-apontamento` (25), `apontamento-rota` | verde | equipe sem membro vigente = nada (nao "tudo") |
| Dominio BusinessMap (bm:ref-sync) | `dominio-businessmap.pg` (8) | 8 verdes (revalidado em 1cc117c0c) | contagem de linhas gravadas pelo ref-sync |
| `dominio-businessmap.test`, `projetor-businessmap.test`, `metricas.rotulo-coluna`, `dominio-etapa-coluna`, `pessoa-setor-carga` (unit) | 298 testes em 2 lotes de 3 arquivos | verde | n/a |
| K-760: constante unica `METRICA_SETOR_PESSOA` | `criterios-apontamento.test.ts` (9) | verde; mutantes mortos (abaixo) | valor da constante e interpolacao no SQL |
| K-768 (O7 periodo), W2-B3 (O11, T6, O25, O15, bloqueios, prioridade) | `o7.meses-mostrados`, `o25`, `o15.etapas`; `o25`, `bloqueios`, `prioridade` (pacote metricas) | 105 verdes | meses mostrados, Bug interno na vazao de O11 e T6 |
| Tipos | `tsc --noEmit` no `server` | rc 0 | n/a |

A1 resolvido em `f8fc8cf2e`; A2 resolvido em `1cc117c0c` (linha 106 espera `["O15"]`).

## Bug
Registrado neste parecer (o achado A1 e o defeito; teste desatualizado, producao correta: as 7 outras asserções do mesmo arquivo, incluindo a linha de `etapa_deteccao_coluna`, passam).
- Severidade: alta (a suite pg da integracao fica vermelha; o portao nao passa). Responsavel: node-backend.
- Esperado: `sincronizarDominioBm` com `inseridas` igual a soma das listas gravadas. Obtido: `inseridas: 826` contra `480` esperado.

## Provas
- Mutacao K-760 (copia em subpasta do scratchpad, `scratchpad/e6489/mut`, so `criterios-apontamento.test.ts`; controle 9/9 verde):
  - M1 constante em `pessoa-setor/carga.ts` com valor mudado: 1 falha, morreu.
  - M2 `repositorio.ts` com literal divergente no lugar da interpolacao: 2 falhas, morreu.
  - M3 `repositorio.ts` sem a constante na lista do `IN` (linha 178), rodando tambem modo-equipe e rota: 1 falha em 150, morreu.
  - Sobreviventes: 0.
- Vermelho antes do verde: nao se aplica aos testes de integracao (cada item trouxe o seu e foi aprovado na propria branch); o unico teste mudado aqui e o `.pg` de dominio, que falha no HEAD.
- Regressao: nada que estava na develop quebrou; a unica falha e desta integracao (A1).
- Sem CI nesta passada: suite completa fica para o `bateria` do PR; `- ci:` nao gravado.

## Revalidacao (E6.499), head `7a543001b`
Delta: `f8fc8cf2e` (A1) e merge da develop (so o CLAUDE.md). Rodei so `dominio-businessmap.pg` (`scripts/test-pg.sh tests/dominio-businessmap.pg.test.ts`, Postgres descartavel; nenhuma outra suite pg no `ps`) e `tests/dominio-businessmap.test.ts` (116 verdes).
- A1 caiu: a contagem de linhas passa.
- A2 novo, mesma familia (teste desatualizado; producao correta): antes a linha 72 abortava o teste e escondia a 106. O arquivo da L2a declara `versao_criterio.afeta: ["O15"]` (a develop tinha `[]`) e o ref-sync grava O15 (T2.6). Saida: linha 106 `expect(metricas).toEqual([])` recebeu `["O15"]`; `Tests 1 failed | 7 passed (8)`.

## Revalidacao (E6.514), head `1cc117c0c`
Delta: `1cc117c0c` (A2). Rodei so `scripts/test-pg.sh tests/dominio-businessmap.pg.test.ts` (nenhuma outra suite pesada no `ps`): `Test Files 1 passed (1)`, `Tests 8 passed (8)`. A2 caiu.

Parecer: aprovado. Suite completa fica para o `bateria` do PR; `- ci:` nao gravado.
