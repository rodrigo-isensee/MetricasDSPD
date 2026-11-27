import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { METRICA_IDS } from '@metricas-dspd/contratos';
import { criteriosDe } from '@metricas-dspd/metricas/core';
import { lerVersoes } from '../src/modulos/operacao/repositorio.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import {
  CRITERIO_AMOSTRA_PEQUENA, DATA_VIGENCIA_AMOSTRA_PEQUENA, METRICAS_AMOSTRA_PEQUENA, METRICA_AMOSTRA_PEQUENA_APONTAMENTO, REFERENCIA_AMOSTRA_PEQUENA, REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO, CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO, registrarCriterioAmostraPequena,
} from '../src/modulos/referencia/criterios-amostra-pequena.js';
import { criarDublePg } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-11-24T12:00:00Z');
const DOMINIOS = ['businessmap', 'acelerato', 'pesquisa'] as const;

describe('pedido 113 (K-592 L5, T2.6): versão de critério da amostra pequena', () => {
  it('grava uma linha por domínio com a mesma referência e a data informada, e as métricas de cada domínio, só com INSERT', async () => {
    let seq = 0;
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: String(++seq) }] : []));
    expect(await registrarCriterioAmostraPequena(d.pool, S, DATA_VIGENCIA_AMOSTRA_PEQUENA, AGORA)).toEqual([...DOMINIOS.map((x) => x + ':' + REFERENCIA_AMOSTRA_PEQUENA), 'businessmap:' + REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO]);
    const todasVersoes = d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('));
    const versoes = todasVersoes.slice(0, 3);
    expect(todasVersoes.map((v) => v.valores[1])).toEqual([...DOMINIOS, 'businessmap']);
    expect(todasVersoes[3]!.valores[4]).toBe('113:amostra-pequena-apontamento');
    expect(d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica') && c.valores[0] === '4').map((c) => c.valores[1])).toEqual([METRICA_AMOSTRA_PEQUENA_APONTAMENTO]);
    for (const v of versoes) {
      expect(v.valores[0]).toBe('2026-11-23');
      expect(v.valores[4]).toBe('113:amostra-pequena');
    }
    DOMINIOS.forEach((dom, i) => {
      const ms = d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica') && c.valores[0] === String(i + 1)).map((c) => c.valores[1]);
      expect(ms).toEqual([...METRICAS_AMOSTRA_PEQUENA[dom]]);
    });
    expect(d.chamadas.some((c) => /\b(UPDATE|DELETE)\b/.test(c.texto))).toBe(false);
  });

  it('idempotente: já registrada, não grava nada; falta um domínio, grava só ele; descrição e motivo cabem nas colunas', async () => {
    const todas = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [{ '?column?': 1 }] : []));
    expect(await registrarCriterioAmostraPequena(todas.pool, S, '2026-11-23', AGORA)).toEqual([]);
    expect(CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO.descricao.length).toBeLessThanOrEqual(300);
    expect(CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO.motivo.length).toBeLessThanOrEqual(500);
    expect(todas.chamadas.filter((c) => c.texto.includes('INSERT'))).toEqual([]);
    const falta = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? (q.valores[0] === 'acelerato' ? [] : [{ '?column?': 1 }]) : q.texto.includes('RETURNING') ? [{ versao_id: '7' }] : []));
    expect(await registrarCriterioAmostraPequena(falta.pool, S, '2026-11-23', AGORA)).toEqual(['acelerato:' + REFERENCIA_AMOSTRA_PEQUENA]);
    expect(falta.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio (')).map((c) => c.valores[1])).toEqual(['acelerato']);
    expect(CRITERIO_AMOSTRA_PEQUENA.descricao.length).toBeLessThanOrEqual(300);
    expect(CRITERIO_AMOSTRA_PEQUENA.motivo.length).toBeLessThanOrEqual(500);
    expect(CRITERIO_AMOSTRA_PEQUENA.descricao).toContain('amostra pequena');
  });

  it('a lista de métricas bate com o código da biblioteca (quem chama um ponto de corte) e cada id existe em METRICA_IDS; domínios nunca se misturam', () => {
    const raiz = new URL('../../packages/metricas/src/', import.meta.url).pathname;
    const CORTE = /publicavel\(|MINIMO_AMOSTRA|estatistica\(|taxa\(|pctDiasUteis\(|pctOuNulo\(|percentis\(|resumoComMedia\(|histograma\(|simular|esperaPrevisao|estatisticaEspera|pontoEspera|preverTermino|preverItens/;
    const IDS_EI: Record<string, string[]> = { businessmap: ['EI_FL1', 'EI_FL2', 'EI_FL3'], acelerato: ['EI_SUST'] };
    const usaCorte = (caminho: string): boolean => CORTE.test(readFileSync(caminho, 'utf8'));
    // ei.ts vale pelos ids do nível do domínio; visaoGeral.ts (na raiz, painel dos dois domínios) vale por VISAO_GERAL nas linhas de BM e de Acelerato.
    const achadas = (pasta: string): string[] => [
      ...readdirSync(join(raiz, pasta)).filter((f) => /^(?:[oste]\d+|pv1)\.ts$/.test(f) && usaCorte(join(raiz, pasta, f))).map((f) => f.replace('.ts', '').toUpperCase()),
      ...(pasta !== 'pesquisa' && usaCorte(join(raiz, pasta, 'ei.ts')) ? IDS_EI[pasta]! : []),
      ...(pasta !== 'pesquisa' && usaCorte(join(raiz, 'visaoGeral.ts')) ? ['VISAO_GERAL'] : []),
      // L4b: o Apontamento (businessmap/apontamento/, fora do padrão de nome das métricas) entra pela marca própria, se a biblioteca dele chama o ponto de corte.
      ...(pasta === 'businessmap' && readdirSync(join(raiz, pasta, 'apontamento')).filter((f) => /\.ts$/.test(f) && !/\.test\.ts$/.test(f)).some((f) => usaCorte(join(raiz, pasta, 'apontamento', f)))
        ? [METRICA_AMOSTRA_PEQUENA_APONTAMENTO]
        : []),
    ];
    const ordem = (xs: readonly string[]): string[] => [...xs].sort();
    expect(ordem([...METRICAS_AMOSTRA_PEQUENA.businessmap, ...CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO.metricas])).toEqual(ordem(achadas('businessmap')));
    expect(ordem(METRICAS_AMOSTRA_PEQUENA.acelerato)).toEqual(ordem(achadas('acelerato')));
    expect(ordem(METRICAS_AMOSTRA_PEQUENA.pesquisa)).toEqual(ordem(achadas('pesquisa')));
    const ids = new Set<string>(METRICA_IDS);
    const todas = DOMINIOS.flatMap((d) => METRICAS_AMOSTRA_PEQUENA[d]);
    for (const m of todas) expect(ids.has(m), m).toBe(true);
    // E18.334: a marca do Apontamento tem versão própria (referência e vigência próprias); fica fora da lista da linha do L5 (que nunca é reescrita)
    expect(METRICAS_AMOSTRA_PEQUENA.businessmap).not.toContain(METRICA_AMOSTRA_PEQUENA_APONTAMENTO);
    expect(CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO.metricas).toEqual([METRICA_AMOSTRA_PEQUENA_APONTAMENTO]);
    expect(METRICAS_AMOSTRA_PEQUENA.acelerato).not.toContain(METRICA_AMOSTRA_PEQUENA_APONTAMENTO);
    expect(METRICAS_AMOSTRA_PEQUENA.pesquisa).not.toContain(METRICA_AMOSTRA_PEQUENA_APONTAMENTO);
    for (const d of DOMINIOS) expect(new Set(METRICAS_AMOSTRA_PEQUENA[d]).size).toBe(METRICAS_AMOSTRA_PEQUENA[d].length);
    // só VISAO_GERAL aparece em dois domínios (uma linha por domínio, sem cálculo misturado)
    const repetidas = todas.filter((m, i) => todas.indexOf(m) !== i);
    expect(repetidas).toEqual(['VISAO_GERAL']);
    expect(METRICAS_AMOSTRA_PEQUENA.acelerato.every((m) => m.startsWith('S') || m === 'EI_SUST' || m === 'VISAO_GERAL')).toBe(true);
    expect(METRICAS_AMOSTRA_PEQUENA.businessmap.some((m) => m.startsWith('S') || m === 'PV1' || m === 'EI_SUST')).toBe(false);
    for (const m of ['T6', 'EI_FL1', 'EI_FL2', 'EI_FL3', 'VISAO_GERAL']) expect(METRICAS_AMOSTRA_PEQUENA.businessmap).toContain(m);
    for (const m of ['EI_SUST', 'VISAO_GERAL']) expect(METRICAS_AMOSTRA_PEQUENA.acelerato).toContain(m);
  });

  it('um resultado de série que cruza a data traz a marca em criterios.serie (por domínio) e não a traz fora do período', async () => {
    const d = criarDublePg(() => METRICAS_AMOSTRA_PEQUENA.businessmap.map((m) => ({ versao_id: '5', vigente_desde: '2026-11-23', descricao: CRITERIO_AMOSTRA_PEQUENA.descricao, metrica_id: m })));
    const versoes = await lerVersoes(d.pool, 'businessmap', S);
    expect(d.chamadas[0]!.valores).toEqual(['businessmap']);
    // termina em 23/11: a versão dos tipos com nome real (24/11, pedido 113) fica fora e não entra na conta desta marca
    const cruza = { inicio: '2026-11-02', fim: '2026-11-23' };
    expect(criteriosDe('O3', cruza, cruza, versoes).serie).toEqual([{ id: '5', data: '2026-11-23', descricao: CRITERIO_AMOSTRA_PEQUENA.descricao }]);
    expect(criteriosDe('O3', { inicio: '2026-10-05', fim: '2026-11-01' }, cruza, versoes).serie).toEqual([]);
    expect(criteriosDe('S3', cruza, cruza, versoes).serie).toEqual([]);
  });
});
