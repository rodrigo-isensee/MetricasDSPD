import { describe, expect, it } from 'vitest';
import type { DimCard, IndicadoresCategoria } from '@metricas-dspd/metricas/businessmap';
import { calcularCapacidadeTatico } from '@metricas-dspd/metricas/businessmap';
import { criarCalendario } from '@metricas-dspd/metricas/core';
import type { IndicadorPlacarAcelerato } from '@metricas-dspd/contratos';
import type { RegraCategoria } from '../src/modulos/businessmap/index.js';
import { classificadorDoContexto, contasEPrincipais, entradasPorPessoa, classificarLinhas, doAceleratoParaCruzamento, doBusinessMapParaCruzamento, indicadoresDoContrato, janelaDaConsulta, PessoaSemTotalError, pessoasDoContrato, totalDoTime, ultimoDiaDoMes } from '../src/modulos/capacidade/montagem.js';
import { consultaCapacidadeSchema } from '../src/modulos/capacidade/schemas.js';

// Pedido 119, L9 (E1.103): peças puras da montagem da aba Capacidade. A rota inteira é provada em `capacidade-rota.test.ts`.

const REGRAS: RegraCategoria[] = [
  { id: 'regulatorio-objetivo-obrigacao-legal', ordem: 10, tipoRegra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' },
  { id: 'sustentacao-tipo-chamado', ordem: 20, tipoRegra: 'tipo', valor: 'chamado', categoria: 'sustentacao' },
];

describe('classificarLinhas (P5, nota E1.69)', () => {
  const bruta = (o: Partial<Parameters<typeof classificarLinhas>[0][number]> = {}) => ({ mes: '2026-10', tipo: 'Melhoria', tipoNome: null, objetivo: null, finalidade: null, categoriaTipo: null, apontamentos: 3, segundos: 3600, ...o });
  it('a hora num card de um tipo do mapa_tipos sai com a categoria que o mapa dá a esse tipo', () => {
    const [l] = classificarLinhas([bruta({ tipo: 'Bug', categoriaTipo: 'bug_interno' })], REGRAS);
    expect(l).toMatchObject({ categoriaTipo: 'bug_interno', categoria: 'nao-classificado', mes: '2026-10', segundos: 3600, apontamentos: 3 });
  });
  it('a categoria de investimento vem da primeira regra que casa: objetivo antes do tipo; sem regra, nao-classificado', () => {
    const r = classificarLinhas([
      bruta({ objetivo: 'obrigacao_legal', tipoNome: 'Chamado' }), // objetivo (ordem 10) vence o tipo (ordem 20)
      bruta({ tipoNome: 'Chamado', categoriaTipo: 'requisicao' }),
      bruta({ tipoNome: 'Melhoria' }),
      bruta({ tipoNome: null }),
    ], REGRAS);
    expect(r.map((l) => l.categoria)).toEqual(['regulatorio', 'sustentacao', 'nao-classificado', 'nao-classificado']);
  });
  it('E1.190: a regra de finalidade casa pela Finalidade da linha (campo 52); objetivo ainda vence pela ordem', () => {
    const regras = [...REGRAS, { id: 'f', ordem: 90, tipoRegra: 'finalidade', valor: 'saude_tecnologica', categoria: 'saude-tecnologica' } as (typeof REGRAS)[number]];
    const r = classificarLinhas([bruta({ finalidade: 'Saúde tecnológica' }), bruta({ finalidade: 'saude_tecnologica', objetivo: 'obrigacao_legal' }), bruta({ finalidade: 'Outra' })], regras);
    expect(r.map((l) => l.categoria)).toEqual(['saude-tecnologica', 'regulatorio', 'nao-classificado']);
  });
  it('a regra de tipo compara o nome do tipo (tipoNome), nunca dim_card.tipo (BK1b, E1.176, aceite 7)', () => {
    const r = classificarLinhas([
      bruta({ tipo: 'produto', tipoNome: 'Chamado' }), // dim_card.tipo é 'produto', o nome do tipo casa chamado
      bruta({ tipo: 'Chamado', tipoNome: 'Story' }), // dim_card.tipo diz Chamado, mas o nome do tipo não casa
      bruta({ tipo: 'Chamado', tipoNome: null }),
    ], REGRAS);
    expect(r.map((l) => l.categoria)).toEqual(['sustentacao', 'nao-classificado', 'nao-classificado']);
  });
  it('sem regra carregada tudo cai em nao-classificado, nunca em chute; não muda a lista recebida', () => {
    const entrada = [bruta({ tipoNome: 'Chamado' })];
    const copia = JSON.stringify(entrada);
    expect(classificarLinhas(entrada, []).map((l) => l.categoria)).toEqual(['nao-classificado']);
    expect(JSON.stringify(entrada)).toBe(copia);
  });
});

describe('classificadorDoContexto (o categoriaDe que a rota passa ao L6)', () => {
  const card = (o: Partial<DimCard> & { card_id: string }): DimCard => ({ tipo: 'Melhoria', objetivo_estrategico: null, card_pai: null, eh_subtarefa: false, ...o }) as DimCard;
  it('usa o próprio card; a subtarefa segue o card dela (pela cadeia card_pai)', () => {
    const story = card({ card_id: 'S1', objetivo_estrategico: 'obrigacao_legal' });
    const sub = card({ card_id: 'T1', eh_subtarefa: true, card_pai: 'S1', tipo: 'Chamado' });
    const solta = card({ card_id: 'T2', eh_subtarefa: true, card_pai: 'XX' });
    const porId = new Map([story, sub, solta].map((c) => [c.card_id, c]));
    const de = classificadorDoContexto(porId, REGRAS);
    expect(de(story)).toBe('regulatorio');
    expect(de(sub)).toBe('regulatorio'); // não o 'sustentacao' do tipo da subtarefa
    expect(de(solta)).toBe('nao-classificado'); // sem card acima, não há de onde classificar
    expect(de(card({ card_id: 'C', tipo: 'Chamado' }))).toBe('sustentacao');
  });
  it('lembra o resultado por card (o L6 o chama por categoria e por mês) e para na profundidade máxima', () => {
    const cadeia = Array.from({ length: 30 }, (_, i) => card({ card_id: `N${String(i)}`, eh_subtarefa: true, card_pai: `N${String(i + 1)}` }));
    const de = classificadorDoContexto(new Map(cadeia.map((c) => [c.card_id, c])), REGRAS);
    expect(de(cadeia[0] as DimCard)).toBe('nao-classificado');
    expect(de(cadeia[0] as DimCard)).toBe('nao-classificado');
  });
});

describe('indicadoresDoContrato (L6 na forma estrita do contrato)', () => {
  it('janela só com início e fim, entregas somadas, prazos do O12 e ciclo só P50, P85 e P95 (ou nulo)', () => {
    const cat = (categoria: string, ciclo: unknown) => ({
      categoria, entregas: { semanas: [{ itens: 2 }, { itens: 5 }] }, prazos: { totais: { acordos: 4, vencidos: 1 } },
      n: 7, amostraPequena: true, aviso: 'aviso', ciclo, estoqueDividaTecnica: 3,
    });
    const r = indicadoresDoContrato({
      janela: { inicio: '2026-08-09', fim: '2026-10-31', unidade: 'semanas', quantidade: 12 },
      categorias: [cat('discovery', { p50: 1, p85: 2, p95: 3, media: 9 }), cat('consultoria', null)],
      regulatorioNoPrazo: { acordos: 4, noPrazo: 3 },
      obrigacaoLegal: { n: 1, total: 2, pct: null, amostraPequena: true, aviso: 'x' },
    } as unknown as IndicadoresCategoria);
    expect(r.janela).toEqual({ inicio: '2026-08-09', fim: '2026-10-31' });
    expect(r.categorias[0]).toEqual({
      categoria: 'discovery', entregas: { itens: 7 }, prazos: { acordos: 4, vencidos: 1 }, n: 7, amostraPequena: true, aviso: 'aviso', ciclo: { p50: 1, p85: 2, p95: 3 }, estoqueDividaTecnica: 3,
    });
    expect(r.categorias[1]?.ciclo).toBeNull();
    expect(r.regulatorioNoPrazo).toEqual({ acordos: 4, noPrazo: 3 });
    expect(r.obrigacaoLegal).toMatchObject({ n: 1, total: 2 });
  });
  it('categoria fora da lista única do contrato é erro do servidor, nunca id solto na resposta', () => {
    const fora = { janela: { inicio: '2026-08-09', fim: '2026-10-31' }, categorias: [{ categoria: 'inventada' }] } as unknown as IndicadoresCategoria;
    expect(() => indicadoresDoContrato(fora)).toThrow(/Categoria fora do contrato/);
  });
});

describe('pessoasDoContrato (R12-4, A1)', () => {
  const calculo = (refs: string[]) => calcularCapacidadeTatico({
    pessoas: refs.map((r, i) => ({ pessoaRef: `p${r}` as `p${number}`, dias: [{ data: '2026-10-05', segundos: 1000 * (i + 1) }], vigencias: [{ de: '2026-01-01', ate: null }] })),
    calendario: criarCalendario({ feriados: new Set<string>() }), periodo: { de: '2026-10-05', ate: '2026-10-05' },
  });
  it('com o nome ligado: ordem alfabética do nome; nome ausente ou vazio vira "Pessoa não identificada"', () => {
    const refs = ['10', '9', '2', '5'];
    const r = pessoasDoContrato(refs, new Map([['10', 'Carla'], ['9', 'Ana'], ['2', 'Bruno'], ['5', '']]), true, calculo(refs));
    expect(r.map((p) => p.nome)).toEqual(['Ana', 'Bruno', 'Carla', 'Pessoa não identificada']);
    // o total de cada um é o dele: as apontadas seguem a pessoa, não a posição de entrada
    expect(r.map((p) => p.totais.apontadas)).toEqual([2000, 3000, 1000, 4000]);
  });
  it('com o nome desligado: ordem de pessoa_ref e "Pessoa n" pela posição, sem ler nome', () => {
    const refs = ['10', '9', '2'];
    const r = pessoasDoContrato(refs, new Map([['10', 'NAO-DEVE-SAIR'], ['9', 'NAO-DEVE-SAIR'], ['2', 'NAO-DEVE-SAIR']]), false, calculo(refs));
    expect(r.map((p) => p.nome)).toEqual(['Pessoa 1', 'Pessoa 2', 'Pessoa 3']);
    expect(r.map((p) => p.totais.apontadas)).toEqual([3000, 2000, 1000]); // refs 2, 9 e 10
    expect(JSON.stringify(r)).not.toContain('NAO-DEVE-SAIR');
  });
  it('pessoa da lista sem total no cálculo: erro tipado, nunca um undefined na resposta (A6)', () => {
    expect(() => pessoasDoContrato(['1', '2'], new Map(), false, calculo(['1']))).toThrow(PessoaSemTotalError);
  });
  it('a pessoa leva os percentuais e os dias úteis nominais (F = B) e nunca custo nem os campos só do total', () => {
    const [p] = pessoasDoContrato(['1'], new Map(), false, calculo(['1']));
    expect(Object.keys(p!.totais).sort()).toEqual(['amostraPequena', 'apontadas', 'ausencia', 'coberturaPct', 'diasNominais', 'disponibilidadePct', 'disponivel', 'extras', 'nominal'].sort());
    expect(p!.totais).toMatchObject({ diasNominais: 1, amostraPequena: true, nominal: 31680, apontadas: 1000, disponivel: 1000 });
    expect(p!.totais.disponibilidadePct).toBeCloseTo((1000 / 31680) * 100);
    expect(JSON.stringify(p)).not.toMatch(/custo|reais|valorHora/i);
  });
  it('o total do time leva trabalhadas = disponível + extras e as apontadas fora da vigência (O2, O3)', () => {
    const t = totalDoTime(calculo(['1', '2']).time);
    expect(t.trabalhadas).toBe(t.disponivel + t.extras);
    expect(t.apontadasForaDaVigencia).toBe(0);
  });
  it('nome acima do teto é cortado (a resposta inteira não cai em 500)', () => {
    const r = pessoasDoContrato(['1'], new Map([['1', 'x'.repeat(500)]]), true, calculo(['1']));
    expect(r[0]?.nome).toHaveLength(200);
  });
});

describe('janelaDaConsulta e consulta (R12-3, A5)', () => {
  const consulta = (o: Record<string, string> = {}) => ({ equipe: 'time-alfa', de: '2026-10-01', ate: '2026-10-31', ...o });
  it('o período termina em hoje (dia ainda não vivido não é ausência) e o mês padrão é o do fim', () => {
    expect(janelaDaConsulta(consulta({ ate: '2026-12-31' }), '2026-11-02')).toEqual({ periodo: { de: '2026-10-01', ate: '2026-11-02' }, mes: '2026-11' });
    expect(janelaDaConsulta(consulta(), '2026-11-02')).toEqual({ periodo: { de: '2026-10-01', ate: '2026-10-31' }, mes: '2026-10' });
    expect(janelaDaConsulta(consulta({ mes: '2026-09' }), '2026-11-02').mes).toBe('2026-09');
  });
  it('início ou mês no futuro: 400 com mensagem fixa, sem eco do valor', () => {
    for (const c of [consulta({ de: '2026-12-01', ate: '2026-12-31' }), consulta({ mes: '2026-12' })]) {
      try { janelaDaConsulta(c, '2026-11-02'); expect.unreachable(); } catch (e) {
        expect(e).toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
        expect(JSON.stringify(e)).not.toMatch(/2026-12/);
      }
    }
  });
  it('teto de 366 dias inclusive; 367 e fim antes do início recusados; chave a mais, equipe múltipla e data inexistente também', () => {
    const ok = (o: Record<string, string>) => consultaCapacidadeSchema.safeParse(consulta(o)).success;
    expect(ok({ de: '2026-01-01', ate: '2026-12-31' })).toBe(true); // 365 dias
    expect(ok({ de: '2025-11-02', ate: '2026-11-02' })).toBe(true); // 366 dias (inclusive nas duas pontas)
    expect(ok({ de: '2025-11-01', ate: '2026-11-02' })).toBe(false); // 367
    expect(ok({ de: '2026-10-31', ate: '2026-10-01' })).toBe(false);
    expect(ok({ de: '2026-02-30' })).toBe(false);
    expect(ok({ pessoa: 'p1' })).toBe(false);
    expect(ok({ equipe: 'a,b' })).toBe(false);
    expect(ok({ equipe: 'Time Alfa' })).toBe(false);
    expect(ok({ mes: '2026-13' })).toBe(false);
    expect(consultaCapacidadeSchema.safeParse({ equipe: ['a', 'b'], de: '2026-10-01', ate: '2026-10-31' }).success).toBe(false);
    // A1 (G3): sem equipe é o total do departamento; `todas` também é aceito
    expect(consultaCapacidadeSchema.safeParse({ de: '2026-10-01', ate: '2026-10-31' }).success).toBe(true);
    expect(ok({ equipe: 'todas' })).toBe(true);
  });
  it('último dia do mês, inclusive fevereiro de ano bissexto', () => {
    expect([ultimoDiaDoMes('2026-10'), ultimoDiaDoMes('2026-02'), ultimoDiaDoMes('2028-02')]).toEqual(['2026-10-31', '2026-02-28', '2028-02-29']);
  });
});

describe('entrada dos cruzamentos (L9b-2): só projeção dos campos já calculados', () => {
  it('BusinessMap: sem fonte vira semDado, o n e a direção seguem e a direção de contexto some', () => {
    const base = { id: 'custo-administrativo', rotulo: 'x', unidade: 'reais' as const, origem: 'businessmap' as const, atual: 280, base: 200 };
    expect(doBusinessMapParaCruzamento({ ...base, direcao: 'menor-melhor' })).toEqual({ id: 'custo-administrativo', unidade: 'reais', semDado: false, atual: 280, base: 200, direcao: 'menor-melhor' });
    expect(doBusinessMapParaCruzamento({ ...base, direcao: 'contexto', semFonte: true, atual: null, base: null, n: 3 })).toEqual({ id: 'custo-administrativo', unidade: 'reais', semDado: true, atual: null, base: null, n: 3 });
    expect(doBusinessMapParaCruzamento(undefined)).toBeUndefined();
  });
  it('Acelerato: o n é o dos incidentes do mês e a ausência do indicador segue ausente', () => {
    const i = { id: 'incidentes-mes', rotulo: 'x', unidade: 'numero', origem: 'acelerato', linhaPlacar: 'saude-tecnologica', semDado: false, atual: 12, base: null, situacao: 'sem-base', amostraPequena: true, aviso: 'a' } as IndicadorPlacarAcelerato;
    expect(doAceleratoParaCruzamento(i, 12)).toEqual({ id: 'incidentes-mes', unidade: 'numero', semDado: false, atual: 12, base: null, n: 12 });
    expect(doAceleratoParaCruzamento(i, undefined)).not.toHaveProperty('n');
    expect(doAceleratoParaCruzamento(undefined, 12)).toBeUndefined();
  });
});

// Pedido 123, RH-CONTAS, B3b (E1.326, O-B3b): as contas da mesma pessoa viram uma linha, com o nome da principal e o total do time sem a ausência da conta antiga.
describe('contas da mesma pessoa na montagem (B3b)', () => {
  const vig = new Map([['1', [{ de: '2026-01-01', ate: null }]], ['2', [{ de: '2026-01-01', ate: '2026-09-30' }]], ['3', [{ de: '2026-01-01', ate: null }]], ['9', [{ de: '2026-01-01', ate: null }]]]);
  const dias = new Map([['1', [{ data: '2026-10-05', segundos: 1000 }]], ['2', [{ data: '2026-10-05', segundos: 500 }]], ['3', [{ data: '2026-10-06', segundos: 200 }]], ['9', [{ data: '2026-10-05', segundos: 300 }]]]);
  const grupos = new Map([['1', '1'], ['2', '1'], ['3', '1']]);
  const calc = (g: ReadonlyMap<string, string>, refs: string[]) => {
    const { contas, principais } = contasEPrincipais(refs, g);
    const calculo = calcularCapacidadeTatico({
      pessoas: entradasPorPessoa(contas, g, vig, dias), calendario: criarCalendario({ feriados: new Set<string>() }), periodo: { de: '2026-10-05', ate: '2026-10-06' },
    });
    return { principais, calculo };
  };
  it('3 contas em 1 grupo dão 1 linha em pessoas[], com o nome da principal; horas somadas e ausência da conta antiga fora do total', () => {
    const { principais, calculo } = calc(grupos, ['1', '2', '3']);
    expect(principais).toEqual(['1']);
    const r = pessoasDoContrato(principais, new Map([['1', 'Principal'], ['2', 'Antiga'], ['3', 'Outra']]), true, calculo);
    expect(r).toHaveLength(1);
    expect(r[0]!.nome).toBe('Principal');
    expect(r[0]!.totais).toMatchObject({ apontadas: 1700, diasNominais: 2, nominal: 2 * 31680 });
    // o total do time conta a pessoa uma vez: a vigência da conta antiga (até 30/09) não soma nem tira dia da pessoa
    expect(calculo.time.nominal).toBe(2 * 31680);
  });
  it('sem grupo carregado nada muda: uma linha por conta, na ordem e com os totais de antes', () => {
    const { principais, calculo } = calc(new Map(), ['1', '9']);
    expect(principais).toEqual(['1', '9']);
    expect(pessoasDoContrato(principais, new Map(), false, calculo).map((p) => p.totais.apontadas)).toEqual([1000, 300]);
  });
  it('a conta sem grupo continua separada da pessoa do grupo', () => {
    const { principais } = calc(grupos, ['1', '9']);
    expect(principais).toEqual(['1', '9']);
  });
});
