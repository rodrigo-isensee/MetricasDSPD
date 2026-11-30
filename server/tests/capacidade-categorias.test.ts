import { readFileSync } from 'node:fs';
import { CATEGORIAS_CAPACIDADE, categoriaCapacidadeSchema, respostaCapacidadeSchema } from '@metricas-dspd/contratos';
import { gerarCapacidadeMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import {
  analisarCategorias, CATEGORIAS, classificarCategoria, ErroCategorias, lerCategorias, slug, TIPOS_DE_REGRA, type ArquivoCategorias, type CardParaCategoria,
} from '../src/modulos/businessmap/apontamento/categorias.js';
import {
  carregarRegrasCategoria, planejarCategorias, referenciaDasCategorias, sincronizarCategorias, type RegraBanco,
} from '../src/modulos/businessmap/apontamento/categorias-carga.js';
import { montarEsquemas, S_PADRAO } from '../src/plataforma/db/esquemas.js';
import * as m0055 from '../migrations/0055_bm_ref_capacidade_categoria.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// Pedido 119, E1.20 (L4, K-898): mecanismo das categorias de investimento da aba Capacidade. Sem banco: o SQL real e a migração vão ao .pg.
const S = montarEsquemas('');
const arquivo = (extra: Partial<ArquivoCategorias> = {}): ArquivoCategorias => ({
  versao: 'v1',
  regras: [{ id: 'reg-obrigacao-legal', ordem: 10, tipoRegra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' }],
  ...extra,
});
const { arquivo: DO_REPO } = lerCategorias();
const recusa = (f: () => unknown): ErroCategorias => {
  try { f(); } catch (e) { return e as ErroCategorias; }
  throw new Error('esperava recusa');
};

describe('arquivo versionado das regras de categoria', () => {
  it('o arquivo do repositório é válido: Regulatório pelo objetivo Obrigação legal primeiro (P5) e as 4 finalidades do campo 52 (C2)', () => {
    const { sha256 } = lerCategorias();
    expect(DO_REPO.versao).toBe('2026-11-30-v1');
    expect(DO_REPO.regras.map((r) => [r.ordem, r.tipoRegra, r.valor, r.categoria])).toEqual([
      [10, 'objetivo', 'obrigacao-legal', 'regulatorio'],
      [11, 'tipo', 'gestao', 'administrativo'],
      [12, 'tipo', 'status-report', 'administrativo'],
      [13, 'tipo', 'sprint', 'administrativo'],
      [14, 'tipo', 'capacitacao', 'capacitacao'],
      [15, 'tipo', 'consultoria', 'consultoria'],
      [20, 'finalidade', 'evolucao_negocio', 'evolucao-negocio'],
      [30, 'finalidade', 'saude_tecnologica', 'saude-tecnologica'],
      [40, 'finalidade', 'eficiencia_engenharia', 'eficiencia-engenharia'],
      [50, 'finalidade', 'regulatorio', 'regulatorio'],
    ]);
    expect(sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it('Administrativo pelo nome do tipo (BK1b, E1.176): Gestão, Status Report e a Sprint; o resto não', () => {
    const adm = (c: CardParaCategoria) => classificarCategoria(c, DO_REPO.regras).categoria;
    // (1) Gestão sob projeto com finalidade evolucao_negocio: o tipo (ordem 11) vem antes da finalidade (ordem 20)
    const projeto: CardParaCategoria = { finalidade: 'evolucao_negocio' };
    expect(adm({ tipo: 'Gestão', pai: projeto })).toBe('administrativo');
    // (2) hora em subtarefa de card Gestão: a subtarefa segue o card dela
    expect(adm({ ehSubtarefa: true, tipo: 'Subtarefa', pai: { tipo: 'Gestão', pai: projeto } })).toBe('administrativo');
    // (3) direto no card Sprint é administrativo; em story filha da Sprint, não: segue a finalidade herdada
    expect(adm({ tipo: 'Sprint' })).toBe('administrativo');
    expect(adm({ tipo: 'Story', pai: { tipo: 'Sprint', pai: projeto } })).toBe('evolucao-negocio');
    expect(adm({ tipo: 'Story', pai: { tipo: 'Sprint' } })).toBe('nao-classificado');
    // (4) Status Report
    expect(adm({ tipo: 'Status Report' })).toBe('administrativo');
    // (5) Acompanhamento Atividades, Processos, Risco e Dependência ficam fora
    for (const tipo of ['Acompanhamento Atividades', 'Processos', 'Risco', 'Dependência', 'Discovery']) expect(adm({ tipo })).toBe('nao-classificado');
    expect(adm({ tipo: 'Risco', pai: projeto })).toBe('evolucao-negocio'); // herda a finalidade (Q-E = a)
    // (6) Gestão com objetivo Obrigação legal: o objetivo (ordem 10) vale antes do tipo
    expect(adm({ tipo: 'Gestão', objetivo: 'obrigacao-legal' })).toBe('regulatorio');
    // o nome sem acento e em outra caixa também casa (slug)
    expect(adm({ tipo: 'GESTAO' })).toBe('administrativo');
  });
  it('Capacitação e Consultoria pelo nome do tipo (K-913, E1.229): o objetivo vale antes, o tipo vale antes da finalidade; outros tipos não entram', () => {
    const cat = (c: CardParaCategoria) => classificarCategoria(c, DO_REPO.regras).categoria;
    expect(cat({ tipo: 'Capacitação' })).toBe('capacitacao');
    expect(cat({ tipo: 'Consultoria' })).toBe('consultoria');
    expect(cat({ ehSubtarefa: true, tipo: 'Subtarefa', pai: { tipo: 'Capacitação' } })).toBe('capacitacao');
    expect(cat({ tipo: 'Capacitação', objetivo: 'obrigacao-legal' })).toBe('regulatorio');
    expect(cat({ tipo: 'Consultoria', finalidade: 'saude_tecnologica' })).toBe('consultoria');
    expect(cat({ tipo: 'Capacitação', pai: { finalidade: 'evolucao_negocio' } })).toBe('capacitacao');
    expect(cat({ tipo: 'Capacitacao' })).toBe('capacitacao');
    expect(cat({ tipo: 'Treinamento' })).toBe('nao-classificado');
  });
  it('as regras de finalidade usam os códigos do campo 52 em businessmap-dominio.json (value_id 140 a 143, Regulatório incluído)', () => {
    const dominio = JSON.parse(readFileSync(new URL('../../docs/architecture/fontes/businessmap-dominio.json', import.meta.url), 'utf8')) as {
      campos: { field_id: string; valores: { codigo: string; value_id?: string }[] }[];
    };
    const valores = dominio.campos.find((c) => c.field_id === '52')?.valores ?? [];
    expect(valores.map((v) => [v.value_id, v.codigo])).toEqual([['140', 'evolucao_negocio'], ['141', 'saude_tecnologica'], ['142', 'eficiencia_engenharia'], ['143', 'regulatorio']]);
    const deFinalidade = DO_REPO.regras.filter((r) => r.tipoRegra === 'finalidade');
    expect(deFinalidade.map((r) => r.valor)).toEqual(valores.map((v) => v.codigo));
    const ordem = (id: string) => DO_REPO.regras.find((r) => r.id === id)!.ordem;
    expect(ordem('regulatorio-finalidade-regulatorio')).toBeGreaterThan(ordem('regulatorio-objetivo-obrigacao-legal'));
  });
  it('JSON inválido, campo desconhecido, categoria fora da lista e tipo fora da lista são recusados sem citar o valor', () => {
    expect(recusa(() => analisarCategorias('{ não é json')).message).toBe('o arquivo das categorias da capacidade não é um JSON válido');
    const ruim = (r: Record<string, unknown>) => analisarCategorias(JSON.stringify({ versao: 'v1', regras: [{ id: 'a', ordem: 1, tipoRegra: 'objetivo', valor: 'x', categoria: 'regulatorio', ...r }] }));
    expect(recusa(() => ruim({ categoria: 'inventada-segredo123' })).message).toBe('o arquivo das categorias da capacidade é inválido (regras.0)');
    expect(recusa(() => ruim({ tipoRegra: 'pessoa' })).tipo).toBe('arquivo');
    expect(recusa(() => ruim({ extra: 1 })).tipo).toBe('arquivo');
    expect(recusa(() => ruim({ valor: 'Com Espaço' })).tipo).toBe('arquivo');
    expect(recusa(() => analisarCategorias('{"versao":"v1","regras":[],"x":1}')).message).toContain('raiz');
    expect(() => ruim({})).not.toThrow();
  });
  it('id, ordem e (tipo, valor) repetidos são recusados: a segunda regra nunca seria alcançada', () => {
    const r = (id: string, ordem: number, valor = 'x') => ({ id, ordem, tipoRegra: 'objetivo', valor, categoria: 'regulatorio' });
    const com = (...regras: unknown[]) => () => analisarCategorias(JSON.stringify({ versao: 'v1', regras }));
    expect(recusa(com(r('a', 1), r('a', 2, 'y'))).tipo).toBe('arquivo');
    expect(recusa(com(r('a', 1), r('b', 1, 'y'))).tipo).toBe('arquivo');
    expect(recusa(com(r('a', 1), r('b', 2, 'X'))).tipo).toBe('arquivo');
    expect(com(r('a', 1), r('b', 2, 'y'))).not.toThrow();
  });
  it('as listas do código batem com o CHECK da migração 0055 (categoria e tipo de regra)', () => {
    const sql = m0055.ddl(S_PADRAO).up.join('\n');
    // F-ID1: a lista conferida com o CHECK é a do contrato (a fonte única), não uma cópia do servidor.
    for (const c of CATEGORIAS_CAPACIDADE) expect(sql).toContain(`'${c}'`);
    for (const t of TIPOS_DE_REGRA) expect(sql).toContain(`'${t}'`);
    expect(CATEGORIAS_CAPACIDADE).toHaveLength(10);
    expect(CATEGORIAS).toBe(CATEGORIAS_CAPACIDADE);
  });
  it('o DTO da capacidade só aceita ids da lista do contrato: a grafia antiga do mock é recusada', () => {
    // Mutante declarado: trocar z.enum(CATEGORIAS_CAPACIDADE) por z.string() em categoriaCapacidadeSchema faz este teste falhar.
    const dto = JSON.parse(JSON.stringify(gerarCapacidadeMock({ hoje: '2026-10-09T18:00:00-03:00' }))) as { businessmap: { investimento: { categorias: { categoria: string }[] } } };
    expect(respostaCapacidadeSchema.safeParse(dto).success).toBe(true);
    for (const ruim of ['eficiencia-de-engenharia', 'evolucao-de-negocio']) {
      // o schema da categoria direto: sem depender de a governança do mock também recusar o DTO
      expect(categoriaCapacidadeSchema.safeParse(ruim).success).toBe(false);
      const copia = structuredClone(dto);
      copia.businessmap.investimento.categorias[0]!.categoria = ruim;
      expect(respostaCapacidadeSchema.safeParse(copia).success).toBe(false);
    }
  });
});

describe('classificação da categoria (P5 e Q-E = a)', () => {
  const regras = DO_REPO.regras;
  it('card com objetivo obrigacao-legal cai em Regulatório; o rótulo com acento e maiúscula casa do mesmo jeito', () => {
    expect(classificarCategoria({ objetivo: 'obrigacao-legal' }, regras)).toEqual({ categoria: 'regulatorio', regraId: 'regulatorio-objetivo-obrigacao-legal' });
    expect(classificarCategoria({ objetivo: 'Obrigação legal' }, regras).categoria).toBe('regulatorio');
  });
  it('card sem regra que case (outro objetivo, objetivo vazio ou sem campo nenhum) cai em nao-classificado', () => {
    for (const c of [{ objetivo: 'Outro objetivo' }, { objetivo: '' }, { objetivo: null }, {}, { tipo: 'Story' }] as CardParaCategoria[]) {
      expect(classificarCategoria(c, regras)).toEqual({ categoria: 'nao-classificado', regraId: null });
    }
    expect(classificarCategoria({ objetivo: 'obrigacao-legal' }, [])).toEqual({ categoria: 'nao-classificado', regraId: null });
  });
  it('hora de subtarefa vai para a categoria do card pai (a subtarefa não tem atributo próprio)', () => {
    const pai: CardParaCategoria = { objetivo: 'Obrigação legal' };
    expect(classificarCategoria({ ehSubtarefa: true, pai }, regras).categoria).toBe('regulatorio');
    // o atributo da subtarefa é ignorado; subtarefa sem card acima não tem de onde classificar
    expect(classificarCategoria({ ehSubtarefa: true, objetivo: 'obrigacao-legal', pai: { objetivo: 'x' } }, regras).categoria).toBe('nao-classificado');
    expect(classificarCategoria({ ehSubtarefa: true, objetivo: 'obrigacao-legal' }, regras).categoria).toBe('nao-classificado');
    expect(classificarCategoria({ ehSubtarefa: true, pai: { ehSubtarefa: true, pai } }, regras).categoria).toBe('regulatorio');
  });
  it('a hora segue o card onde foi apontada: o objetivo do card acima não vale para o card (só a finalidade herda)', () => {
    expect(classificarCategoria({ pai: { objetivo: 'obrigacao-legal' } }, regras).categoria).toBe('nao-classificado');
  });
  const comFinalidade = [
    { id: 'obj', ordem: 1, tipoRegra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' },
    { id: 'fin-saude', ordem: 2, tipoRegra: 'finalidade', valor: 'saude_tecnologica', categoria: 'saude-tecnologica' },
    { id: 'tipo-kaizen', ordem: 3, tipoRegra: 'tipo', valor: 'kaizen', categoria: 'administrativo' },
  ] as const;
  it('a finalidade herda do card acima mais próximo que tiver o campo; sem nenhum, nao-classificado (Q-E = a)', () => {
    const projeto: CardParaCategoria = { finalidade: 'saude_tecnologica' };
    expect(classificarCategoria({ pai: { pai: projeto } }, comFinalidade).categoria).toBe('saude-tecnologica');
    expect(classificarCategoria({ pai: { finalidade: 'outra', pai: projeto } }, comFinalidade).categoria).toBe('nao-classificado');
    expect(classificarCategoria({ pai: { pai: {} } }, comFinalidade).categoria).toBe('nao-classificado');
    expect(classificarCategoria({ finalidade: 'desconhecido', pai: projeto }, comFinalidade).categoria).toBe('nao-classificado');
  });
  it('a primeira regra que casa vence pela ordem, não pela posição na lista (P5: objetivo Obrigação legal antes da finalidade)', () => {
    const card: CardParaCategoria = { objetivo: 'obrigacao-legal', finalidade: 'saude_tecnologica', tipo: 'Kaizen' };
    expect(classificarCategoria(card, comFinalidade).categoria).toBe('regulatorio');
    expect(classificarCategoria(card, [...comFinalidade].reverse()).categoria).toBe('regulatorio');
    expect(classificarCategoria({ finalidade: 'saude_tecnologica', tipo: 'Kaizen' }, comFinalidade).categoria).toBe('saude-tecnologica');
    expect(classificarCategoria({ tipo: 'Kaizen' }, comFinalidade).categoria).toBe('administrativo');
  });
  it('cadeia de cards em ciclo não trava: a herança para no teto e cai em nao-classificado', () => {
    const a: CardParaCategoria = {};
    a.pai = a;
    expect(classificarCategoria(a, comFinalidade).categoria).toBe('nao-classificado');
    expect(classificarCategoria({ ehSubtarefa: true, pai: { ehSubtarefa: true, get pai() { return this; } } }, comFinalidade).categoria).toBe('nao-classificado');
  });
  it('C2: card com a Finalidade principal vai para a categoria do campo (as 4 opções do campo 52)', () => {
    for (const [finalidade, categoria, regraId] of [
      ['evolucao_negocio', 'evolucao-negocio', 'evolucao-negocio-finalidade-evolucao-negocio'],
      ['saude_tecnologica', 'saude-tecnologica', 'saude-tecnologica-finalidade-saude-tecnologica'],
      ['eficiencia_engenharia', 'eficiencia-engenharia', 'eficiencia-engenharia-finalidade-eficiencia-engenharia'],
    ] as const) {
      expect(classificarCategoria({ finalidade }, regras)).toEqual({ categoria, regraId });
    }
  });
  it('C2: objetivo Obrigação legal com finalidade Saúde tecnológica cai em Regulatório (P5, objetivo primeiro)', () => {
    expect(classificarCategoria({ objetivo: 'Obrigação legal', finalidade: 'saude_tecnologica' }, regras)).toEqual({ categoria: 'regulatorio', regraId: 'regulatorio-objetivo-obrigacao-legal' });
  });
  it('E1.109: card com a finalidade Regulatório (campo 52, value_id 143) vai a Regulatório; o objetivo Obrigação legal segue primeiro', () => {
    expect(classificarCategoria({ finalidade: 'regulatorio' }, regras)).toEqual({ categoria: 'regulatorio', regraId: 'regulatorio-finalidade-regulatorio' });
    expect(classificarCategoria({ finalidade: 'Regulatório' }, regras).categoria).toBe('regulatorio');
    expect(classificarCategoria({ objetivo: 'Obrigação legal', finalidade: 'regulatorio' }, regras).regraId).toBe('regulatorio-objetivo-obrigacao-legal');
    expect(classificarCategoria({ ehSubtarefa: true, pai: { finalidade: 'regulatorio' } }, regras).categoria).toBe('regulatorio');
  });
  it('C2: finalidade desconhecida, vazia ou sem o campo (card Kaizen) cai em nao-classificado', () => {
    for (const c of [{ finalidade: 'desconhecido' }, { finalidade: '' }, { finalidade: null }, { tipo: 'Kaizen' }] as CardParaCategoria[]) {
      expect(classificarCategoria(c, regras)).toEqual({ categoria: 'nao-classificado', regraId: null });
    }
  });
  it('C2: a subtarefa de card com o campo segue o card dela', () => {
    expect(classificarCategoria({ ehSubtarefa: true, finalidade: 'evolucao_negocio', pai: { finalidade: 'saude_tecnologica' } }, regras).categoria).toBe('saude-tecnologica');
    expect(classificarCategoria({ ehSubtarefa: true, pai: { finalidade: 'eficiencia_engenharia' } }, regras).categoria).toBe('eficiencia-engenharia');
  });
  it('slug: minúsculas, sem acento, separador único', () => {
    expect(slug('  Obrigação  Legal! ')).toBe('obrigacao-legal');
    expect(slug('saude_tecnologica')).toBe('saude-tecnologica');
  });
});

describe('plano de carga: abre, fecha e nunca apaga', () => {
  const linha = (a: Partial<RegraBanco> = {}): RegraBanco => ({ regra_id: 'reg-obrigacao-legal', ordem: 10, tipo_regra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio', ...a });
  it('sem diferença, nada muda; regra nova abre; mudada fecha a antiga e abre a nova; retirada só fecha', () => {
    expect(planejarCategorias(arquivo(), [linha()])).toEqual({ abrir: [], fechar: [] });
    expect(planejarCategorias(arquivo(), [])).toEqual({ abrir: [linha()], fechar: [] });
    expect(planejarCategorias(arquivo(), [linha({ categoria: 'discovery' })])).toEqual({ abrir: [linha()], fechar: [linha({ categoria: 'discovery' })] });
    expect(planejarCategorias(arquivo(), [linha({ ordem: 11 })])).toEqual({ abrir: [linha()], fechar: [linha({ ordem: 11 })] });
    expect(planejarCategorias(arquivo({ regras: [] }), [linha()])).toEqual({ abrir: [], fechar: [linha()] });
  });
});

describe('carga e leitura contra o duble do banco', () => {
  const HASH = 'a'.repeat(64);
  const lido = { arquivo: arquivo(), sha256: HASH };
  const montar = (banco: RegraBanco[], extra: (c: Chamada) => Resposta | undefined = () => undefined) =>
    criarDublePg((c) => {
      const e = extra(c);
      if (e !== undefined) return e;
      if (/FROM .*ref_capacidade_categoria/.test(c.texto)) return banco;
      if (/RETURNING versao_id/.test(c.texto)) return [{ versao_id: '77' }];
      if (/max\(vigente_desde\)/.test(c.texto)) return [{ ultima: null }];
      return [];
    });
  it('primeira carga: versão de critério T2.6 com o hash, regra aberta com o id dela e a data, tudo na mesma transação', async () => {
    const d = montar([]);
    const r = await sincronizarCategorias(d.pool, S, lido, '2026-11-28', new Date('2026-11-28T12:00:00Z'));
    expect(r).toEqual({ sha256: HASH, versao: 'v1', abertas: 1, fechadas: 0, versaoRegistrada: true });
    const ins = d.chamadas.find((c) => /INSERT INTO .*ref_versao_criterio/.test(c.texto))!;
    expect(ins.valores[0]).toBe('2026-11-28');
    expect(ins.valores[3]).toBe(referenciaDasCategorias('v1', HASH));
    expect(ins.valores[3]).toMatch(/^119:ref-capacidade-categorias:v1:[0-9a-f]{64}$/);
    const regra = d.chamadas.find((c) => /INSERT INTO .*ref_capacidade_categoria/.test(c.texto))!;
    expect(regra.valores).toEqual(['reg-obrigacao-legal', 10, 'objetivo', 'obrigacao-legal', 'regulatorio', '77', '2026-11-28']);
    const textos = d.chamadas.map((c) => c.texto);
    expect(textos[0]).toMatch(/^BEGIN/);
    expect(textos.at(-1)).toMatch(/^COMMIT/);
    expect(textos.some((t) => /DELETE|TRUNCATE/i.test(t))).toBe(false);
  });
  it('mudança: fecha com vigente_ate antes de abrir a nova; sem diferença não grava nada nem registra versão (idempotente)', async () => {
    const velha: RegraBanco = { regra_id: 'reg-obrigacao-legal', ordem: 10, tipo_regra: 'objetivo', valor: 'obrigacao-legal', categoria: 'discovery' };
    const d = montar([velha]);
    const r = await sincronizarCategorias(d.pool, S, lido, '2026-11-29', new Date());
    expect(r).toMatchObject({ abertas: 1, fechadas: 1, versaoRegistrada: true });
    const ordem = d.chamadas.map((c) => (/UPDATE .*SET vigente_ate/.test(c.texto) ? 'fechar' : /INSERT INTO .*ref_capacidade_categoria/.test(c.texto) ? 'abrir' : ''));
    expect(ordem.filter(Boolean)).toEqual(['fechar', 'abrir']);
    const igual = montar([{ ...velha, categoria: 'regulatorio' }]);
    expect(await sincronizarCategorias(igual.pool, S, lido, '2026-11-29', new Date())).toMatchObject({ abertas: 0, fechadas: 0, versaoRegistrada: false });
    expect(igual.chamadas.some((c) => /INSERT|UPDATE/.test(c.texto))).toBe(false);
  });
  it('recusa: mesmo rótulo de versão com outro conteúdo e data anterior à última versão; a transação volta atrás', async () => {
    const reuso = montar([], (c) => (/starts_with/.test(c.texto) && /SELECT 1/.test(c.texto) ? [{ '?column?': 1 }] : undefined));
    await expect(sincronizarCategorias(reuso.pool, S, lido, '2026-11-28', new Date())).rejects.toThrow(/já foi carregada com outro conteúdo/);
    expect(reuso.chamadas.map((c) => c.texto)).toContain('ROLLBACK');
    expect(reuso.chamadas.some((c) => /INSERT/.test(c.texto))).toBe(false);
    const volta = montar([], (c) => (/max\(vigente_desde\)/.test(c.texto) ? [{ ultima: '2026-12-01' }] : undefined));
    await expect(sincronizarCategorias(volta.pool, S, lido, '2026-11-28', new Date())).rejects.toThrow(/anterior à última versão/);
  });
  it('o coletor lê só o vigente, em ordem, na forma do arquivo; sem carga a lista é vazia (tudo cai em nao-classificado)', async () => {
    const d = montar([{ regra_id: 'r1', ordem: 5, tipo_regra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' }]);
    const regras = await carregarRegrasCategoria(d.pool, S);
    expect(regras).toEqual([{ id: 'r1', ordem: 5, tipoRegra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' }]);
    expect(d.chamadas[0]!.texto).toMatch(/vigente_ate IS NULL.*ORDER BY ordem/s);
    expect(classificarCategoria({ objetivo: 'obrigacao-legal' }, regras).categoria).toBe('regulatorio');
    expect(await carregarRegrasCategoria(montar([]).pool, S)).toEqual([]);
  });
});

describe('migração 0055 (análise estática)', () => {
  const { up, down } = m0055.ddl(S_PADRAO);
  it('cria a tabela com vigência, índices parciais únicos por regra e por ordem e os gatilhos de vigência', () => {
    const sql = up.join('\n');
    expect(sql).toContain(`CREATE TABLE ${S_PADRAO.bm}.ref_capacidade_categoria`);
    expect(sql).toContain('incluido_por_versao_id bigint NOT NULL');
    expect(sql).toMatch(/CREATE UNIQUE INDEX uq_ref_capacidade_categoria_regra_vigente .*\(regra_id\) WHERE vigente_ate IS NULL/);
    expect(sql).toMatch(/CREATE UNIQUE INDEX uq_ref_capacidade_categoria_ordem_vigente .*\(ordem\) WHERE vigente_ate IS NULL/);
    expect(sql).toContain('proibir_alteracao_vigencia()');
    expect(sql).toContain('BEFORE TRUNCATE');
    expect(sql).not.toMatch(/INSERT|pessoa|responsavel|usuario|email/i);
  });
  it('down recusa com vigência fechada e depois remove a tabela', () => {
    expect(down[0]).toContain('vigente_ate IS NOT NULL');
    expect(down[0]).toContain('RAISE EXCEPTION');
    expect(down[1]).toBe(`DROP TABLE IF EXISTS ${S_PADRAO.bm}.ref_capacidade_categoria`);
  });
});
