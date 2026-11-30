import { describe, expect, it } from 'vitest';
import { CAMPOS_APONTAMENTO, CAMPOS_CLASSIFICACAO } from '../src/modulos/businessmap/allow-list.js';
import { atualizarHierarquia, escopoDoWorklog, gravarStgApontamento, projetarFatoApontamento, registrarEventos } from '../src/modulos/businessmap/apontamento/gravacao.js';
import { COLUNA_DO_CAMPO, FLAGS, type LinhaClassificada } from '../src/modulos/businessmap/apontamento/registro.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg } from './duble-pg.js';

// Pedido 059, A3 (CA-AP-13): o SQL do módulo só grava as colunas da constante e só usa ON CONFLICT com alvo explícito e DO NOTHING.
const REGISTRO = [...CAMPOS_APONTAMENTO.map((c) => COLUNA_DO_CAMPO[c]), ...CAMPOS_CLASSIFICACAO, 'registro_sha256'];

describe('SQL do apontamento: colunas só da constante e ON CONFLICT com alvo explícito (CA-AP-13)', () => {
  const S = montarEsquemas('');
  const linha: LinhaClassificada = {
    logged_time_id: '1', card_id: '2', parent_card_id: null, subtask_id: null, lane_id: null, column_id: null, category_id: null, data_apontamento: '2026-10-20', segundos: 60,
    registrado_em: null, subgrupo_codigo: 'x', flags_qualidade: 0, qtd_palavras: 1, versao_dicionario: 'v', registro_sha256: 'ab'.repeat(32),
  };
  it('o INSERT da staging lista exatamente a allow-list, a classificação e o hash, e carrega o JSON sem comentário nem pessoa', async () => {
    const banco = criarDublePg();
    await gravarStgApontamento(banco.pool, S, [linha], 5, new Date(0));
    const sql = banco.chamadas[0]!.texto;
    const lista = /INSERT INTO dspd_bm\.stg_apontamento \(([^)]*)\)/.exec(sql)![1]!.split(',').map((c) => c.trim());
    expect(lista).toEqual([...REGISTRO, 'versao', 'coletado_em', 'coleta_id']);
    expect(sql).toContain('ON CONFLICT ON CONSTRAINT uq_stg_apontamento DO NOTHING');
    // A2: versão = última + 1, e a linha só entra quando o hash difere do da última versão do mesmo id
    expect(sql).toContain('COALESCE(u.versao, 0) + 1');
    expect(sql).toContain('ORDER BY s.versao DESC LIMIT 1');
    expect(sql).toContain("WHERE u.registro_sha256 IS DISTINCT FROM decode(v.registro_sha256, 'hex')");
    expect(banco.chamadas[0]!.valores[0]).not.toMatch(/comment|user_id|pessoa/);
  });
  it('A8 do review: a máscara do UPDATE do fato preserva exatamente os bits 8 (hierarquia) e 16 (reservado); a releitura não apaga nenhum dos dois', async () => {
    expect(FLAGS.SEM_INICIATIVA).toBe(8);
    expect(FLAGS.VALOR_ATIPICO).toBe(16);
    const banco = criarDublePg();
    await projetarFatoApontamento(banco.pool, S, [{ ...linha, pessoa_ref: null, type_id: null, type_id_alvo: null }], 1, new Date(0));
    const mascara = /flags_qualidade = v\.flags_qualidade \| \(f\.flags_qualidade & (\d+)\)/.exec(banco.chamadas[0]!.texto)![1]!;
    expect(Number(mascara)).toBe(FLAGS.SEM_INICIATIVA | FLAGS.VALOR_ATIPICO);
    // a hierarquia mexe só no bit 8 (e preserva os demais, o 16 inclusive)
    await atualizarHierarquia(banco.pool, S, 1, new Date(0));
    expect(banco.chamadas.map((c) => c.texto).join('\n')).toContain('(f.flags_qualidade & 23) | n.bit');
    expect(31 & ~FLAGS.SEM_INICIATIVA).toBe(23);
  });
  it('nenhum SQL do módulo usa DO UPDATE, SELECT *, DELETE nem ON CONFLICT sem alvo; o SQL só recebe parâmetros posicionais', async () => {
    const banco = criarDublePg();
    const comPessoa = { ...linha, pessoa_ref: null, type_id: null, type_id_alvo: null };
    await escopoDoWorklog(banco.pool, S);
    await gravarStgApontamento(banco.pool, S, [linha], 1, new Date(0));
    await projetarFatoApontamento(banco.pool, S, [comPessoa], 1, new Date(0));
    await registrarEventos(banco.pool, S, 'excluido_detectado', [{ logged_time_id: '1', card_id: '2', parent_card_id: null }], '2026-11-04', 1, new Date(0));
    await registrarEventos(banco.pool, S, 'reaparecido', [{ logged_time_id: '1', card_id: '2', parent_card_id: null }], '2026-11-04', 1, new Date(0));
    await atualizarHierarquia(banco.pool, S, 1, new Date(0));
    const todos = banco.chamadas.map((c) => c.texto).join('\n');
    expect(todos).not.toMatch(/DO\s+UPDATE|SELECT\s+\*|\bDELETE\b|TRUNCATE/i);
    expect([...todos.matchAll(/ON CONFLICT(?! ON CONSTRAINT)/g)]).toEqual([]);
    for (const m of todos.matchAll(/ON CONFLICT ON CONSTRAINT (\w+) (\w+ \w+)/g)) expect(m[2]).toBe('DO NOTHING');
    for (const nome of ['uq_stg_apontamento', 'uq_evt_apontamento', 'fato_apontamento_pkey', 'dim_card_raiz_pkey']) expect(todos).toContain(nome);
    expect(registrarEventos).toBeTypeOf('function');
  });
  it('registrarEventos sem itens não toca o banco', async () => {
    const banco = criarDublePg();
    expect(await registrarEventos(banco.pool, S, 'reaparecido', [], '2026-11-04', 1, new Date(0))).toEqual([]);
    expect(banco.chamadas).toHaveLength(0);
  });

  describe('K-668 (pedido 113): projeto é só o card do tipo Projeto no quadro do Gerente', () => {
    const cardsDe = (tipoProjeto: { tipo_id: string }[]) => criarDublePg((q) => {
      if (q.texto.includes('ref_tipo_card')) return tipoProjeto;
      if (q.texto.includes('FROM dspd_bm.dim_card c')) {
        return [
          { card_id: '1', card_pai: null, granularidade: 'projeto', quadro_id: '35', type_id: '4' }, // Projeto no 35: é projeto
          { card_id: '2', card_pai: '1', granularidade: 'projeto', quadro_id: '35', type_id: '9' }, // outro tipo no 35: a cadeia segue para o pai
          { card_id: '3', card_pai: null, granularidade: 'projeto', quadro_id: '7', type_id: '4' }, // Projeto fora do 35: não é
          { card_id: '4', card_pai: null, granularidade: 'frente', quadro_id: '35', type_id: '4' }, // tipo certo, granularidade fora: não é
        ];
      }
      return [];
    });
    const raizes = (b: ReturnType<typeof cardsDe>) => {
      const c = b.chamadas.find((x) => x.texto.includes('UPDATE dspd_bm.dim_card_raiz'))!;
      return JSON.parse(c.valores[0] as string) as { card_id: string; raiz_card_id: string; raiz_eh_iniciativa: boolean }[];
    };
    it('lê o id do tipo Projeto de ref_tipo_card pelo nome (sem número no código) e só o Projeto do quadro 35 é raiz-projeto', async () => {
      const b = cardsDe([{ tipo_id: '4' }]);
      const avisos: unknown[] = [];
      await atualizarHierarquia(b.pool, S, 1, new Date(0), (a) => avisos.push(a));
      expect(b.chamadas[0]!.valores).toEqual(['Projeto']);
      const r = raizes(b);
      expect(r.map((x) => [x.card_id, x.raiz_card_id, x.raiz_eh_iniciativa])).toEqual([['1', '1', true], ['2', '1', true], ['3', '3', false], ['4', '4', false]]);
      expect(avisos).toEqual([{ evento: 'apontamento_projetos_na_hierarquia', projetos: 1 }]);
    });
    it('sem o tipo Projeto na referência ninguém é projeto, com aviso (nunca cai no predicado antigo)', async () => {
      for (const ref of [[], [{ tipo_id: '4' }, { tipo_id: '5' }]]) {
        const b = cardsDe(ref);
        const avisos: unknown[] = [];
        await atualizarHierarquia(b.pool, S, 1, new Date(0), (a) => avisos.push(a));
        expect(raizes(b).every((x) => !x.raiz_eh_iniciativa)).toBe(true);
        expect(avisos).toEqual([{ evento: 'apontamento_tipo_projeto_ausente', projetos: 0 }]);
      }
    });
    it('o UPDATE do fato grava NULL em iniciativa_card_id quando a raiz não é projeto, e só mexe no que mudou', async () => {
      const b = cardsDe([{ tipo_id: '4' }]);
      await atualizarHierarquia(b.pool, S, 1, new Date(0));
      const sql = b.chamadas.map((c) => c.texto).find((t) => t.includes('UPDATE dspd_bm.fato_apontamento'))!;
      expect(sql).toContain('iniciativa_card_id = CASE WHEN n.bit = 0 THEN n.raiz ELSE NULL END');
      expect(sql).toContain('f.iniciativa_card_id IS DISTINCT FROM (CASE WHEN n.bit = 0 THEN n.raiz ELSE NULL END)');
      expect(sql).not.toMatch(/\bDELETE\b/);
    });
  });
});
