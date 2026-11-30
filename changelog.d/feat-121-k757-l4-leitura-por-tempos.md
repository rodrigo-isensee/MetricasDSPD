### Alterado

- A leitura dos bloqueios do BusinessMap troca de fonte por base (ADR 0041, L4 do K-757, pedido 121, E1.620): a base que já tem carga inicial com sucesso do coletor `bm-f3/2` (início no máximo em 01/01/2025) passa a ler os bloqueios da lista `block_times`; antes disso segue a comparação entre coletas. Uma fonte só por base, nunca as duas somadas; as linhas das duas fontes continuam gravadas.

### Mudanças de critério de cálculo

- 2026-11-29, `criterio-2026-11-29-bloqueio-por-tempos`: início, fim e motivo do bloqueio passam a vir do histórico de bloqueios do card no BusinessMap (instantes reais, inclusive bloqueios mais curtos que o intervalo entre coletas). Afeta O1, O2, O5, O19, BLOQUEADOS, T1, T2, T10 e T12, que entram em 60 dias de calibração; a correção vale para todo o período, com a marca nesta data. O corte de leitura de 01/11/2026 não muda (P-K757-1 aberta) e passa a valer na leitura da fonte `tempos`, feito na biblioteca (não no SQL): o bloqueio que começou antes entra com início em 01/11 e conta só o tempo depois da data; o que terminou até 01/11 não é lido, para O1, O2, O5, O19, BLOQUEADOS, T1, T2, T10 e T12 (E1.624 e E1.629; decisão provisória do time).
