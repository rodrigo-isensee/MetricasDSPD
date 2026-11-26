import { classificarApontamento } from '@metricas-dspd/metricas/coletor';
import { describe, expect, it } from 'vitest';
import { classificadorDoDicionario } from '../src/modulos/businessmap/apontamento/index.js';
import { classificar as classificarRegistro } from '../src/modulos/businessmap/apontamento/registro.js';
import {
  FORMA_DO_TERMO, lerDicionario, planejarDicionario, sincronizarDicionario, type DicionarioBanco, type TipoDoCard,
} from '../src/modulos/businessmap/apontamento/dicionario.js';
import { gerarGrants } from '../src/plataforma/db/grants.js';
import { montarEsquemas, S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Chamada } from './duble-pg.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 113 (regularidade, lote B1, E18.174), parecer docs/security/113-regularidade-apontamento.md: AB-R2, AB-R5, AB-R8 e AB-R10 no que o lote B1 entrega, sem banco
// (o 42501 e o catálogo do banco de verdade seguem em `grants-api-colunas.pg.test.ts` e `catalogo.pg.test.ts`). Frases e marcadores sintéticos: nenhum nome de pessoa.
const TIPOS: TipoDoCard[] = [{ tipo_id: '11', nome: 'Kaizen' }, { tipo_id: '22', nome: 'Incidente de Produção' }];
const MIGRACAO_B1 = '0050_bm_ref_apontamento_termo_forma';
const ddlB1 = () => MIGRACOES[MIGRACAO_B1]!.ddl(S_PADRAO);

/** O dicionário vigente antes do B1 (versão 2026-11-10-v3): o arquivo de hoje sem o subgrupo Ausência e sem os termos dele. */
function bancoAntesDoB1(): DicionarioBanco {
  const { arquivo } = lerDicionario();
  return {
    subgrupos: arquivo.subgrupos.filter((s) => s.codigo !== 'ausencia').map((s) => ({ ...s })),
    termos: arquivo.termos.filter((t) => t.subgrupo !== 'ausencia').flatMap((t) => t.termos.map((termo) => ({ subgrupo_codigo: t.subgrupo, termo_normalizado: termo }))),
    regras: [{ type_id: '11', condicao: 'sempre', subgrupo_codigo: 'gestao-backlog-rituais' }, { type_id: '22', condicao: 'sem_comentario', subgrupo_codigo: 'incidente-sem-detalhe' }],
  };
}

describe('AB-R8: o lote B1 não cria tabela, view, coluna nem objeto: só linhas novas e a forma do termo', () => {
  it('a migração do B1 só troca o CHECK de ref_apontamento_termo (up e down), sem CREATE, ADD COLUMN, view nem tabela', () => {
    const ddl = ddlB1();
    for (const sql of [...ddl.up, ...ddl.down]) {
      expect(sql, sql).toMatch(/^ALTER TABLE dspd_bm\.ref_apontamento_termo (DROP|ADD) CONSTRAINT /);
      expect(sql, sql).not.toMatch(/CREATE|ADD COLUMN|VIEW/i);
    }
    expect(ddl.up.join('\n')).toContain(String.raw`'^(={0,2}[a-z0-9]{2,40}|[a-z0-9]{2,40} [a-z0-9]{2,40})$'`);
  });
  it('o CHECK do banco e a regex do arquivo são a mesma forma de termo', () => {
    const noBanco = /'(\^\(.*\)\$)'/.exec(ddlB1().up.join('\n'))![1]!;
    expect(noBanco).toBe(FORMA_DO_TERMO.source.replace('(?:', '('));
  });
  it('do dicionário anterior ao B1 para o de hoje só abrem linhas: o subgrupo Ausência e os termos dele; nada fecha e nenhuma regra por tipo muda', () => {
    const { arquivo } = lerDicionario();
    const plano = planejarDicionario(arquivo, bancoAntesDoB1(), TIPOS);
    expect(plano.subgrupos).toEqual({ abrir: [{ codigo: 'ausencia', rotulo: 'Ausência', prioridade: 0 }], fechar: [] });
    expect(plano.termos.fechar).toEqual([]);
    expect(new Set(plano.termos.abrir.map((t) => t.subgrupo_codigo))).toEqual(new Set(['ausencia']));
    expect(plano.termos.abrir).toHaveLength(29);
    expect(plano.regras).toEqual({ abrir: [], fechar: [] });
  });
});

describe('AB-R2: o dspd_api não ganha leitura do que o B1 mexe', () => {
  it('nenhum GRANT do papel dspd_api em ref_apontamento_*, e o da aba segue só em código e rótulo do subgrupo; a migração do B1 não concede nada', () => {
    const cat = {
      bm: { ref_apontamento_termo: ['subgrupo_codigo', 'termo_normalizado', 'vigencia_id'], ref_apontamento_subgrupo: ['codigo', 'rotulo', 'prioridade'] }, ac: {}, core: {},
    };
    const g = gerarGrants(S_PADRAO, cat).filter((x) => x.includes('ref_apontamento_'));
    expect(g.filter((x) => x.endsWith(' TO dspd_api'))).toEqual([]);
    // o papel da aba já lia só código e rótulo do subgrupo (o rótulo "Ausência" é linha nova, sem pessoa); o termo nunca
    expect(g.filter((x) => x.endsWith(' TO dspd_api_apontamento'))).toEqual(['GRANT SELECT (codigo, rotulo) ON dspd_bm.ref_apontamento_subgrupo TO dspd_api_apontamento']);
    for (const sql of [...ddlB1().up, ...ddlB1().down]) expect(sql).not.toMatch(/GRANT|REVOKE|dspd_api/i);
  });
});

