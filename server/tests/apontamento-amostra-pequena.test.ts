import { pctComPisoSchema, respostaApontamentoSchema, type PctComPiso } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { lerCriterios } from '../src/modulos/apontamento/repositorio.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO, METRICAS_AMOSTRA_PEQUENA } from '../src/modulos/referencia/criterios-amostra-pequena.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// QA do K-592 L4b (decisões 11a e 18b, ADR 0039), pela API da aba Apontamento contra o dublê do banco (sem pessoa nem nome real nas fixtures):
// distribuição, matriz, capacidade/utilização e qualidade por flag trazem `pct` com `n` de 1 a 19 (status insuficiente + aviso), sem `pct` com n = 0,
// iguais ao de antes com n >= 20; a marca T2.6 `apontamento-amostra-pequena` só na linha businessmap; abusos do objeto fechado.

const AGORA = new Date('2026-11-02T15:00:00Z');
type Linha = { data: string; segundos: number; subgrupo: string; flags: number; em_subtarefa: boolean; pessoa_ref: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean; tipo: string | null; type_id: string | null; equipe: string | null; quadro_id: string | null };
const linha = (o: Partial<Linha> = {}): Linha => ({
  data: '2026-10-20', segundos: 3600, subgrupo: 'desenvolvimento', flags: 0, em_subtarefa: false, pessoa_ref: '3', projeto_id: '900', projeto_titulo: 'Projeto Alfa', fora: false, tipo: 'Melhoria', type_id: '12', equipe: null, quadro_id: null, ...o,
});
const muitas = (n: number): Linha[] => Array.from({ length: n }, (_, i) => linha({ data: `2026-10-${String(1 + (i % 28)).padStart(2, '0')}`, segundos: 7200 }));

function banco(linhas: Linha[], criterios: { versao_id: string; vigente_desde: string; descricao: string; familia: string }[] = []) {
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (t.includes('apt_pessoa_time')) return [{ pessoa_ref: '3' }, { pessoa_ref: '4' }];
    if (t.includes('ref_versao_criterio')) return criterios;
    if (t.includes('ctl_apontamento_cobertura')) return [];
    if (t.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card')) return [];
    if (t.includes('FROM dspd_bm.ref_dominio')) return [];
    if (t.includes('fato_apontamento h')) return linhas.map(({ tipo, type_id }) => ({ tipo, type_id }));
    if (t.includes('FROM dspd_bm.fato_apontamento f')) return linhas;
    if (t.includes('min(data_apontamento)')) return [{ inicio: '2026-01-05', fim: '2026-10-30' }];
    if (t.includes('FROM dspd_bm.ref_apontamento_subgrupo')) return [{ codigo: 'desenvolvimento', rotulo: 'Desenvolvimento' }];
    if (t.includes('ref_calendario_aplicacao')) return [];
    if (t.includes('FROM dspd_core.ref_feriado WHERE')) return [];
    if (t.includes('FROM dspd_bm.ctl_coleta')) return [{ coleta_id: '7', status: 'sucesso', iniciado_em: new Date('2026-11-02T09:00:00Z'), finalizado_em: new Date('2026-11-02T09:10:00Z') }];
    return [];
  };
  return criarDublePg(responder);
}
async function corpoDe(linhas: Linha[], url = '/api/apontamento', criterios: Parameters<typeof banco>[1] = []) {
  const db = banco(linhas, criterios);
  const app = await buildApp({ db: db.pool, agora: () => AGORA, nivelLog: 'silent', apontamento: { pool: db.pool, nomesReais: false } });
  try {
    const r = await app.inject({ method: 'GET', url, headers: { host: 'localhost:3000' } });
    expect(r.statusCode).toBe(200);
    return { bruto: r.json() as unknown, corpo: respostaApontamentoSchema.parse(r.json()) };
  } finally {
    await app.close();
  }
}
/** Todo percentual com piso da resposta: distribuição (3 listas), matriz, utilização mensal e por pessoa, qualidade geral e por pessoa por flag. */
const pcts = (c: Awaited<ReturnType<typeof corpoDe>>['corpo']): Record<string, PctComPiso[]> => ({
  distribuicao: [...c.distribuicao.porProjeto, ...c.distribuicao.porTipo, ...c.distribuicao.porSubgrupo].map((l) => l.participacao),
  matriz: c.matriz.linhas.flatMap((l) => l.celulas.map((x) => x.participacao)),
  utilizacao: [...c.capacidade.mensal.map((m) => m.utilizacao), ...c.capacidade.porPessoa.map((p) => p.utilizacao)],
  porFlag: [...c.qualidade.geral.porFlag.map((f) => f.pct), ...c.qualidade.porPessoa.flatMap((p) => p.porFlag.map((f) => f.pct))],
});

