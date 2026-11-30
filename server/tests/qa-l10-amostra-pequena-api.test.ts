import { ORIGENS_DEMANDA, type MetricaId } from '@metricas-dspd/contratos';
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { gerarBaseMock, type BaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { resultadoO2PaginadoSchema } from '../src/modulos/metricas/schemas.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg } from './duble-pg.js';

/**
 * QA do K-592 L10 (pedido 113, ADR 0039, decisão 11a): O2, T7, S1, O27 e T5 pela API com o banco falso. Com 1 a 19 itens o valor sai no irmão
 * `<campo>AmostraPequena { n, valor }` e o campo velho segue sem número; com 0 não há irmão; com 20 ou mais fica como antes (sem irmão).
 * O n e o valor esperados saem de campos INDEPENDENTES da mesma resposta (referencia.n, estatistica, porSistema), não do irmão.
 */
const AGORA = new Date('2026-10-10T15:00:00Z');
const JANELA_DESDE = Date.parse('2026-07-18T00:00:00-03:00');
const base0 = gerarBaseMock({ escala: 0.25 });
/** O corpo das respostas é lido como JSON sem tipo, de propósito: o teste confere o contrato pelo que chega. */
type J = ReturnType<typeof JSON.parse>;
type Bm = BaseMock['bm'];
type Ac = BaseMock['ac'];
const comBm = (bm: Bm): BaseMock => ({ ...base0, bm });
const comAc = (ac: Ac): BaseMock => ({ ...base0, ac });
const consulta = async (b: BaseMock, id: MetricaId, q = ''): Promise<J> => {
  const app = await buildApp({ modoMock: true, db: criarDublePg(bancoDoMock(b)).pool, agora: () => AGORA, nivelLog: 'silent' });
  const r = await app.inject(`/api/v1/metricas/${id}${q ? `?${q}` : ''}`);
  expect(r.statusCode, `${id} ${r.body.slice(0, 200)}`).toBe(200);
  const corpo = r.json();
  const schema = id === 'O2' ? resultadoO2PaginadoSchema : SCHEMAS_RESULTADO[id];
  expect(schema.safeParse(corpo).success, `${id} fora do schema`).toBe(true);
  await app.close();
  return corpo;
};
/** Tira os cards `fora` (com transições, bloqueios e fichas deles). */
const semCards = (fora: Set<string>): Bm => ({
  ...base0.bm,
  cards: base0.bm.cards.filter((c) => !fora.has(c.card_id)),
  transicoes: base0.bm.transicoes.filter((t) => !fora.has(t.card_id)),
  bloqueios: base0.bm.bloqueios.filter((t) => !fora.has(t.card_id)),
  fichas: base0.bm.fichas.filter((t) => !fora.has(t.card_id)),
});
const semCardsDe = (bm: Bm, fora: Set<string>): Bm => ({
  ...bm,
  cards: bm.cards.filter((c) => !fora.has(c.card_id)),
  transicoes: bm.transicoes.filter((t) => !fora.has(t.card_id)),
  bloqueios: bm.bloqueios.filter((t) => !fora.has(t.card_id)),
  fichas: bm.fichas.filter((t) => !fora.has(t.card_id)),
});
const concluidoNaJanela = (c: Bm['cards'][number]): boolean => c.concluido_em !== null && c.concluido_em >= JANELA_DESDE;
const situacaoEsperada = (idade: number, p: { p85: number; p95: number }) => (idade > p.p95 ? 'acima-p95' : idade > p.p85 ? 'entre-p85-p95' : 'dentro');
/** Procura o menor extra tal que a leitura da resposta chega ao alvo (cartões fora da janela ou sem ciclo não contam no n). */
async function procurar(alvo: number, montar: (k: number) => BaseMock, id: MetricaId, q: string, ler: (r: J) => number): Promise<{ r: J; k: number }> {
  for (let extra = 0; extra <= 12; extra++) {
    const r = await consulta(montar(alvo + extra), id, q);
    if (ler(r) === alvo) return { r, k: alvo + extra };
  }
  throw new Error(`não achei base com n=${alvo} para ${id}`);
}
/** n cresce de 0 a 1 por card mantido: a busca binária acha o menor corte `j` (0 a `max`) com n >= alvo e exige n == alvo. */
async function cortar(alvo: number, max: number, montar: (j: number) => BaseMock, id: MetricaId, ler: (r: J) => number): Promise<J> {
  let lo = 0;
  let hi = max;
  while (lo < hi) {
    const meio = Math.floor((lo + hi) / 2);
    if (ler(await consulta(montar(meio), id)) >= alvo) hi = meio;
    else lo = meio + 1;
  }
  const r = await consulta(montar(lo), id);
  expect(ler(r), `corte ${lo} de ${max} para ${id}`).toBe(alvo);
  return r;
}
const nenhum = (o: object, ...ks: string[]) => ks.forEach((k) => expect(o, k).not.toHaveProperty(k));

describe('T7 pela API: situação da frente com a referência de 0, 1, 19 e 20 frentes concluídas', () => {
  // A semente tem poucas frentes concluídas na janela (9): para chegar a 19, 20 e 25 as concluídas são clonadas com id novo (card, transições e bloqueios).
  const montar = (k: number): BaseMock => {
    const conc = base0.bm.cards.filter((c) => c.granularidade === 'frente' && concluidoNaJanela(c));
    const b = semCards(new Set(conc.slice(k).map((c) => c.card_id)));
    const clones = Array.from({ length: Math.max(0, k - conc.length) }, (_, i) => conc[i % conc.length]!);
    const id = (c: { card_id: string }, i: number) => c.card_id + '-qa' + i;
    return comBm({
      ...b,
      cards: [...b.cards, ...clones.map((c, i) => ({ ...c, card_id: id(c, i) }))],
      transicoes: [...b.transicoes, ...clones.flatMap((c, i) => base0.bm.transicoes.filter((t) => t.card_id === c.card_id).map((t) => ({ ...t, card_id: id(c, i) })))],
      bloqueios: [...b.bloqueios, ...clones.flatMap((c, i) => base0.bm.bloqueios.filter((t) => t.card_id === c.card_id).map((t) => ({ ...t, card_id: id(c, i) })))],
    });
  };
  it.each([1, 19])('n %i: situacao segue sem-referencia e o irmão traz situação (contra p85/p95 da referência) e n', async (n) => {
    const { r } = await procurar(n, montar, 'T7', '', (x) => x.referencia.n);
    expect(r.referencia.status).toBe('insuficiente');
    expect(r.idades.length).toBeGreaterThan(0);
    for (const i of r.idades) {
      expect(i.situacao).toBe('sem-referencia');
      expect(i.situacaoAmostraPequena).toEqual({ n, valor: situacaoEsperada(i.idadeDiasUteis, r.referencia.valor) });
    }
  }, 60_000);
  it('n 20: como antes (sem irmão, situação real); n 0: sem-referencia e sem irmão', async () => {
    const { r } = await procurar(20, montar, 'T7', '', (x) => x.referencia.n);
    expect(r.referencia.status).toBe('ok');
    for (const i of r.idades) {
      nenhum(i, 'situacaoAmostraPequena');
      expect(i.situacao).toBe(situacaoEsperada(i.idadeDiasUteis, r.referencia.valor));
    }
    const zero = await consulta(montar(0), 'T7');
    expect(zero.referencia.n).toBe(0);
    expect(zero.idades.length).toBeGreaterThan(0);
    for (const i of zero.idades) {
      expect(i.situacao).toBe('sem-referencia');
      nenhum(i, 'situacaoAmostraPequena');
    }
  }, 90_000);
});

describe('O2 pela API: situação por item e statusMeta com referência de 0, 1, 19 e 20 concluídos por tipo', () => {
  const stories = base0.bm.cards.filter((c) => c.granularidade === 'story' && concluidoNaJanela(c));
  /** Corta os concluídos a `k` por tipo; `soTipo` limita o corte a um tipo (os outros ficam como na semente). */
  const montar = (k: number, soTipo?: string): BaseMock => {
    const visto = new Map<string, number>();
    const fora = new Set<string>();
    for (const c of stories) {
      if (soTipo && c.tipo !== soTipo) continue;
      const v = visto.get(c.tipo) ?? 0;
      visto.set(c.tipo, v + 1);
      if (v >= k) fora.add(c.card_id);
    }
    return comBm(semCards(fora));
  };
  const nDoTipo = (r: J, tipo: string): number => r.tipos.find((t: J) => t.tipo === tipo).referencia.n;
  /** Confere item a item contra a referência do próprio tipo (campo independente) e devolve os irmãos achados. */
  function conferirItens(r: J): { n: number; valor: string }[] {
    const achados: { n: number; valor: string }[] = [];
    for (const i of r.itens) {
      const ref = r.tipos.find((t: J) => t.tipo === i.tipo).referencia;
      if (ref.n >= 20) {
        nenhum(i, 'situacaoAmostraPequena');
        expect(i.situacao).toBe(situacaoEsperada(i.idadeDiasUteis, ref.valor));
      } else {
        expect(i.situacao).toBe('sem-referencia');
        if (ref.n === 0) nenhum(i, 'situacaoAmostraPequena');
        else {
          expect(i.situacaoAmostraPequena).toEqual({ n: ref.n, valor: situacaoEsperada(i.idadeDiasUteis, ref.valor) });
          achados.push(i.situacaoAmostraPequena);
        }
      }
    }
    return achados;
  }
  it.each([1, 19])('todos os tipos com no máximo %i: irmão por item e statusMetaAmostraPequena com o menor n e o veredito da regra', async (k) => {
    const r = await consulta(montar(k), 'O2', 'pageSize=200');
    const peq = conferirItens(r);
    expect(peq.length).toBeGreaterThan(0);
    expect(r.statusMeta).toBe('sem-referencia');
    expect(r.statusMetaAmostraPequena).toEqual({
      n: Math.min(...peq.map((p) => p.n)),
      valor: peq.some((p) => p.valor === 'acima-p95') ? 'fora' : 'dentro',
    });
    // Sem os itens acima do P95 (só saem cards abertos; a referência não muda), o veredito do irmão passa a dentro.
    const acima = new Set<string>(r.itens.filter((i: J) => i.situacaoAmostraPequena?.valor === 'acima-p95').map((i: J) => i.cardId));
    const b = montar(k);
    const r2 = await consulta(comBm(semCardsDe(b.bm, acima)), 'O2', 'pageSize=200');
    const peq2 = conferirItens(r2);
    expect(peq2.length).toBeGreaterThan(0);
    expect(peq2.some((p) => p.valor === 'acima-p95')).toBe(false);
    expect(r2.statusMetaAmostraPequena.valor).toBe('dentro');
  }, 60_000);
  it('um tipo de 19 e outro de 20 ou mais: o statusMeta é do tipo publicável e não há irmão no statusMeta; o item do tipo de 19 leva o irmão', async () => {
    const { r } = await procurar(19, (k) => montar(k, 'Melhoria'), 'O2', 'pageSize=200', (x) => nDoTipo(x, 'Melhoria'));
    expect(nDoTipo(r, 'Bug interno')).toBeGreaterThanOrEqual(20);
    const peq = conferirItens(r);
    expect(peq.length).toBeGreaterThan(0);
    expect(['dentro', 'fora']).toContain(r.statusMeta);
    nenhum(r, 'statusMetaAmostraPequena');
  }, 90_000);
  it('n 20 em todos os tipos grandes: como antes; sem nenhum concluído: tudo sem-referencia, sem irmão em item e em statusMeta', async () => {
    const r20 = await consulta(montar(20), 'O2', 'pageSize=200');
    conferirItens(r20);
    nenhum(r20, 'statusMetaAmostraPequena');
    expect(r20.statusMeta).not.toBe('sem-referencia');
    const r0 = await consulta(montar(0), 'O2', 'pageSize=200');
    expect(r0.itens.length).toBeGreaterThan(0);
    expect(conferirItens(r0)).toEqual([]);
    expect(r0.statusMeta).toBe('sem-referencia');
    nenhum(r0, 'statusMetaAmostraPequena');
  }, 90_000);
});

describe('O27 pela API: causas do tipo com 0, 1, 19 e 20 bugs com causa', () => {
  const bugs = base0.bm.cards.filter((c) => c.granularidade === 'story' && c.tipo === 'Bug interno' && concluidoNaJanela(c) && c.causa_raiz !== null);
  const montar = (k: number): BaseMock => {
    const sem = new Set(bugs.slice(k).map((c) => c.card_id));
    return comBm({ ...base0.bm, cards: base0.bm.cards.map((c) => (sem.has(c.card_id) ? { ...c, causa_raiz: null } : c)) });
  };
  const linha = (r: J, tipo: string) => r.porTipo.find((t: J) => t.tipo === tipo);
  it.each([1, 19])('comCausa %i: causas null e as 12 linhas no irmão, com n = comCausa e pct = n/comCausa', async (n) => {
    const { r } = await procurar(n, montar, 'O27', '', (x) => linha(x, 'Bug interno').comCausa);
    const t = linha(r, 'Bug interno');
    expect(t.causas).toBeNull();
    expect(t.causasAmostraPequena.n).toBe(n);
    expect(t.causasAmostraPequena.valor).toHaveLength(12);
    expect(t.causasAmostraPequena.valor.reduce((s: number, l: J) => s + l.n, 0)).toBe(n);
    for (const l of t.causasAmostraPequena.valor) expect(l.pct).toBeCloseTo((l.n / n) * 100, 6);
  }, 60_000);
  it('comCausa 20: causas publicadas e sem irmão; 0: causas null e sem irmão; o outro tipo é independente', async () => {
    const { r } = await procurar(20, montar, 'O27', '', (x) => linha(x, 'Bug interno').comCausa);
    expect(linha(r, 'Bug interno').causas).toHaveLength(12);
    nenhum(linha(r, 'Bug interno'), 'causasAmostraPequena');
    const r0 = await consulta(montar(0), 'O27');
    expect(linha(r0, 'Bug interno').comCausa).toBe(0);
    expect(linha(r0, 'Bug interno').causas).toBeNull();
    nenhum(linha(r0, 'Bug interno'), 'causasAmostraPequena');
    // o tipo "Defeito em produção" tem 1 bug com causa na semente: o irmão com n 1 não depende do corte do outro tipo
    const dp = linha(r0, 'Defeito em produção');
    expect(dp.causasAmostraPequena.n).toBe(dp.comCausa);
  }, 90_000);
});

describe('T5 pela API: ranking de variacaoSemestre com sistema de 1, 19 e 20 itens no semestre atual', () => {
  const alvoSistema = 'Protheus';
  /** Fica só com os `j` primeiros cards do sistema (os demais saem) e todos eles viram demanda de falha (100%), para o sistema liderar o ranking. */
  const montar = (j: number): BaseMock => {
    const doSis = base0.bm.cards.filter((c) => c.card_id && c.sistema === alvoSistema && c.granularidade === 'story');
    const fora = new Set(doSis.slice(j).map((c) => c.card_id));
    const mant = new Set(doSis.slice(0, j).map((c) => c.card_id));
    const bm = semCards(fora);
    return comBm({ ...bm, cards: bm.cards.map((c) => (mant.has(c.card_id) ? { ...c, origem_demanda: ORIGENS_DEMANDA[1] } : c)) });
  };
  const nAtual = (r: J): number => r.porSistema.find((s: J) => s.nome === alvoSistema)?.n ?? 0;
  const doSistemaTotal = base0.bm.cards.filter((c) => c.sistema === alvoSistema && c.granularidade === 'story').length;
  const comN = (n: number) => cortar(n, doSistemaTotal, montar, 'T5', nAtual);
  it.each([1, 19])('sistema com %i itens lidera o ranking com atualPct null e o irmão com n e 100%', async (n) => {
    const r = await comN(n);
    const v = r.variacaoSemestre.find((x: J) => x.sistema === alvoSistema);
    expect(v, 'o sistema pequeno entra no ranking').toBeDefined();
    expect(v.atualPct).toBeNull();
    expect(v.atualPctAmostraPequena).toEqual({ n, valor: 100 });
    expect(v.variacaoPct).toBeNull();
    expect(r.porSistema.find((s: J) => s.nome === alvoSistema).estatistica.status).toBe('insuficiente');
  }, 120_000);
  it('sistema com 20 itens: atualPct publicado e sem o irmão do atual', async () => {
    const r = await comN(20);
    const v = r.variacaoSemestre.find((x: J) => x.sistema === alvoSistema);
    expect(v.atualPct).toBe(100);
    nenhum(v, 'atualPctAmostraPequena');
  }, 120_000);
  it('semente: cada linha do ranking segue o n do porSistema do mesmo sistema e o pctFalha dele', async () => {
    const r = await consulta(base0, 'T5');
    expect(r.variacaoSemestre.length).toBeGreaterThan(0);
    let pequenos = 0;
    for (const v of r.variacaoSemestre) {
      const g = r.porSistema.find((s: J) => s.nome === v.sistema);
      if (g.n >= 20) {
        expect(v.atualPct).toBe(g.estatistica.valor.pctFalha);
        nenhum(v, 'atualPctAmostraPequena');
      } else {
        pequenos++;
        expect(v.atualPct).toBeNull();
        expect(v.atualPctAmostraPequena).toEqual({ n: g.n, valor: g.estatistica.valor.pctFalha });
      }
    }
    expect(pequenos).toBeGreaterThan(0);
  }, 60_000);
});

describe('S1 pela API: razões da prioridade com 0, 1, 19 e 20 chamados', () => {
  const doP3 = base0.ac.chamados.filter((c) => c.prioridade === 'P3');
  const montar = (j: number): BaseMock => {
    const fora = new Set(doP3.slice(j).map((c) => c.chamado_id));
    return comAc({ ...base0.ac, chamados: base0.ac.chamados.filter((c) => !fora.has(c.chamado_id)), etapas: base0.ac.etapas.filter((e) => !fora.has(e.chamado_id)) });
  };
  const classeP3 = (r: J) => r.prioridades.find((p: J) => p.prioridade === 'P3');
  const prazos = (r: J) => [classeP3(r).primeiroAtendimento, classeP3(r).restauracao];
  it.each([1, 19])('n %i: razões velhas null e irmãos com n e a razão da mediana e do P85 sobre o alvo', async (n) => {
    const r = await cortar(n, doP3.length, montar, 'S1', (x) => classeP3(x).primeiroAtendimento.n);
    for (const c of prazos(r)) {
      const e = c.estatistica;
      expect(e.status).toBe('insuficiente');
      expect(c.razaoMediana).toBeNull();
      expect(c.razaoP85).toBeNull();
      expect(c.statusMeta).toBe('sem-referencia');
      expect(c.razaoMedianaAmostraPequena).toEqual({ n: e.n, valor: Math.round((e.valor.p50 / c.alvoHoras) * 100) / 100 });
      expect(c.razaoP85AmostraPequena).toEqual({ n: e.n, valor: Math.round((e.valor.p85 / c.alvoHoras) * 100) / 100 });
    }
  }, 90_000);
  it('n 20: razões como antes e sem irmãos; n 0: sem irmãos', async () => {
    const r = await cortar(20, doP3.length, montar, 'S1', (x) => classeP3(x).primeiroAtendimento.n);
    for (const c of prazos(r)) {
      expect(c.estatistica.status).toBe('ok');
      expect(typeof c.razaoMediana).toBe('number');
      nenhum(c, 'razaoMedianaAmostraPequena', 'razaoP85AmostraPequena');
    }
    const z = await consulta(montar(0), 'S1');
    for (const c of prazos(z)) {
      expect(c.n).toBe(0);
      expect(c.razaoMediana).toBeNull();
      nenhum(c, 'razaoMedianaAmostraPequena', 'razaoP85AmostraPequena');
    }
  }, 90_000);
});

describe('abuso: o contrato recusa irmão malformado e as fontes não se misturam', () => {
  it('irmão com n negativo, zero, 20 ou mais, não inteiro ou ausente, e valor sem n, é recusado em todos os cinco', async () => {
    const o2 = await consulta(base0, 'O2', 'pageSize=200');
    const t7 = await consulta(base0, 'T7');
    const s1 = await consulta(base0, 'S1');
    const o27 = await consulta(base0, 'O27');
    const t5 = await consulta(base0, 'T5');
    const alvos: [MetricaId, J, (x: J, v: unknown) => void][] = [
      ['O2', o2, (x, v) => { x.itens[0].situacaoAmostraPequena = v; }],
      ['T7', t7, (x, v) => { x.idades[0].situacaoAmostraPequena = v; }],
      ['S1', s1, (x, v) => { x.prioridades[0].primeiroAtendimento.razaoMedianaAmostraPequena = v; }],
      ['O27', o27, (x, v) => { x.porTipo[0].causasAmostraPequena = v; }],
      ['T5', t5, (x, v) => { x.variacaoSemestre[0].atualPctAmostraPequena = v; }],
    ];
    const valorDe = (id: MetricaId): unknown => (id === 'O2' || id === 'T7' ? 'dentro' : id === 'O27' ? [] : 1);
    for (const [id, corpo, pos] of alvos) {
      const schema = id === 'O2' ? resultadoO2PaginadoSchema : SCHEMAS_RESULTADO[id];
      const v = valorDe(id);
      for (const ruim of [{ n: -1, valor: v }, { n: 0, valor: v }, { n: 20, valor: v }, { n: 1.5, valor: v }, { valor: v }, { n: 5 }, v]) {
        const c = structuredClone(corpo);
        pos(c, ruim);
        expect(schema.safeParse(c).success, `${id} aceitou ${JSON.stringify(ruim)}`).toBe(false);
      }
      const bom = structuredClone(corpo);
      pos(bom, { n: 5, valor: v });
      expect(schema.safeParse(bom).success, `${id} recusou irmão válido`).toBe(true);
    }
  }, 120_000);
  it('a resposta de cada fonte só tem irmãos da sua fonte, sem pessoa', async () => {
    const bm = [await consulta(base0, 'O2', 'pageSize=200'), await consulta(base0, 'T7'), await consulta(base0, 'O27'), await consulta(base0, 'T5')].map((x) => JSON.stringify(x)).join('\n');
    const ac = JSON.stringify(await consulta(base0, 'S1'));
    expect(bm).not.toMatch(/razao\w*AmostraPequena|chamado|prioridade":"P[1-5]/);
    expect(ac).not.toMatch(/situacaoAmostraPequena|causasAmostraPequena|atualPctAmostraPequena|cardId/);
    for (const txt of [bm, ac]) expect(txt).not.toMatch(/responsave|usuario|e-?mail|@/i);
  }, 120_000);
});
