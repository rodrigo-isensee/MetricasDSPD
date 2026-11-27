import { describe, expect, it } from 'vitest';
import { METRICAS_SUSTENTACAO } from '@metricas-dspd/contratos';
import { hashesDoCodigo } from '../src/modulos/acelerato/controle.js';
import { sha256Texto, textoVersionado } from '../src/modulos/acelerato/sql.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { CRITERIOS_ACELERATO, CRITERIO_D7_528, registrarCriterioD7528, registrarCriteriosAcelerato } from '../src/modulos/referencia/criterios-acelerato.js';
import { criarDublePg } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-11-02T12:00:00Z');

describe('CT-49: marcas da D-7, da D-10 do 066 e do 069 em ref_versao_criterio (T2.6)', () => {
  it('as dezoito entradas, com data, e as métricas afetadas (S4, S9, S10, S8, as cinco do L9-c, o S11 da 18b, a conversão do S11, o S8 só com resposta, a EI_SUST, o S1 só na escala P, a pausa do S1 em Aguardando Validação e o S5 da linha de base D1a, a 113 do recorte só incidente e a 113 da Q4 versão 2 do aviso fora do recorte, sem métrica, e as três partes do EI_SUST)', async () => {
    let id = 0;
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: String(++id) }] : []));
    const gravadas = await registrarCriteriosAcelerato(d.pool, S, '2026-11-02', AGORA);
    expect(gravadas).toEqual(['056:D-7', '056:D-10', '066:S8-com-resposta', '069:L9-b-campos-etapa', '069:L9-c-ordem-fluxo', '105:S11-avaliacao-18b', '105:S11-conversao-avaliacao', '105:S8-so-respondidos', '105:EI_SUST', '105:S1-escala-p', '105:S1-pausa-validacao', '098:recorte-todos-os-times', '098:vocabulario-times-novos', '098:vocabulario-etapas-times-novos', '073:E10-linha-de-base-d1a', '113:acelerato-so-incidente', '113:q4-fora-recorte-incidente-v2', '098:vocabulario-times-novos-vigencia-corrigida', '098:vocabulario-etapas-times-novos-vigencia-corrigida', '118:EI_SUST-tres-partes']);
    const versoes = d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('));
    expect(versoes.map((c) => [c.valores[0], c.valores[3]])).toEqual([['2026-11-02', '056:D-7'], ['2026-11-02', '056:D-10'], ['2026-11-02', '066:S8-com-resposta'], ['2026-11-02', '069:L9-b-campos-etapa'], ['2026-11-02', '069:L9-c-ordem-fluxo'], ['2026-11-02', '105:S11-avaliacao-18b'], ['2026-11-02', '105:S11-conversao-avaliacao'], ['2026-11-02', '105:S8-so-respondidos'], ['2026-11-02', '105:EI_SUST'], ['2026-11-02', '105:S1-escala-p'], ['2026-11-02', '105:S1-pausa-validacao'], ['2026-11-02', '098:recorte-todos-os-times'], ['2026-11-02', '098:vocabulario-times-novos'], ['2026-11-02', '098:vocabulario-etapas-times-novos'], ['2026-11-12', '073:E10-linha-de-base-d1a'], ['2026-11-24', '113:acelerato-so-incidente'], ['2026-11-24', '113:q4-fora-recorte-incidente-v2'], ['2026-11-19', '098:vocabulario-times-novos-vigencia-corrigida'], ['2026-11-19', '098:vocabulario-etapas-times-novos-vigencia-corrigida'], ['2026-11-27', '118:EI_SUST-tres-partes']]);
    expect(versoes.every((c) => c.texto.includes("'acelerato'"))).toBe(true);
    const metricas = d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica')).map((c) => [c.valores[0], c.valores[1]]);
    expect(metricas).toEqual([['1', 'S4'], ['1', 'S9'], ['1', 'S10'], ['2', 'S8'], ['3', 'S8'], ['5', 'S5'], ['5', 'S6'], ['5', 'S7'], ['5', 'S9'], ['5', 'S11'], ['6', 'S11'], ['7', 'S11'], ['8', 'S8'], ['9', 'EI_SUST'], ['10', 'S1'], ['11', 'S1'], ...['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'O17', 'EI_SUST', 'TENDENCIA_SUST'].map((m) => ['12', m]), ...['S1', 'S2', 'S3', 'S4', 'S10', 'EI_SUST'].map((m) => ['13', m]), ...['S1', 'S9', 'EI_SUST'].map((m) => ['14', m]), ['15', 'S5'], ...['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'O17', 'EI_SUST', 'TENDENCIA_SUST'].map((m) => ['16', m]), ...['S1', 'S2', 'S3', 'S4', 'S10', 'EI_SUST'].map((m) => ['18', m]), ...['S1', 'S9', 'EI_SUST'].map((m) => ['19', m]), ['20', 'EI_SUST'], ['20', 'VISAO_GERAL']]);
  });
  it('idempotente: o que já existe pela referência não é gravado de novo', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [{ x: 1 }] : []));
    expect(await registrarCriteriosAcelerato(d.pool, S, '2026-11-02', AGORA)).toEqual([]);
    expect(d.chamadas.some((c) => c.texto.includes('INSERT'))).toBe(false);
  });
  it('descrição e motivo cabem nas colunas (300 e 500) e as referências são únicas', () => {
    for (const c of CRITERIOS_ACELERATO) { expect(c.descricao.length).toBeLessThanOrEqual(300); expect(c.motivo.length).toBeLessThanOrEqual(500); }
    expect(new Set(CRITERIOS_ACELERATO.map((c) => c.referencia)).size).toBe(CRITERIOS_ACELERATO.length);
  });
});

