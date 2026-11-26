import { classificarApontamento, flagsDaMascara } from '@metricas-dspd/metricas/coletor';
import { describe, expect, it } from 'vitest';
import { lerDicionario } from '../src/modulos/businessmap/apontamento/dicionario.js';

// QA do pedido 113, lote B1 (E18.222): o dicionário REAL (arquivo versionado v5), não um de brinquedo. Frases sintéticas, sem nome de pessoa.
const { arquivo } = lerDicionario();
const prio = new Map(arquivo.subgrupos.map((s) => [s.codigo, s.prioridade]));
const dic = {
  versao: arquivo.versao,
  termos: arquivo.termos.map((t) => ({ prioridade: prio.get(t.subgrupo)!, subgrupo: t.subgrupo, termos: t.termos })),
  regrasPorTipo: [
    { prioridade: 1, subgrupo: 'gestao-backlog-rituais', typeId: '11', condicao: 'sempre' as const },
    { prioridade: 5, subgrupo: 'incidente-sem-detalhe', typeId: '22', condicao: 'sem-comentario' as const },
  ].filter((r) => prio.has(r.subgrupo)),
};
const sub = (c: string | null, typeId: string | null = null) => classificarApontamento({ comentario: c, typeId }, dic).subgrupo;

describe('qa.regularidade-b1.termos: cada termo da 49a e cada plural cai em Ausência', () => {
  const frases = [
    'férias', 'ferias', 'FÉRIAS', 'Férias coletivas', 'minhas férias de julho',
    'folga', 'Folga', 'FOLGA', 'folgas', 'FOLGAS', 'dia de folga.',
    'afastamento', 'afastamentos', 'Afastamento médico', 'AFASTAMENTOS',
    'licença maternidade', 'licenca maternidade', 'LICENÇA MATERNIDADE', 'licenças maternidade', 'licencas maternidade', 'Licença-Maternidade',
    'licença de maternidade', 'Licença de Maternidade', 'licença paternidade', 'licenca paternidade', 'licenças paternidade', 'licencas paternidade', 'LICENÇA PATERNIDADE',
    'licença médica', 'licenca medica', 'LICENÇA MÉDICA', 'licenças médicas', 'licencas medicas', 'Licença Médica',
    'atestado', 'atestados', 'Atestado!', ' atestado. ', 'Atestado médico', 'ATESTADO',
    'Abono de falta', 'abono de horas', 'abonos de faltas',
    'feriado', 'feriados', 'FERIADO', 'Feriado nacional',
    'compensação de horas', 'compensacao de horas', 'COMPENSAÇÃO DE HORAS', 'compensações de horas', 'compensacoes de horas',
    'ponte', 'pontes', 'PONTE', 'Ponte do feriado', 'ponte.',
    'ausência', 'ausencia', 'ausências', 'ausencias', 'AUSÊNCIA', 'Ausencia justificada',
  ];
  for (const f of frases) it('"' + f + '" -> ausencia', () => expect(sub(f)).toBe('ausencia'));
});

describe('qa.regularidade-b1.falsos-positivos: o que parece, mas não é ausência, fica fora', () => {
  const fora = [
    'ponteiro', 'ponteiros', 'Ponteiro nulo', 'licença de software', 'licença do banco', 'licença', 'licenças de uso', 'medição', 'medições', 'medicamento',
    'folgados', 'folgado', 'abonar', 'abono', 'abonos', 'abono salarial', 'compensação', 'compensação financeira', 'atestado de capacidade técnica', 'atestado técnico', 'emitir atestado', 'atestado de comparecimento', 'abono de salário', 'ponteira', 'importe', 'licença e médica', 'médica licença', 'maternidade', 'paternidade',
  ];
  for (const f of fora) it('"' + f + '" -> não é ausencia', () => expect(sub(f)).not.toBe('ausencia'));
  it('licença de software cai em execução técnica (residual), e não some', () => expect(sub('licença de software')).toBe('execucao-tecnica'));
});

describe('qa.regularidade-b1.prioridade: ausência vence as outras regras', () => {
  it('vence regra por tipo "sempre" e termo de trabalho, com acento ou sem, qualquer caixa', () => {
    expect(sub('férias', '11')).toBe('ausencia');
    expect(sub('FOLGA teste reunião análise', '11')).toBe('ausencia');
    expect(sub('reunião de planejamento na ponte', null)).toBe('ausencia');
    expect(sub('teste de homologação e atestado médico')).toBe('ausencia');
  });
  it('sem termo de ausência, as regras de antes seguem iguais', () => {
    expect(sub('teste', null)).toBe('testes');
    expect(sub(null, '11')).toBe('gestao-backlog-rituais');
    expect(sub(null, null)).toBe('nao-classificado');
  });
  it('ausência tem a menor prioridade do dicionário (0)', () => {
    expect(Math.min(...arquivo.subgrupos.map((s) => s.prioridade))).toBe(0);
    expect(prio.get('ausencia')).toBe(0);
  });
});

describe('qa.regularidade-b1.dado: o comentário não chega à base e a marca genérico vale (53b)', () => {
  it('o resultado só tem as 4 chaves e nada do texto', () => {
    const r = classificarApontamento({ comentario: 'licença médica QAMARCADOR-91', typeId: null }, dic);
    expect(Object.keys(r).sort()).toEqual(['flags', 'qtdPalavras', 'subgrupo', 'versaoDicionario']);
    expect(JSON.stringify(r).toLowerCase()).not.toMatch(/qamarcador|licen|medica|médica/);
  });
  it('hora de ausência com até 3 palavras recebe genérico; com 4 ou mais, não', () => {
    expect(flagsDaMascara(classificarApontamento({ comentario: 'férias', typeId: null }, dic).flags)).toEqual(['generico']);
    expect(flagsDaMascara(classificarApontamento({ comentario: 'licença médica hoje', typeId: null }, dic).flags)).toEqual(['generico']);
    expect(flagsDaMascara(classificarApontamento({ comentario: 'licença médica de dois dias', typeId: null }, dic).flags)).toEqual([]);
  });
});

describe('qa.regularidade-b1.versao: v5 abre linhas e não fecha nada', () => {
  it('o arquivo é a v5 e o subgrupo ausência tem 29 termos, sem repetição com os demais', () => {
    expect(arquivo.versao).toBe('2026-11-25-v5');
    const todos = arquivo.termos.flatMap((t) => t.termos);
    expect(new Set(todos).size).toBe(todos.length);
    expect(arquivo.termos.find((t) => t.subgrupo === 'ausencia')!.termos).toHaveLength(29);
  });
});
