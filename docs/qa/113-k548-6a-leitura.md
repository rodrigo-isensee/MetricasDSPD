---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k548-6a-leitura
commit: 71bc8ff9b8cbe641fc0b2e80c1eb47c7b42b60bd
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - K548-6a, front lê as respostas pela forma de leitura do contrato (E10.60)

Head `6692d6a` sobre `3ca115e` (o diff de `4bcb89d` a `6692d6a` traz, além do commit, a retirada de arquivos do K-605 L2 que só existem em `4bcb89d`; o commit do K548-6a toca só `HttpFonteMetricas.ts` e o seu teste). O brief traz `Revisar-sha: 2d6a062`, que é o `Base-sha`; revisei o head da branch. Não há especificação de UX com `CA-n`: as obrigações vêm do pedido (E10.42, S1 da ADR 0036). Sem PR: a suíte inteira fica para o CI do PR; não afirmo CI verde.

## Execução

- vitest `src/data`, `src/features/operacional`, `src/features/sustentacao`, 2 workers: 31 arquivos, 386 testes, todos passam (os cartões do Operacional e da Sustentação seguem iguais com o mock).
- Sondas minhas, só numa cópia por `git archive` em pasta `mktemp -d` (não entram na branch): chave nova injetada em todo objeto aninhado do resultado de cada métrica do mock: o schema de leitura aceita as 58 métricas e o resultado volta igual ao mock, sem a chave; `sem-dado-real` com chave a mais segue estado; O2 paginado com chave nova passa. Sem os campos opcionais (`notas`, `faixas*`, `projetosSemInicio`), as 58 métricas do mock validam (só 1 delas traz algum opcional no mock).
- Não rodei e2e: a mudança é só na camada de leitura da resposta, sem tela nova.

## Obrigação -> teste -> resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Chave nova em objeto fechado não derruba a tela | `HttpFonteMetricas.test.ts` "forma de leitura: chave nova ..." (O1) | chave a mais em `hoje` | passa, mas não prova (A1: M1 sobrevive) |
| Valor inválido de verdade segue recusado | mesmo teste (`total: 'muitos'` vira `RESPOSTA_INVALIDA`) | tipo errado | ok |
| Resposta sem campo opcional mostra o vazio certo | sonda minha (58 métricas sem opcionais validam); telas: `ramos.test.tsx` do Operacional e da Sustentação | campo opcional ausente | ok na sonda; sem teste do autor |
| `sem-dado-real` pela forma de leitura | `HttpFonteMetricas.test.ts` (3 testes de `sem-dado-real`) | motivo vazio, estado | ok (M3 derruba) |
| O2 paginado pela forma de leitura | só a sonda minha | chave nova no O2 | ok na sonda (M2 derrubado só por ela) |
| Cartões do Operacional e da Sustentação iguais com o mock | testes das duas features (386 verdes) | n/a | ok |

## Vermelho antes do verde e mutação (cópia `git archive`, só `HttpFonteMetricas.ts`)

Teste do autor (`HttpFonteMetricas.test.ts`) mais minha sonda:

- M1 `SCHEMAS_RESULTADO_LEITURA` trocado pelo `SCHEMAS_RESULTADO` estrito (o núcleo da mudança): 28 de 28 passam com o teste do autor e a sonda em O1, O3 e O14; sobrevive. Com a sonda trocada para O19, T10 e E6 (métricas que o estrito rejeita com chave nova), cai.
- M2 `resultadoO2PaginadoLeitura` trocado pelo estrito: o teste do autor passa; só a minha sonda do O2 derruba.
- M3 `semDadoRealLeitura` trocado pelo `semDadoRealSchema`: cai, mas a morte é por import quebrado no módulo, mais fraca do que parece.

Causa de M1 e M2: medi que o estrito aceita a chave nova em O1 (e em O3 e O14); ele só rejeita 18 métricas (O2, O19, T10 a T14, E6 a E9, O20 a O22, O24 a O26, PV1). O teste novo do autor usa O1, então passa igual com o schema antigo: não falharia sem a implementação.

## Revalidação (delta de 6692d6a a 71bc8ff9, E10.64)

Delta: `HttpFonteMetricas.ts` (imports dinâmicos de `@metricas-dspd/contratos/validacao`, forma de leitura em filtros, critérios, referência, estado e histórico), `api.ts` do apontamento (leitura com import dinâmico) e os testes. Mutantes e build numa cópia `git archive` do head em `mktemp -d`, com `node_modules` ligado por link; na worktree só rodou vitest.

- Controle (head, sem mutante): `HttpFonteMetricas.test.ts` 26 de 26 passam.
- M1 (A1) `SCHEMAS_RESULTADO_LEITURA` trocado pelo `SCHEMAS_RESULTADO` estrito: morre. Cai "forma de leitura: chave nova em objeto fechado (O19) é aceita e ignorada ...", 1 falha e 25 passam. O teste agora usa O19, que o estrito recusa.
- M2 `resultadoO2PaginadoLeitura` trocado por `resultadoO2PaginadoSchema` (estrito): sobrevive, 26 de 26 passam; o autor não somou o caso O2 paginado que A1 pedia (ver A3).
- Chunk inicial (F6, `vite build` mais `scripts/size.mjs`, em cópia): 6692d6a 196.45 KB, 71bc8ff9 195.87 KB, limite 200. Não cresceu (caiu 0.58 KB); `validacao` segue chunk de rota (7.67 para 7.96 KB), fora do `index.html`.
- Testes novos do delta (chave nova nas demais rotas; campo opcional ausente com chave nova; apontamento com chave nova): `HttpFonteMetricas.test.ts` mais `apontamento/api.test.ts` no head, 39 de 39 passam. A2 atendido (`setores` ausente).
- `src/data` e `src/features/apontamento` juntos estouraram o prazo com a máquina carregada; rodei os dois arquivos tocados. Suíte inteira: no CI do PR; não afirmo CI verde.

## Achados

- A3 (recomendado) web/src/data/http/HttpFonteMetricas.test.ts:197 · O2 paginado sem teste de chave nova: M2 (volta ao estrito só no O2) sobrevive; some um caso com itensMeta e chave nova em item. A1 e A2 da 1.ª rodada estão resolvidos.