describe('K-597 T4: critério 113:acelerato-so-incidente (decisão 7a)', () => {
  it('entra em CRITERIOS_ACELERATO com as quinze métricas da Sustentação', () => {
    const c = CRITERIOS_ACELERATO.find((x) => x.referencia === '113:acelerato-so-incidente');
    expect(c?.metricas).toEqual(METRICAS_SUSTENTACAO);
    expect(c?.metricas).toHaveLength(15);
  });
});

describe('K-571 (decisão 29a): cada marca com a sua data', () => {
  const rodar = async (dia: string, existentes: readonly string[] = []) => {
    let id = 0;
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? (existentes.includes(String(q.valores[0])) ? [{ x: 1 }] : []) : q.texto.includes('RETURNING versao_id') ? [{ versao_id: String(++id) }] : []));
    const gravadas = await registrarCriteriosAcelerato(d.pool, S, dia, AGORA);
    const datas = d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio (')).map((c) => [c.valores[3], c.valores[0]]);
    return { d, gravadas, datas };
  };
  const CORR = ['098:vocabulario-times-novos-vigencia-corrigida', '098:vocabulario-etapas-times-novos-vigencia-corrigida'];
  const TRES = ['073:E10-linha-de-base-d1a', '113:acelerato-so-incidente', '113:q4-fora-recorte-incidente-v2', ...CORR];
  const outras = CRITERIOS_ACELERATO.map((c) => c.referencia).filter((r) => !TRES.includes(r));
  it('as três marcas pendentes saem com as datas certas, qualquer que seja a data do comando', async () => {
    for (const dia of ['2026-11-24', '2030-01-01']) {
      const { gravadas, datas } = await rodar(dia, outras);
      expect(gravadas).toEqual(TRES);
      expect(datas).toEqual([['073:E10-linha-de-base-d1a', '2026-11-12'], ['113:acelerato-so-incidente', '2026-11-24'], ['113:q4-fora-recorte-incidente-v2', '2026-11-24'], [CORR[0], '2026-11-19'], [CORR[1], '2026-11-19']]);
    }
  });
  it('as datas moram na entrada; só estas seis declaram data própria', () => {
    expect(CRITERIOS_ACELERATO.filter((c) => c.vigenteDesde !== undefined).map((c) => [c.referencia, c.vigenteDesde])).toEqual([['073:E10-linha-de-base-d1a', '2026-11-12'], ['113:acelerato-so-incidente', '2026-11-24'], ['113:q4-fora-recorte-incidente-v2', '2026-11-24'], [CORR[0], '2026-11-19'], [CORR[1], '2026-11-19'], ['118:EI_SUST-tres-partes', '2026-11-27']]);
  });
  it('marca sem data própria usa a data do comando', async () => {
    const { datas } = await rodar('2026-11-30', CRITERIOS_ACELERATO.map((c) => c.referencia).filter((r) => r !== '105:S1-escala-p'));
    expect(datas).toEqual([['105:S1-escala-p', '2026-11-30']]);
  });
  it('repetir não grava de novo: marcas já existentes ficam como estão (sem UPDATE nem DELETE)', async () => {
    const { d, gravadas } = await rodar('2026-11-24', CRITERIOS_ACELERATO.map((c) => c.referencia));
    expect(gravadas).toEqual([]);
    expect(d.chamadas.some((c) => /INSERT|UPDATE|DELETE/.test(c.texto))).toBe(false);
  });
});