describe('L4b: pct com n de 1 a 19 em toda estatística percentual da aba (18b)', () => {
  it.each([1, 5, 19])('n = %i: distribuição, matriz, utilização e por flag saem insuficiente com n, minimo e pct (aviso), sem ocultar', async (n) => {
    const { corpo } = await corpoDe(muitas(n));
    const todos = pcts(corpo);
    for (const [bloco, lista] of Object.entries(todos)) {
      expect(lista.length, bloco).toBeGreaterThan(0); // guarda contra bloco vazio passando sem ler nada
      for (const p of lista) {
        expect(p.status, bloco).toBe('insuficiente');
        expect(p.n, bloco).toBe(n);
        expect(p, bloco).toHaveProperty('pct');
        expect((p as { minimo: number }).minimo, bloco).toBe(20);
      }
    }
    expect(todos.distribuicao?.[0]).toMatchObject({ pct: 100 });
  });

  it('n = 20 (fronteira): ok, sem minimo, igual ao de antes', async () => {
    const { corpo } = await corpoDe(muitas(20));
    for (const [bloco, lista] of Object.entries(pcts(corpo))) {
      expect(lista.length, bloco).toBeGreaterThan(0);
      for (const p of lista) {
        expect(p.status, bloco).toBe('ok');
        expect(p.n, bloco).toBe(20);
        expect(p, bloco).not.toHaveProperty('minimo');
      }
    }
  });

  it('n = 0 (recorte vazio): sem estatística, e nunca pct, nem 0 nem NaN', async () => {
    const { corpo, bruto } = await corpoDe([]);
    const todos = pcts(corpo);
    for (const p of Object.values(todos).flat()) {
      expect(p.status).toBe('insuficiente');
      expect(p.n).toBe(0);
      expect(p).not.toHaveProperty('pct');
    }
    expect(todos.porFlag?.length).toBeGreaterThan(0); // o recorte vazio ainda lista as flags, todas sem pct
    expect(JSON.stringify(bruto)).not.toMatch(/NaN|Infinity|null,"minimo"/);
  });

  it('misto: quem tem 19 mostra pct com aviso e quem tem 20 segue ok, no mesmo corpo (sem comparação entre pessoas, só n por linha)', async () => {
    const { corpo } = await corpoDe([...muitas(19), ...muitas(20).map((l) => ({ ...l, pessoa_ref: '4' }))]);
    const por = (ref: string) => corpo.capacidade.porPessoa.find((p) => p.pessoaRef === ref)!;
    expect(por('p3').utilizacao).toMatchObject({ status: 'insuficiente', n: 19 });
    expect(por('p3').utilizacao).toHaveProperty('pct');
    expect(por('p4').utilizacao).toMatchObject({ status: 'ok', n: 20 });
  });
});

