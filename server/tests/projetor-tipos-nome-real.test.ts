import { describe, expect, it } from 'vitest';
import { opcoesFiltro } from '../src/modulos/referencia/servico.js';
import { queryFluxoSchema } from '../src/modulos/metricas/schemas.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';
import { projetarBusinessMap } from '../src/modulos/businessmap/projetor.js';
import { ROTULO_PRODUTO_AGREGADO, rotuloDaProjecao } from '../src/modulos/businessmap/normalizador.js';
import { carregarConfigProjetorBusinessMap } from '../src/plataforma/config.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// P-113-TIPOS = 2a (E18.397): chave BM_TIPOS_NOME_REAL desligada por padrão; a projeção (e a coleta das 06:00, que a chama) só grava nome real com ela ligada.
const S = montarEsquemas('');
const V = { vigente_de: '2020-01-01', vigente_ate: null, motivo: null };
const REF: Record<string, unknown[]> = {
  ref_coluna: [{ ...V, quadro_id: 'Q', coluna_id: '3', workflow_id: 'W', section: 3, eh_descarte: false, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 3 }],
  ref_workflow: [{ ...V, quadro_id: 'Q', workflow_id: 'W', nivel: 'story' }],
  ref_time_workflow: [{ ...V, workflow_id: 'W', time_id: 1, situacao: 'time' }],
  ref_time: [{ ...V, time_id: 1, nome: 'Time A' }],
  ref_tipo_card: [{ ...V, tipo_id: '11', nome: 'História', eh_item: true, categoria: 'produto' }, { ...V, tipo_id: '10', nome: 'Bug', eh_item: true, categoria: 'bug_interno' }],
};
const montar = (typeId: number) => criarDublePg((q: Chamada): Resposta => {
  const t = q.texto;
  if (t.includes('pg_try_advisory_lock')) return [{ ok: true }];
  if (t.includes("'projecao'")) return [{ coleta_id: '88' }];
  for (const [tabela, linhas] of Object.entries(REF)) if (t.includes(`FROM dspd_bm.${tabela}`)) return linhas as never[];
  if (t.startsWith('SELECT DISTINCT id_origem')) return (q.valores[0] as string) < '1' ? [{ id_origem: '1' }] : [];
  if (t.includes('SELECT DISTINCT ON (id_origem) stg_sk')) {
    return [{ stg_sk: '10', id_origem: '1', excluido_detectado: false, coletado_em: new Date('2026-11-01T09:00:00Z'),
      payload: { card_id: 1, type_id: typeId, created_at: '2026-10-01T10:00:00Z', board_id: 'Q', workflow_id: 'W', column_id: 3, title: 'T' } }];
  }
  return [];
});
const tiposGravados = async (typeId: number, tiposNomeReal?: boolean): Promise<unknown[]> => {
  const d = montar(typeId);
  await projetarBusinessMap({ pool: d.pool, S, agora: () => new Date('2026-11-02T12:00:00Z'), ...(tiposNomeReal === undefined ? {} : { tiposNomeReal }) });
  return d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_bm.dim_card ')).flatMap((c) => c.valores);
};

describe('chave BM_TIPOS_NOME_REAL na projeção', () => {
  it('desligada (ausente ou falsa): a coleta das 06:00 não grava nome real, grava a categoria agregada', async () => {
    for (const chave of [undefined, false]) {
      const v = await tiposGravados(11, chave);
      expect(v).toContain(ROTULO_PRODUTO_AGREGADO);
      expect(v).not.toContain('História');
    }
  });
  it('ligada: grava o nome real; as outras categorias seguem com o rótulo fixo nos dois estados', async () => {
    const ligada = await tiposGravados(11, true);
    expect(ligada).toContain('História');
    expect(ligada).not.toContain(ROTULO_PRODUTO_AGREGADO);
    expect(await tiposGravados(10, false)).toContain('Bug interno');
    expect(await tiposGravados(10, true)).toContain('Bug interno');
  });
  it('rotuloDaProjecao: só a categoria produto depende da chave', () => {
    expect(rotuloDaProjecao('produto', 'Gestão', false)).toBe('Trabalho de produto');
    expect(rotuloDaProjecao('produto', 'Gestão', true)).toBe('Gestão');
    expect(rotuloDaProjecao('melhoria', 'Qualquer', false)).toBe('Melhoria');
  });
});

describe('config da chave BM_TIPOS_NOME_REAL', () => {
  const coletor = 'postgres://dspd_coletor:coletor_dev@127.0.0.1:5432/metricas';
  it('padrão desligado (ausente ou vazia); só `ligado` liga; outro valor recusa citando só o nome', () => {
    expect(carregarConfigProjetorBusinessMap({ PG_COLETOR_URL: coletor }).BM_TIPOS_NOME_REAL).toBe(false);
    expect(carregarConfigProjetorBusinessMap({ PG_COLETOR_URL: coletor, BM_TIPOS_NOME_REAL: '' }).BM_TIPOS_NOME_REAL).toBe(false);
    expect(carregarConfigProjetorBusinessMap({ PG_COLETOR_URL: coletor, BM_TIPOS_NOME_REAL: 'ligado' }).BM_TIPOS_NOME_REAL).toBe(true);
    expect(() => carregarConfigProjetorBusinessMap({ PG_COLETOR_URL: coletor, BM_TIPOS_NOME_REAL: 'sim' })).toThrow(/^Configuração inválida \(variáveis: BM_TIPOS_NOME_REAL\)$/);
  });
});

describe('id da categoria agregada com a chave desligada (review A13: o front 0.6.0 só aceita trabalho-produto)', () => {
  const dbTipos = (tipos: string[]): Consultavel => ({
    query: async (texto: string) => {
      if (texto.includes('DISTINCT tipo FROM')) return { rows: tipos.map((tipo) => ({ tipo })) };
      if (texto.includes('min(')) return { rows: [{ inicio: null }] };
      return { rows: [] };
    },
  }) as unknown as Consultavel;
  it('a opção sai com o id trabalho-produto, não trabalho-de-produto; nome real segue com o slug', async () => {
    const o = await opcoesFiltro(dbTipos(['Trabalho de produto', 'Melhoria']), 'businessmap', new Date('2026-11-12T12:00:00-03:00'));
    const tipos = (o as { tipos: { id: string; nome: string }[] }).tipos;
    expect(tipos).toContainEqual({ id: 'trabalho-produto', nome: 'Trabalho de produto' });
    expect(tipos.map((t) => t.id)).not.toContain('trabalho-de-produto');
    const real = await opcoesFiltro(dbTipos(['Item de trabalho']), 'businessmap', new Date('2026-11-12T12:00:00-03:00'));
    expect((real as { tipos: unknown[] }).tipos).toEqual([{ id: 'item-de-trabalho', nome: 'Item de trabalho' }]);
  });
  it('?tipo=trabalho-produto casa com o rótulo Trabalho de produto no filtro; id fixo segue igual', () => {
    const r = queryFluxoSchema.parse({ tipo: 'trabalho-produto,melhoria' });
    expect(r.filtros.tipo).toEqual(['Trabalho de produto', 'Melhoria']);
  });
});