describe('K-308: critério 099:D-7-528 (ADR 0027, item 7.2)', () => {
  it('fica fora de CRITERIOS_ACELERATO: só o comando de reprojeção o grava', () => {
    expect(CRITERIOS_ACELERATO.map((c) => c.referencia)).not.toContain('099:D-7-528');
    expect(CRITERIO_D7_528.metricas).toEqual(['S1', 'S4', 'S9', 'S10', 'EI_SUST']);
    expect(CRITERIO_D7_528.descricao.length).toBeLessThanOrEqual(300);
    expect(CRITERIO_D7_528.motivo.length).toBeLessThanOrEqual(500);
  });
  it('grava a versão do domínio acelerato com a data e as cinco métricas; devolve true', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: '9' }] : []));
    expect(await registrarCriterioD7528(d.pool, S, '2026-11-14', AGORA)).toBe(true);
    const v = d.chamadas.find((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('))!;
    expect([v.valores[0], v.valores[3]]).toEqual(['2026-11-14', '099:D-7-528']);
    expect(v.texto).toContain("'acelerato'");
    expect(d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica')).map((c) => c.valores)).toEqual(
      [['9', 'S1'], ['9', 'S4'], ['9', 'S9'], ['9', 'S10'], ['9', 'EI_SUST']]);
  });
  it('idempotente: existindo a referência, não grava e devolve false', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [{ x: 1 }] : []));
    expect(await registrarCriterioD7528(d.pool, S, '2026-11-14', AGORA)).toBe(false);
    expect(d.chamadas.some((c) => c.texto.includes('INSERT'))).toBe(false);
  });
});

describe('E10 Lote 3 (P-E10-3): hashes do código na entrada de critério', () => {
  const ultimaComCodigo = CRITERIOS_ACELERATO.filter((c) => c.codigo !== undefined).at(-1)!;
  it('linha de base D1a (S5) e Q4 versão 2 (última com codigo), com os hashes do código e sem tocar as anteriores', () => {
    const d1a = CRITERIOS_ACELERATO.find((c) => c.referencia === '073:E10-linha-de-base-d1a')!;
    expect(d1a.metricas).toEqual(['S5']);
    expect(d1a.codigo).toBeDefined();
    // K-598 (25b): a Q4 versão 2 é a última com codigo; a D1a segue gravada, sem apagar.
    expect(ultimaComCodigo.referencia).toBe('113:q4-fora-recorte-incidente-v2');
    expect(ultimaComCodigo.metricas).toEqual([]);
  });
  // A mesma comparação vale para o código atual (CI) e para o código alterado: só a última entrada com `codigo` confere.
  const confere = (hashes: ReturnType<typeof hashesDoCodigo>) => CHAVES.every((k) => hashes[k] === ultimaComCodigo.codigo![k]);
  const CHAVES = ['sql_sha256', 'colunas_sha256', 'campos_sha256'] as const;
  it('hash atual de SQL, colunas e campos é igual ao da última entrada com codigo', () => {
    expect(confere(hashesDoCodigo())).toBe(true);
    expect(hashesDoCodigo()).toEqual(ultimaComCodigo.codigo);
  });
  it('SQL alterado sem entrada nova com codigo quebra a conferência (a mesma comparação do teste anterior)', () => {
    const alterado = { ...hashesDoCodigo(), sql_sha256: sha256Texto(`${textoVersionado()}\n-- alterado`) };
    expect(alterado.sql_sha256).not.toBe(hashesDoCodigo().sql_sha256);
    expect(confere(alterado)).toBe(false);
  });
});
