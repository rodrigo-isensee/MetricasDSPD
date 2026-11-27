import { describe, expect, it } from 'vitest';
import { calcularApontamento, LIMITE_ATIPICO_SEGUNDOS_PADRAO, type LinhaApontamento } from '@metricas-dspd/metricas/businessmap';
import { criarCalendario } from '@metricas-dspd/metricas/core';

// K-807: a prova de que o fim do período, e não a coleta, segura o mês está em apontamento.test.ts (capacidadeMensal direta; pela entrada pública o recorte já tira as linhas de fora do período).
// K-785 (A1 do QA E2.61): a marca parcialAte de capacidadeMensal quando a última coleta ok cai DEPOIS do fim do período e o fim é no meio do mês.
const H = 3600;
const CAL = criarCalendario({ feriados: new Set(['2026-09-07']) }); // segunda, feriado
const linha = (data: string): LinhaApontamento => ({
  pessoaRef: 'p1', data, segundos: H, tipo: { id: '7', rotulo: 'Tarefa' }, equipe: { id: 'time-a', rotulo: 'Time A' }, setor: { id: 'setor-a', rotulo: 'Setor A' },
  projeto: { id: '100', rotulo: 'Projeto A', foraDoEscopo: false }, subgrupo: { id: 'testes', rotulo: 'Testes' }, subtarefa: { id: 'direto-no-card', rotulo: 'Direto no card' }, semIniciativa: false, flags: [],
});
const LINHAS = [linha('2026-08-03'), linha('2026-09-10')];
const PERIODO = { de: '2026-08-01', ate: '2026-09-10' }; // o fim cai no meio de setembro
// Pela entrada pública da biblioteca (calcularApontamento): capacidadeMensal não é exportada fora do pacote.
const capacidadeMensal = (linhas: readonly LinhaApontamento[], cal: ReturnType<typeof criarCalendario>, periodo: { de: string; ate: string }, ultimaColetaOk: string | null) =>
  calcularApontamento({
    linhas, periodo, diario: periodo, filtros: { anomalos: 'incluir' }, nivelMatriz: 'tipo', calendario: cal, limiteAtipicoSegundos: LIMITE_ATIPICO_SEGUNDOS_PADRAO,
    ultimaColetaOk, pessoas: [{ pessoaRef: 'p1', rotulo: 'Pessoa 1', identificada: true }], nomesReais: false,
  }).capacidade.mensal;

describe('K-785: capacidadeMensal, coleta depois do fim do período com o fim no meio do mês', () => {
  it('coleta depois do fim: o período não é cortado pela coleta, o mês termina no fim do período e não leva parcialAte', () => {
    const m = capacidadeMensal(LINHAS, CAL, PERIODO, '2026-09-20');
    expect(m.map((x) => x.mes)).toEqual(['2026-08', '2026-09']);
    expect(m[1]!.parcialAte).toBeNull();
    // setembro conta só até 10/09 (01,02,03,04,08,09,10 = 7 dias úteis), nunca até a coleta de 20/09 (aqui quem corta é a última linha da pessoa, não o fim do período)
    expect(m[1]!.capacidadeSegundos).toBe(7 * 8 * H);
  });
  it('contraste: coleta no próprio fim do período (K-666) marca parcialAte; um dia depois já não marca', () => {
    expect(capacidadeMensal(LINHAS, CAL, PERIODO, '2026-09-10')[1]!.parcialAte).toBe('2026-09-10');
    expect(capacidadeMensal(LINHAS, CAL, PERIODO, '2026-09-11')[1]!.parcialAte).toBeNull();
  });
});