describe('AB-R5: comentário com termo de ausência e marcador único: só o subgrupo sobrevive', () => {
  const MARCADOR = 'MARCADOR-AB-R5-7f3a91';
  const { arquivo } = lerDicionario();
  const prioridade = new Map(arquivo.subgrupos.map((s) => [s.codigo, s.prioridade]));
  const dic = {
    versao: arquivo.versao,
    termos: arquivo.termos.map((t) => ({ prioridade: prioridade.get(t.subgrupo)!, subgrupo: t.subgrupo, termos: t.termos })),
    regrasPorTipo: [],
  };
  it('a classificação do coletor devolve subgrupo, máscara, contagem e versão, e nada do texto; a linha que vai à base também não', () => {
    const classificar = classificadorDoDicionario(dic);
    for (const comentario of [`férias ${MARCADOR}`, `${MARCADOR} licença médica`, `Atestado médico ${MARCADOR} do período`, `ponte ${MARCADOR}`]) {
      const saida = classificar({ comentario, typeId: null, categoriaId: null });
      expect(saida.subgrupo, comentario).toBe('ausencia');
      expect(Object.keys(saida).sort()).toEqual(['flags', 'qtdPalavras', 'subgrupo', 'versaoDicionario']);
      const linha = classificarRegistro({
        logged_time_id: '1', card_id: '2', parent_card_id: null, subtask_id: null, lane_id: null, column_id: null, category_id: null,
        data_apontamento: '2026-11-20', segundos: 28_800, registrado_em: null,
      }, saida);
      const tudo = JSON.stringify([saida, linha]).toLowerCase();
      for (const proibido of [MARCADOR, 'marcador', 'ab-r5', 'licença', 'licenca', 'atestado', 'ferias', 'férias']) expect(tudo, proibido).not.toContain(proibido.toLowerCase());
    }
  });
  it('a função da biblioteca: o termo que casou não sai em lugar algum do resultado', () => {
    const r = classificarApontamento({ comentario: `férias ${MARCADOR}`, typeId: null }, dic);
    expect(r.subgrupo).toBe('ausencia');
    expect(JSON.stringify(r)).not.toMatch(/marcador|ferias|férias/i);
  });
});

describe('AB-R10: a exposição da Ausência por pessoa (51b) só existe com a versão do dicionário que a criou', () => {
  it('o arquivo versionado é a versão 2026-11-25-v5 e só ela traz o subgrupo ausencia; o dicionário anterior não o tem', () => {
    const { arquivo } = lerDicionario();
    expect(arquivo.versao).toBe('2026-11-25-v5');
    expect(arquivo.subgrupos.some((s) => s.codigo === 'ausencia')).toBe(true);
    expect(bancoAntesDoB1().subgrupos.some((s) => s.codigo === 'ausencia')).toBe(false);
  });
  it('a carga do B1 registra versão de critério própria (T2.6, domínio businessmap) e liga as linhas novas a ela: é a marca da distribuição (família dicionario-)', async () => {
    const { arquivo } = lerDicionario();
    const antes = bancoAntesDoB1();
    const escritas: Chamada[] = [];
    const db = criarDublePg((c) => {
      const t = c.texto;
      if (t.startsWith('INSERT INTO dspd_core.ref_versao_criterio')) { escritas.push(c); return [{ versao_id: '88' }]; }
      if (t.startsWith('INSERT INTO') || t.startsWith('UPDATE ')) { escritas.push(c); return []; }
      if (t.includes('FROM dspd_bm.ref_apontamento_subgrupo')) return antes.subgrupos;
      if (t.includes('FROM dspd_bm.ref_apontamento_termo')) return antes.termos;
      if (t.includes('FROM dspd_bm.ref_apontamento_regra_tipo')) return antes.regras;
      if (t.includes('FROM dspd_bm.ref_tipo_card')) return TIPOS;
      if (t.includes('max(vigente_desde)')) return [{ ultima: '2026-11-10' }];
      return [];
    });
    const r = await sincronizarDicionario(db.pool, montarEsquemas(''), { arquivo, sha256: 'b'.repeat(64) }, '2026-11-25', new Date('2026-11-25T12:00:00Z'));
    expect(r).toMatchObject({ versaoRegistrada: true, subgrupos: 1, termos: 29, regras: 0, fechados: { subgrupos: 0, termos: 0, regras: 0 } });
    const versao = escritas.find((c) => c.texto.includes('ref_versao_criterio'))!;
    expect(versao.valores[0]).toBe('2026-11-25');
    expect(versao.valores[3]).toBe(`059:ref-apontamento:2026-11-25-v5:${'b'.repeat(64)}`);
    const novas = escritas.filter((c) => /^INSERT INTO dspd_bm\.ref_apontamento_(subgrupo|termo) /.test(c.texto));
    expect(novas).toHaveLength(30);
    for (const c of novas) expect(c.valores).toContain('88');
    expect(escritas.some((c) => c.texto.startsWith('UPDATE '))).toBe(false);
  });
});