describe('L4b: marca T2.6 apontamento-amostra-pequena', () => {
  it('a rota lista a versão da família amostra-pequena com o prefixo (é por ele que o front desenha a marca)', async () => {
    const { corpo } = await corpoDe(muitas(5), '/api/apontamento', [{ versao_id: '8', vigente_desde: '2026-11-23', descricao: 'Amostra pequena', familia: 'amostra-pequena' }]);
    expect(corpo.criterios).toContainEqual({ id: 'amostra-pequena-8', data: '2026-11-23', descricao: 'Amostra pequena' });
  });
  it('o SQL da lista classifica a marca na família amostra-pequena, entre calendário e achados, e a inclui no filtro (só o pg prova a linha; aqui a forma do SQL)', async () => {
    const db = criarDublePg(() => []);
    await lerCriterios(db.pool, montarEsquemas());
    const sql = db.chamadas[0]!.texto;
    expect(sql).toMatch(/THEN 'calendario'[\s\S]*metrica_id = 'apontamento-amostra-pequena'\) THEN 'amostra-pequena'[\s\S]*ELSE 'achados'/);
    expect(sql).toMatch(/metrica_id IN \('apontamento-achados', 'apontamento-setor-pessoa', 'apontamento-amostra-pequena', 'apontamento-projeto'\)/);
  });
  it('a marca está só na linha businessmap (nunca Acelerato nem pesquisa: domínios não se misturam)', () => {
    // E18.334: a marca tem versão própria (referência própria, domínio businessmap) e não está em nenhuma lista do L5
    const quem = Object.entries(METRICAS_AMOSTRA_PEQUENA).filter(([, ms]) => ms.includes('apontamento-amostra-pequena')).map(([d]) => d);
    expect(quem).toEqual([]);
    expect(CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO.metricas).toEqual(['apontamento-amostra-pequena']);
  });
});

describe('L4b abuso: objeto fechado do percentual com piso', () => {
  const ins = (o: Record<string, unknown>) => ({ status: 'insuficiente', n: 5, minimo: 20, ...o });
  it.each([
    ['n negativo com pct', ins({ n: -1, pct: 10 })],
    ['n negativo sem pct', ins({ n: -1 })],
    ['n fracionário', ins({ n: 5.5, pct: 10 })],
    ['pct sem n', { status: 'insuficiente', minimo: 20, pct: 10 }],
    ['pct sem n e sem minimo no ok', { status: 'ok', pct: 10 }],
    ['pct negativo', ins({ pct: -0.1 })],
    ['pct infinito', ins({ pct: Infinity })],
    ['pct NaN', ins({ pct: Number.NaN })],
    ['pct texto', ins({ pct: '10' })],
    ['pct null', ins({ pct: null })],
    ['pct com n = 0', ins({ n: 0, pct: 10 })],
    ['insuficiente com n = 20', ins({ n: 20, pct: 10 })],
    ['minimo diferente de 20', ins({ minimo: 10, pct: 10 })],
    ['chave extra (insuficiente)', ins({ pct: 10, valor: 1 })],
    ['chave extra de pessoa (insuficiente)', ins({ pct: 10, email: 'x@y.z' })],
    ['chave extra (ok)', { status: 'ok', n: 20, pct: 10, k: 2 }],
    ['ok com n = 19', { status: 'ok', n: 19, pct: 10 }],
  ])('recusa %s', (_n, v) => {
    expect(pctComPisoSchema.safeParse(v).success).toBe(false);
  });
  it('a resposta inteira recusa chave extra e pct sem n dentro do percentual aninhado (distribuição, matriz, utilização e por flag)', async () => {
    const { bruto } = await corpoDe(muitas(5));
    const clonar = () => structuredClone(bruto) as unknown;
    const descer = (raiz: unknown, caminho: (string | number)[]): Record<string, unknown> => {
      let atual = raiz;
      for (const k of caminho) atual = (atual as Record<string | number, unknown>)[k];
      return atual as Record<string, unknown>;
    };
    const alvos: [string, (string | number)[]][] = [
      ['distribuição', ['distribuicao', 'porTipo', 0, 'participacao']],
      ['matriz', ['matriz', 'linhas', 0, 'celulas', 0, 'participacao']],
      ['utilização por pessoa', ['capacidade', 'porPessoa', 0, 'utilizacao']],
      ['por flag geral', ['qualidade', 'geral', 'porFlag', 0, 'pct']],
      ['por flag da pessoa', ['qualidade', 'porPessoa', 0, 'porFlag', 0, 'pct']],
    ];
    expect(respostaApontamentoSchema.safeParse(bruto).success).toBe(true);
    for (const [nome, caminho] of alvos) {
      const a = clonar();
      descer(a, caminho).extra = 1;
      expect(respostaApontamentoSchema.safeParse(a).success, `${nome}: chave extra`).toBe(false);
      const b = clonar();
      delete descer(b, caminho).n;
      expect(respostaApontamentoSchema.safeParse(b).success, `${nome}: pct sem n`).toBe(false);
    }
  });
});
