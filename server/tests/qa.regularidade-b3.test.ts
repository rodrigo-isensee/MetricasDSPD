import { respostaRegularidadeSchema, type RespostaRegularidade } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// QA do lote B3 da regularidade (pedido 113, ADR 0020 R10, plano "Critério de parada"): casos de borda que os testes do autor não fixam. Só dado sintético, sem nome de pessoa.
// Obrigações: CA-RG-2 (ordem alfabética), CA-RG-6 e 11a (amostra pequena de 1 a 19), CA-RG-5 (dia de ausência), 50a (terceiro), R10-2 (chaves fechadas).

const AGORA = new Date('2026-11-25T15:00:00Z');
const ULTIMA_OK = '2026-11-25';
const JORNADA = 31_680;
type Dia = { pessoa_ref: string; data: string; segundos: number; ausencia: boolean };
const dia = (pessoa_ref: string, data: string, segundos = JORNADA, ausencia = false): Dia => ({ pessoa_ref, data, segundos, ausencia });
const diasAntes = (n: number): string => new Date(Date.parse(`${ULTIMA_OK}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
const uteisDe = (de: string, ate: string): string[] => {
  const r: string[] = [];
  for (let t = Date.parse(`${de}T00:00:00Z`); t <= Date.parse(`${ate}T00:00:00Z`); t += 86_400_000) {
    const w = new Date(t).getUTCDay();
    if (w !== 0 && w !== 6) r.push(new Date(t).toISOString().slice(0, 10));
  }
  return r;
};

type Op = { dias?: Dia[]; rh?: Record<string, boolean>; nomes?: Record<string, string> };
function banco(op: Op) {
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (t.includes('ref_versao_criterio')) return [];
    if (t.includes('FROM dspd_bm.ref_pessoa_setor')) return Object.entries(op.rh ?? {}).map(([pessoa_ref, vigente]) => ({ pessoa_ref, vigente }));
    if (t.includes("min(parametros ->> 'inicio_carga')")) return [{ inicio: '2025-11-01' }];
    if (t.includes('GROUP BY f.pessoa_ref, f.data_apontamento')) return op.dias ?? [];
    if (t.includes('responsavel_nome')) return Object.entries(op.nomes ?? {}).map(([pessoa_ref, responsavel_nome]) => ({ pessoa_ref, responsavel_nome }));
    if (t.includes('FROM dspd_bm.ctl_coleta')) return [{ coleta_id: '7', status: 'sucesso', iniciado_em: new Date('2026-11-25T09:00:00Z'), finalizado_em: new Date('2026-11-25T09:10:00Z') }];
    return [];
  };
  return criarDublePg(responder);
}
async function ler(op: Op & { nomesReais?: boolean }): Promise<{ corpo: RespostaRegularidade; bruto: string }> {
  const db = banco(op);
  const app = await buildApp({ db: db.pool, agora: () => AGORA, nivelLog: 'silent', apontamento: { pool: db.pool, nomesReais: op.nomesReais ?? false, regularidade: true } });
  const r = await app.inject({ method: 'GET', url: '/api/apontamento/regularidade', headers: { host: 'localhost:3000' } });
  expect(r.statusCode).toBe(200);
  await app.close();
  return { corpo: respostaRegularidadeSchema.parse(r.json()), bruto: r.body };
}
const mes = (c: RespostaRegularidade, ref: string, m: string) => c.pessoas.find((p) => p.pessoaRef === ref)!.meses.find((x) => x.mes === m)!;

describe('qa.regularidade-b3.amostra: fronteira de 20 dias úteis na conta (11a, CA-RG-6)', () => {
  // outubro de 2026 tem 22 dias úteis; um apontamento no 1º e outro no n-ésimo dia útil fecha o período ativo em n dias na conta (calendário sem feriado cadastrado)
  const outubro = uteisDe('2026-10-01', '2026-10-31');
  it.each([[1, true], [19, true], [20, false]])('%i dia(s) útil(eis) na conta: amostraPequena=%s', async (n, pequena) => {
    const dias = outubro.slice(0, n).map((d) => dia('1', d));
    const { corpo } = await ler({ dias, rh: { '1': true } });
    const m = mes(corpo, 'p1', '2026-10');
    expect(m.diasUteisNaConta).toBe(n);
    expect(m.amostraPequena).toBe(pequena);
    expect(m.pctCompleto).toBe(100);
    expect(m.estado).toBe('fechado'); // amostra pequena publica o número com aviso, não esconde (11a)
  });
  it('pctCompleto é inteiro arredondado (57b): 2 completos em 3 dias úteis dão 67, não 66', async () => {
    const [a, b, c] = outubro;
    const { corpo } = await ler({ dias: [dia('1', a!), dia('1', b!), dia('1', c!, 3600)], rh: { '1': true } });
    expect(mes(corpo, 'p1', '2026-10')).toMatchObject({ diasUteisNaConta: 3, completo: 2, abaixo: 1, pctCompleto: 67 });
  });
});

describe('qa.regularidade-b3.ausencia: dia com ausência sai da conta e não vira classe (CA-RG-5, R10-2)', () => {
  it('ausência com hora e ausência com 0 s no mesmo mês: as duas fora da conta, contadas num campo só, sem mexer nas quatro classes', async () => {
    const [a, b, c, d] = uteisDe('2026-10-05', '2026-10-30');
    const { corpo } = await ler({ dias: [dia('1', a!), dia('1', b!, 3600, true), dia('1', c!, 0, true), dia('1', d!)], rh: { '1': true } });
    const m = mes(corpo, 'p1', '2026-10');
    expect(m.diasForaDaConta).toBeGreaterThanOrEqual(2);
    expect(m.sem + m.abaixo + m.completo + m.acima).toBe(m.diasUteisNaConta);
    expect(m.abaixo).toBe(0); // a hora de ausência (3600 s) não vira "abaixo"
  });
});

describe('qa.regularidade-b3.terceiro: só conta apontamento com hora, dentro do dia da última coleta (50a, R10-5)', () => {
  it('terceiro com linha de 0 s recente, ou com data depois da última coleta, não aparece; o de 30 dias com hora aparece', async () => {
    const { corpo } = await ler({
      dias: [dia('1', diasAntes(1), 0), dia('2', '2026-11-26'), dia('3', diasAntes(30)), dia('4', diasAntes(31)), dia('4', diasAntes(40))],
      rh: {},
    });
    expect(corpo.pessoas.map((p) => p.pessoaRef)).toEqual(['p3']);
  });
  it('o 31º dia é medido até a última coleta concluída: com a última coleta ontem, o apontamento de há 31 dias do relógio ainda é o 30º', async () => {
    // a última coleta do dublê é de 25/11; o apontamento de 25/10 (31 dias antes) já saiu; o de 26/10 (30 dias) aparece
    const { corpo } = await ler({ dias: [dia('1', '2026-10-25'), dia('2', '2026-10-26')], rh: {} });
    expect(corpo.pessoas.map((p) => p.pessoaRef)).toEqual(['p2']);
  });
});

describe('qa.regularidade-b3.ordem: ordem alfabética do rótulo, nunca por valor (CA-RG-2, R10-6)', () => {
  it('com nome real: sem distinguir maiúscula nem acento, e o desempate é pelo número; o valor das horas não muda a ordem', async () => {
    const { corpo } = await ler({
      nomesReais: true,
      dias: [dia('1', '2026-10-05', 0), dia('2', '2026-10-05'), dia('3', '2026-10-05', 90_000), dia('4', '2026-10-05'), dia('5', '2026-10-05')],
      rh: { '1': true, '2': true, '3': true, '4': true, '5': true },
      nomes: { '1': 'zeta sintetico', '2': 'Alfa sintetico', '3': 'Ágata sintetico', '4': 'alfa sintetico', '5': 'Beta sintetico' },
    });
    expect(corpo.pessoas.map((p) => p.rotulo)).toEqual(['Ágata sintetico', 'Alfa sintetico', 'alfa sintetico', 'Beta sintetico', 'zeta sintetico']);
  });
});

describe('qa.regularidade-b3.chaves: nenhuma chave além das permitidas, em nenhum nível (R10-2, AB-R3)', () => {
  it('o JSON cru só tem as chaves da lista fechada e nenhum termo de horas, subgrupo, ausência ou comparação', async () => {
    const { bruto } = await ler({ dias: [dia('1', '2026-10-05'), dia('1', '2026-10-06', 3600, true)], rh: { '1': true } });
    const chaves = new Set<string>();
    const percorrer = (v: unknown): void => {
      if (Array.isArray(v)) v.forEach(percorrer);
      else if (v !== null && typeof v === 'object') for (const [k, x] of Object.entries(v)) { chaves.add(k); percorrer(x); }
    };
    percorrer(JSON.parse(bruto));
    const permitidas = new Set([
      'versaoContrato', 'dominio', 'id', 'data', 'descricao', 'janela', 'de', 'ate', 'frescor', 'selo', 'ultimaColetaOk', 'nomesReais', 'criterios', 'pessoas', 'pessoaRef', 'rotulo', 'meses', 'mes', 'estado',
      'amostraPequena', 'diasUteisNaConta', 'sem', 'abaixo', 'completo', 'acima', 'pctCompleto', 'diasForaDaConta', 'diasForaDosUteisComApontamento',
    ]);
    expect([...chaves].filter((k) => !permitidas.has(k))).toEqual([]);
    const semCriterios = JSON.stringify({ ...JSON.parse(bruto), criterios: [] }); // o texto dos critérios (T2.6) é do código, não da pessoa
    expect(semCriterios).not.toMatch(/segundos|ausencia|ausência|subgrupo|media|média|meta|posicao|posição|faixa|ranking/i);
  });
});
