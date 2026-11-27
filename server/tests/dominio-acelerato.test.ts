import { createHash } from 'node:crypto';
import { METRICAS_SUSTENTACAO } from '@metricas-dspd/contratos';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { carregarConfigRef } from '../src/plataforma/config.js';
import { CAMPOS_ETAPA_F3, campoDominioEtapa } from '../src/modulos/acelerato/listas-fechadas.js';
import {
  ARQUIVO_DOMINIO, CAMPOS_DOMINIO, ErroDominio, SETORES_SUSTENTACAO, analisarDominio, dataCivilValida, lerDominio, planejarDominio, referenciaDaVersao, sincronizarDominio,
  type ArquivoDominio, type LinhaVigente,
} from '../src/modulos/referencia/dominio-acelerato.js';
import { SETORES_FECHADOS } from '../src/modulos/referencia/setor.js';
import { hashesDasListas } from '../src/modulos/acelerato/controle.js';
import { criarDublePg } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-11-02T12:00:00Z');
const HOJE = '2026-11-02';

const base = (dominios: Record<string, { codigo: string; rotulo: string }[]>): Record<string, unknown> => ({
  versao: 1,
  versao_criterio: { dominio: 'acelerato', descricao: 'Listas do recorte', motivo: 'Decisão do dono', referencia: 'pedido 056' },
  schema: 'dspd_ac', tabela: 'ref_dominio', regra: 'regra', dominios,
});
const texto = (dominios: Record<string, { codigo: string; rotulo: string }[]>): string => JSON.stringify(base(dominios));
const arquivo = (dominios: Record<string, { codigo: string; rotulo: string }[]>): ArquivoDominio => analisarDominio(texto(dominios)).arquivo;
const vigente = (campo: string, codigo: string, rotulo: string, vigente_de = '2026-10-01'): LinhaVigente => ({ campo, codigo, rotulo, vigente_de });

describe('arquivo versionado do domínio do Acelerato (docs/architecture/fontes)', () => {
  it('o arquivo real é válido, o hash é o do texto e as listas já decididas estão nele (categoria 169, descrição do workflow 19)', () => {
    const lido = lerDominio();
    const bruto = readFileSync(ARQUIVO_DOMINIO, 'utf8');
    expect(lido.sha256).toBe(createHash('sha256').update(bruto, 'utf8').digest('hex'));
    expect(lido.arquivo.versao_criterio.dominio).toBe('acelerato');
    expect(lido.arquivo.dominios.categoria).toHaveLength(169);
    expect(lido.arquivo.dominios.descricao_workflow).toHaveLength(19);
    expect(lido.arquivo.dominios.categoria!.some((c) => c.rotulo === 'TESTADEV444')).toBe(false);
    for (const campo of Object.keys(lido.arquivo.dominios)) expect(CAMPOS_DOMINIO).toContain(campo);
  });
  it('lerDominio aceita um caminho de texto', () => {
    expect(lerDominio(new URL(ARQUIVO_DOMINIO).pathname).sha256).toBe(lerDominio().sha256);
  });
});

describe('analisarDominio (valida antes de qualquer gravação)', () => {
  const recusa = (t: string): string => {
    try { analisarDominio(t); } catch (e) { expect(e).toBeInstanceOf(ErroDominio); return (e as Error).message; }
    throw new Error('esperava recusa');
  };
  it('JSON inválido', () => { expect(recusa('{nao')).toContain('não é um JSON'); });
  it('campo fora da lista fechada, chave extra, lista vazia e versão errada', () => {
    expect(recusa(texto({ agente: [{ codigo: '1', rotulo: 'x' }] }))).toContain('inválido');
    expect(recusa(texto({ equipe: [] }))).toContain('dominios.equipe');
    expect(recusa(JSON.stringify({ ...base({ equipe: [{ codigo: '1', rotulo: 'x' }] }), extra: 1 }))).toContain('inválido');
    expect(recusa(JSON.stringify({ ...base({ equipe: [{ codigo: '1', rotulo: 'x' }] }), versao: 2 }))).toContain('inválido');
  });
  it('código repetido, chave do recorte não numérica, e-mail e caractere de controle no valor', () => {
    expect(recusa(texto({ categoria: [{ codigo: '1', rotulo: 'a' }, { codigo: '1', rotulo: 'b' }] }))).toContain('dominios.categoria');
    expect(recusa(texto({ equipe: [{ codigo: 'x1', rotulo: 'a' }] }))).toContain('dominios.equipe');
    expect(recusa(texto({ categoria: [{ codigo: '1', rotulo: 'fulano@empresa.com' }] }))).toContain('dominios.categoria');
    expect(recusa(texto({ categoria: [{ codigo: '1', rotulo: 'a\nb' }] }))).toContain('dominios.categoria');
  });
  it('a chave da categoria é numérica (como a do recorte)', () => {
    expect(recusa(texto({ categoria: [{ codigo: 'abc', rotulo: 'a' }] }))).toContain('dominios.categoria');
    expect(arquivo({ categoria: [{ codigo: '288', rotulo: 'a' }] }).dominios.categoria).toHaveLength(1);
  });
  it('separador de linha e de parágrafo e caractere invisível (U+2028, U+2029, U+200B) são recusados no valor', () => {
    for (const c of ['\u2028', '\u2029', '\u200B', '\u202E']) {
      expect(recusa(texto({ categoria: [{ codigo: '1', rotulo: `a${c}b` }] }))).toContain('dominios.categoria');
    }
  });
  it('o mesmo filtro vale para descricao, motivo, referencia e regra', () => {
    const com = (campo: 'descricao' | 'motivo' | 'referencia' | 'regra', valor: string): string => {
      const b = base({ equipe: [{ codigo: '1', rotulo: 'x' }] }) as { versao_criterio: Record<string, string> } & Record<string, unknown>;
      if (campo === 'regra') b.regra = valor;
      else b.versao_criterio[campo] = valor;
      return JSON.stringify(b);
    };
    for (const campo of ['descricao', 'motivo', 'referencia', 'regra'] as const) {
      for (const ruim of ['a\u2028b', 'a\u2029b', 'a\u200Bb', 'a\nb', 'fulano@empresa.com']) {
        expect(recusa(com(campo, ruim))).toContain('inválido');
      }
      expect(() => analisarDominio(com(campo, 'texto de critério válido'))).not.toThrow();
    }
  });
  it('a mensagem não traz o valor recusado', () => {
    expect(recusa(texto({ categoria: [{ codigo: '1', rotulo: 'fulano@empresa.com' }] }))).not.toContain('fulano');
  });
  it('aceita só as listas que traz (campo ausente fica fora)', () => {
    expect(Object.keys(arquivo({ equipe: [{ codigo: '10', rotulo: 'SSSC TOTVS' }] }).dominios)).toEqual(['equipe']);
  });
});

describe('planejarDominio', () => {
  const lista = arquivo({ categoria: [{ codigo: '1', rotulo: 'A' }, { codigo: '2', rotulo: 'B' }] });
  it('primeira carga: abre todas, com a ordem da lista', () => {
    const p = planejarDominio(lista, [], HOJE);
    expect(p).toMatchObject({ fechar: [], campos: 1, inicial: true });
    expect(p.inserir).toEqual([{ campo: 'categoria', codigo: '1', rotulo: 'A', ordem: 0 }, { campo: 'categoria', codigo: '2', rotulo: 'B', ordem: 1 }]);
  });
  it('igual: nada a fazer; só a ordem diferente também não muda nada', () => {
    const vig = [vigente('categoria', '2', 'B'), vigente('categoria', '1', 'A')];
    expect(planejarDominio(lista, vig, HOJE)).toMatchObject({ inserir: [], fechar: [], inicial: false });
  });
  it('rótulo diferente fecha a vigência e abre a nova; código que saiu só fecha; código novo só abre', () => {
    const vig = [vigente('categoria', '1', 'A velho'), vigente('categoria', '9', 'Saiu')];
    const p = planejarDominio(lista, vig, HOJE);
    expect(p.fechar).toEqual([{ campo: 'categoria', codigo: '1' }, { campo: 'categoria', codigo: '9' }]);
    expect(p.inserir.map((i) => i.codigo)).toEqual(['1', '2']);
  });
  it('campo que o arquivo não traz não é tocado', () => {
    const p = planejarDominio(lista, [vigente('etapa', 'Novo', 'Novo'), vigente('categoria', '1', 'A'), vigente('categoria', '2', 'B')], HOJE);
    expect(p.fechar).toEqual([]);
  });
  it('vigência aberta hoje ou depois não é fechada no mesmo dia (nunca sobrescreve): erro de vigência', () => {
    const vig = [vigente('categoria', '1', 'A velho', HOJE)];
    expect(() => planejarDominio(lista, vig, HOJE)).toThrow(/vigência aberta em 2026-11-02/);
    expect(() => planejarDominio(lista, [vigente('categoria', '9', 'Saiu', '2026-12-01')], HOJE)).toThrow(ErroDominio);
  });
});

describe('planejarDominio: etapa_fluxo (L9-c), lista em que a posição é o dado', () => {
  const fluxo = arquivo({ etapa_fluxo: [{ codigo: '10', rotulo: 'Abertura' }, { codigo: '20', rotulo: 'Fechamento' }] });
  const vig = (ordemDe10: number, ordemDe20: number): LinhaVigente[] => [
    { ...vigente('etapa_fluxo', '10', 'Abertura'), ordem: ordemDe10 }, { ...vigente('etapa_fluxo', '20', 'Fechamento'), ordem: ordemDe20 },
  ];
  it('a posição é o índice do item no arquivo; igual em rótulo e posição: nada a fazer', () => {
    expect(planejarDominio(fluxo, [], HOJE).inserir.map((i) => [i.codigo, i.ordem])).toEqual([['10', 0], ['20', 1]]);
    expect(planejarDominio(fluxo, vig(0, 1), HOJE)).toMatchObject({ inserir: [], fechar: [] });
  });
  it('só a posição diferente é mudança da lista: fecha a vigência e abre a nova (nunca sobrescreve)', () => {
    const p = planejarDominio(fluxo, vig(1, 0), HOJE);
    expect(p.fechar).toEqual([{ campo: 'etapa_fluxo', codigo: '10' }, { campo: 'etapa_fluxo', codigo: '20' }]);
    expect(p.inserir.map((i) => [i.codigo, i.ordem])).toEqual([['10', 0], ['20', 1]]);
  });
  it('o código é a chave numérica da etapa; texto é recusado', () => {
    expect(() => arquivo({ etapa_fluxo: [{ codigo: 'Abertura', rotulo: 'Abertura' }] })).toThrow(ErroDominio);
    expect(CAMPOS_DOMINIO).toContain('etapa_fluxo');
  });
});

describe('planejarDominio: data retroativa', () => {
  const lista = arquivo({ categoria: [{ codigo: '1', rotulo: 'A novo' }] });
  const vig = [vigente('categoria', '1', 'A')];
  it('data menor que a última vigência do campo (de ou até) é recusada quando o campo muda', () => {
    expect(() => planejarDominio(lista, vig, '2026-10-15', new Map([['categoria', '2026-11-01']]))).toThrow(/anterior à última vigência/);
    expect(() => planejarDominio(lista, vig, '2026-10-15', new Map([['categoria', '2026-11-01']]))).toThrow(ErroDominio);
  });
  it('data igual ou posterior é aceita; sem mudança a data retroativa não grava nada e não é recusada', () => {
    expect(planejarDominio(lista, vig, '2026-11-01', new Map([['categoria', '2026-11-01']])).inserir).toHaveLength(1);
    expect(planejarDominio(lista, vig, '2026-11-02', new Map([['categoria', '2026-11-01']])).inserir).toHaveLength(1);
    const igual = arquivo({ categoria: [{ codigo: '1', rotulo: 'A' }] });
    expect(planejarDominio(igual, vig, '2026-10-15', new Map([['categoria', '2026-11-01']]))).toMatchObject({ inserir: [], fechar: [] });
  });
  it('só a última vigência do próprio campo conta', () => {
    expect(planejarDominio(lista, vig, '2026-10-15', new Map([['etapa', '2026-11-01']])).inserir).toHaveLength(1);
  });
});

describe('dataCivilValida (argumento do ac:ref-sync)', () => {
  it('aceita data existente e recusa inexistente, fora do formato e bissexto errado', () => {
    expect(dataCivilValida('2026-11-02')).toBe(true);
    expect(dataCivilValida('2028-02-29')).toBe(true);
    for (const ruim of ['2026-02-30', '2027-02-29', '2026-13-01', '2026-00-10', '2026-04-31', '2026-1-1', '', 'ontem']) expect(dataCivilValida(ruim)).toBe(false);
  });
});

describe('sincronizarDominio (dublê de PostgreSQL)', () => {
  const lido = analisarDominio(texto({ equipe: [{ codigo: '10', rotulo: 'SSSC TOTVS' }, { codigo: '11', rotulo: 'SSSC SENIOR' }] }));
  const executar = (vigentes: LinhaVigente[], versaoExiste = false) => {
    const d = criarDublePg((q) => {
      if (q.texto.includes('max(greatest')) return [];
      if (q.texto.includes('FROM dspd_ac.ref_dominio')) return vigentes;
      if (q.texto.startsWith('SELECT 1')) return versaoExiste ? [{ x: 1 }] : [];
      return [];
    });
    return d;
  };
  const gravacoes = (d: ReturnType<typeof executar>) => d.chamadas.filter((c) => /^(INSERT|UPDATE)/.test(c.texto));

  it('grava as vigências e a versão de critério (hash do arquivo) numa transação, só em dspd_ac e dspd_core', async () => {
    const d = executar([]);
    const r = await sincronizarDominio(d.pool, S, lido, HOJE, AGORA);
    expect(r).toEqual({ sha256: lido.sha256, campos: 1, inseridas: 2, fechadas: 0, versaoRegistrada: true });
    const g = gravacoes(d);
    expect(g.map((c) => c.texto.split(' (')[0])).toEqual(['INSERT INTO dspd_ac.ref_dominio', 'INSERT INTO dspd_ac.ref_dominio', 'INSERT INTO dspd_core.ref_versao_criterio']);
    expect(g[0]!.valores).toEqual(['equipe', '10', HOJE, 'SSSC TOTVS', 0]);
    expect(g[2]!.valores[3]).toBe(`056:ref-dominio:${lido.sha256}:${HOJE}`);
    expect(referenciaDaVersao(lido.sha256, HOJE)).toBe(g[2]!.valores[3]);
    expect(g[2]!.valores[0]).toBe(HOJE);
    expect(d.chamadas[0]!.texto).toBe('BEGIN');
    expect(d.chamadas.at(-1)!.texto).toBe('COMMIT');
    expect(d.chamadas.some((c) => /DELETE|TRUNCATE/.test(c.texto))).toBe(false);
  });
  it('idempotente: com as listas já vigentes não grava nada, nem versão', async () => {
    const d = executar([vigente('equipe', '10', 'SSSC TOTVS'), vigente('equipe', '11', 'SSSC SENIOR')]);
    expect(await sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).toMatchObject({ inseridas: 0, fechadas: 0, versaoRegistrada: false });
    expect(gravacoes(d)).toEqual([]);
  });
  it('mudança de rótulo: UPDATE só de vigente_ate e INSERT da nova', async () => {
    const d = executar([vigente('equipe', '10', 'Antigo'), vigente('equipe', '11', 'SSSC SENIOR')]);
    const r = await sincronizarDominio(d.pool, S, lido, HOJE, AGORA);
    expect(r).toMatchObject({ inseridas: 1, fechadas: 1, versaoRegistrada: true });
    const g = gravacoes(d);
    expect(g[0]!.texto).toMatch(/^UPDATE dspd_ac\.ref_dominio SET vigente_ate = \$1 WHERE/);
    expect(g[0]!.valores).toEqual([HOJE, 'equipe', '10']);
  });
  it('a versão do mesmo hash não é registrada duas vezes', async () => {
    const d = executar([], true);
    expect(await sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).toMatchObject({ inseridas: 2, versaoRegistrada: false });
    expect(gravacoes(d).some((c) => c.texto.includes('ref_versao_criterio'))).toBe(false);
  });
  it('data anterior à última vigência do campo (lida do banco): desfaz e não grava nada', async () => {
    const d = criarDublePg((q) => {
      if (q.texto.includes('max(greatest')) return [{ campo: 'equipe', ultima: '2026-12-01' }];
      return [];
    });
    await expect(sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).rejects.toThrow(/anterior à última vigência/);
    expect(gravacoes(d)).toEqual([]);
    expect(d.chamadas.at(-1)!.texto).toBe('ROLLBACK');
  });
  it('erro de vigência: desfaz (ROLLBACK) e não grava nada', async () => {
    const d = executar([vigente('equipe', '10', 'Antigo', HOJE)]);
    await expect(sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).rejects.toBeInstanceOf(ErroDominio);
    expect(gravacoes(d)).toEqual([]);
    expect(d.chamadas.at(-1)!.texto).toBe('ROLLBACK');
  });
});

describe('configuração do papel de referência', () => {
  it('exige PG_REF_URL e a mensagem cita só o nome da variável', () => {
    expect(carregarConfigRef({ PG_REF_URL: 'postgres://dspd_ref:x@h:5432/b' }).PG_REF_URL).toContain('dspd_ref');
    expect(() => carregarConfigRef({})).toThrow(/PG_REF_URL/);
    expect(() => carregarConfigRef({ PG_REF_URL: 'mysql://u:SEGREDO@h/b' })).toThrow('Configuração inválida (variáveis: PG_REF_URL)');
  });
});

describe('arquivo versionado: domínios cpe_* e etapa_fluxo (pedido 099, D1 1b e 1c)', () => {
  const { arquivo: lido } = lerDominio();
  const lista = (campo: string): { codigo: string; rotulo: string }[] => (lido.dominios as Record<string, { codigo: string; rotulo: string }[] | undefined>)[campo] ?? [];
  const posicao = (chave: string): number => lista('etapa_fluxo').findIndex((i) => i.codigo === chave);

  it('o esquema aceita um domínio cpe_* por campo de etapa de tratamento lista, e só eles', () => {
    const doCodigo = CAMPOS_ETAPA_F3.filter((c) => c.tratamento === 'lista').map((c) => campoDominioEtapa(c.chave)).sort();
    expect(CAMPOS_DOMINIO.filter((c) => c.startsWith('cpe_')).sort()).toEqual(doCodigo);
  });
  it('cpe_*: os valores literais da B6-d, cada grafia como entrada própria, codigo igual ao rotulo, sem de-para', () => {
    expect(lista('cpe_motivo_escalacao').map((i) => i.codigo)).toEqual([
      'Necessidade de atuação especializada', 'Sem solução ou contorno conhecido', 'Múltiplos sistemas ou dependências', 'Sem conhecimento técnico no N1',
    ]);
    expect(lista('cpe_avaliacao_problema').map((i) => i.codigo)).toEqual(['Não aplicável e com justificativa', 'Aberto']);
    expect(lista('cpe_prioridade_ajustada').map((i) => i.codigo)).toEqual(['Sim', 'Não']);
    expect(lista('cpe_motivo_pendencia').map((i) => i.codigo)).toEqual([
      'Aguardando solicitante', 'Aguardando fornecedor', 'Aguardando área vinculada', 'Aguardando janela de mudança',
    ]);
    const enc = lista('cpe_motivo_encerramento').map((i) => i.codigo);
    expect(enc).toHaveLength(10);
    for (const par of [['Solução Definitiva Validada', 'Solução definitiva validada'], ['Não é Problema', 'Não é problema']]) {
      for (const grafia of par) expect(enc).toContain(grafia);
    }
    for (const c of CAMPOS_DOMINIO.filter((x) => x.startsWith('cpe_'))) for (const i of lista(c)) expect(i.rotulo).toBe(i.codigo);
  });
  it('cpe_tipo_prioridade não tem valores (até decisão do dono) e a lista vazia não é aceita; nenhum valor é e-mail', () => {
    expect(lido.dominios).not.toHaveProperty('cpe_tipo_prioridade');
    expect(lido.dominios).not.toHaveProperty('cpe_suporte_acionado');
    expect(() => arquivo({ cpe_tipo_prioridade: [] })).toThrow(ErroDominio);
    for (const c of CAMPOS_DOMINIO.filter((x) => x.startsWith('cpe_'))) for (const i of lista(c)) expect(i.codigo).not.toContain('@');
  });
  it('etapa_fluxo: 114 chaves numéricas distintas da B5-a, na ordem das fases aprovadas (AP-099-1)', () => {
    const itens = lista('etapa_fluxo');
    expect(itens).toHaveLength(114);
    expect(new Set(itens.map((i) => i.codigo)).size).toBe(114);
    for (const i of itens) expect(i.codigo).toMatch(/^\d{1,15}$/);
    // registro < triagem < diagnóstico < atendimento < esperas < validação < encerramento < causa raiz
    const cadeia = ['1841', '3308', '3309', '3310', '1843', '3315', '1847', '3240'];
    expect(cadeia.map(posicao)).toEqual([...cadeia.map(posicao)].sort((a, b) => a - b));
    expect(cadeia.map(posicao).every((p) => p >= 0)).toBe(true);
  });
  it('etapa_fluxo: o rótulo de cada chave amostrada é o nome literal da B5-a (uma por fase e as de mesmo nome em workflows distintos)', () => {
    const esperado: Record<string, string> = {
      '1841': 'Novo Atendimento', '3308': 'Em triagem', '3320': 'Em Classificação', '3321': 'Aguardando Validação de Prioridade',
      '3309': 'Em Diagnóstico', '3310': 'Em Atendimento N1', '3313': 'Em Atendimento N3', '1843': 'Aguardando Solicitante',
      '3237': 'Aguardando Suporte Terceiros', '3314': 'Pendente', '3315': 'Aguardando Validação', '1847': 'Encerramento',
      '1848': 'Concluído', '3316': 'Encerrado', '3328': 'Encerrado', '3240': 'Causa Raiz',
    };
    for (const [chave, rotulo] of Object.entries(esperado)) expect(lista('etapa_fluxo')[posicao(chave)]?.rotulo, chave).toBe(rotulo);
  });
  it('etapa_fluxo: o encerramento vale depois de Em triagem (Motivo de Encerramento) e Concluído vem depois do Encerramento', () => {
    expect(posicao('3316')).toBeGreaterThan(posicao('3308'));
    expect(posicao('3328')).toBeGreaterThan(posicao('3320'));
    expect(posicao('1848')).toBeGreaterThan(posicao('1847'));
  });
  it('etapa_fluxo: etapa de mesmo nome em workflows diferentes fica junta (mesma fase, sem etapa de outra fase no meio)', () => {
    const itens = lista('etapa_fluxo');
    const nomes = itens.map((i) => i.rotulo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
    for (const nome of new Set(nomes)) {
      const idx = nomes.flatMap((n, k) => (n === nome ? [k] : []));
      expect(idx[idx.length - 1]! - idx[0]!).toBe(idx.length - 1);
    }
  });
});

describe('K-235 Lote 4: afeta declarado no arquivo do domínio (decisão 20a, 15a e 22b)', () => {
  const comAfeta = (afeta?: unknown): string => {
    const b = base({ equipe: [{ codigo: '10', rotulo: 'SSSC TOTVS' }] }) as { versao_criterio: Record<string, unknown> };
    if (afeta !== undefined) b.versao_criterio.afeta = afeta;
    return JSON.stringify(b);
  };
  const executar = () => criarDublePg((q) => {
    if (q.texto.includes('RETURNING versao_id')) return [{ versao_id: '88' }];
    return [];
  });
  const metricas = (d: ReturnType<typeof executar>) => d.chamadas.filter((c) => c.texto.startsWith('INSERT INTO dspd_core.ref_versao_criterio_metrica'));

  it('afeta com métricas da sustentação grava uma linha por métrica, na mesma transação da versão, só em dspd_core', async () => {
    const lido = analisarDominio(comAfeta(['S1', 'S2', 'S1']));
    const d = executar();
    expect(await sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).toMatchObject({ inseridas: 1, versaoRegistrada: true });
    expect(metricas(d).map((c) => c.valores)).toEqual([['88', 'S1'], ['88', 'S2']]);
    const i = d.chamadas.findIndex((c) => c.texto.includes('RETURNING versao_id'));
    expect(d.chamadas.slice(0, i).some((c) => c.texto === 'BEGIN')).toBe(true);
    expect(d.chamadas.at(-1)!.texto).toBe('COMMIT');
  });
  it('arquivo sem afeta grava a versão sem métrica', async () => {
    const lido = analisarDominio(comAfeta());
    expect(lido.arquivo.versao_criterio.afeta).toEqual([]);
    const d = executar();
    expect(await sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).toMatchObject({ versaoRegistrada: true });
    expect(metricas(d)).toEqual([]);
  });
  it('afeta com id desconhecido recusa o arquivo', () => {
    expect(() => analisarDominio(comAfeta(['X99']))).toThrow(ErroDominio);
  });
  it('afeta com métrica do BusinessMap recusa o arquivo (as fontes não se misturam)', () => {
    for (const m of ['O1', 'O8', 'T10']) expect(() => analisarDominio(comAfeta([m]))).toThrow(ErroDominio);
  });
  it('o arquivo real é aceito e todo id do seu afeta (hoje vazio, 22b) está em METRICAS_SUSTENTACAO', () => {
    expect(() => lerDominio()).not.toThrow();
    expect(lerDominio().arquivo.versao_criterio.afeta).toBeInstanceOf(Array);
    for (const m of lerDominio().arquivo.versao_criterio.afeta) expect(METRICAS_SUSTENTACAO).toContain(m);
  });
});

describe('setor_equipe (pedido 116, B1): setor de cada equipe', () => {
  const EQ = [{ codigo: '7', rotulo: 'SSSC TOTVS' }, { codigo: '9', rotulo: 'SSSC SENIOR' }];
  const com = (setor: { codigo: string; rotulo: string }[], equipe = EQ) => texto({ equipe, setor_equipe: setor });
  const recusa = (t: string): string => {
    try { analisarDominio(t); } catch (e) { expect(e).toBeInstanceOf(ErroDominio); return (e as Error).message; }
    throw new Error('esperava recusa');
  };
  const executar = (vigentes: LinhaVigente[]) => criarDublePg((q) => {
    if (q.texto.includes('max(greatest')) return [];
    if (q.texto.includes('FROM dspd_ac.ref_dominio')) return vigentes;
    return [];
  });
  const gravacoes = (d: ReturnType<typeof executar>) => d.chamadas.filter((c) => /^(INSERT|UPDATE)/.test(c.texto));

  it('par válido: carga grava 1 linha e 1 versão com afeta vazio; a segunda carga igual não grava nada', async () => {
    const lido = analisarDominio(com([{ codigo: '7', rotulo: 'Plataformas' }]));
    expect(lido.arquivo.versao_criterio.afeta).toEqual([]);
    const d = executar([vigente('equipe', '7', 'SSSC TOTVS'), vigente('equipe', '9', 'SSSC SENIOR')]);
    expect(await sincronizarDominio(d.pool, S, lido, HOJE, AGORA)).toMatchObject({ inseridas: 1, fechadas: 0, versaoRegistrada: true });
    const g = gravacoes(d);
    expect(g.map((c) => c.texto.split(' (')[0])).toEqual(['INSERT INTO dspd_ac.ref_dominio', 'INSERT INTO dspd_core.ref_versao_criterio']);
    expect(g[0]!.valores).toEqual(['setor_equipe', '7', HOJE, 'Plataformas', 0]);
    const igual = executar([vigente('equipe', '7', 'SSSC TOTVS'), vigente('equipe', '9', 'SSSC SENIOR'), vigente('setor_equipe', '7', 'Plataformas')]);
    expect(await sincronizarDominio(igual.pool, S, lido, HOJE, AGORA)).toMatchObject({ inseridas: 0, fechadas: 0, versaoRegistrada: false });
    expect(gravacoes(igual)).toEqual([]);
  });
  it('código fora da lista equipe recusa a carga inteira, sem o valor na mensagem', () => {
    const m = recusa(com([{ codigo: '4242', rotulo: 'Plataformas' }]));
    expect(m).toContain('dominios.setor_equipe');
    expect(m).not.toContain('4242');
    expect(recusa(texto({ setor_equipe: [{ codigo: '7', rotulo: 'Plataformas' }] }))).toContain('dominios.setor_equipe');
  });
  it('rótulo fora da lista fechada, com sobrenome em caixa alta ou com arroba recusa', () => {
    for (const ruim of ['Setor Inventado', 'Plataformas - SILVA', 'plataformas', 'fulano@empresa.com']) {
      expect(recusa(com([{ codigo: '7', rotulo: ruim }]))).toContain('dominios.setor_equipe');
    }
  });
  it('código não numérico recusa; os 6 setores fechados são aceitos', () => {
    expect(recusa(com([{ codigo: 'x7', rotulo: 'Plataformas' }], [{ codigo: 'x7', rotulo: 'A' }]))).toContain('dominios.setor_equipe');
    const seis = ['Sistemas Corporativos', 'Escritório de Processos e Projetos', 'Sistemas de Vendas e Operações', 'Plataformas', 'Ciência de Dados', 'Marketing e Vendas'];
    const eq = seis.map((_, i) => ({ codigo: String(i + 1), rotulo: `E${i}` }));
    expect(analisarDominio(com(seis.map((r, i) => ({ codigo: String(i + 1), rotulo: r })), eq)).arquivo.dominios.setor_equipe).toHaveLength(6);
  });
  it('a lista não entra nos hashes que travam a coleta (recorte e vocabulário iguais com e sem ela)', () => {
    const base = [{ campo: 'equipe', codigo: '7', rotulo: 'SSSC TOTVS' }, { campo: 'etapa', codigo: 'Novo', rotulo: 'Novo' }];
    const com1 = [...base, { campo: 'setor_equipe', codigo: '7', rotulo: 'Plataformas' }];
    expect(hashesDasListas(com1, [])).toEqual(hashesDasListas(base, []));
  });
});

describe('setor_equipe (pedido 116, E2.2): conteúdo do dono P-116-2', () => {
  const SC = ['7', '202', '9', '332', '194', '196', '342', '343'];
  const EPP = ['145', '259', '261'];
  const SVO = ['165', '205', '229'];
  const SEM_SETOR = ['8', '103', '129', '6', '318', '27'];
  const lista = lerDominio().arquivo.dominios.setor_equipe ?? [];
  const setorDe = (c: string) => lista.find((i) => i.codigo === c)?.rotulo;

  it('tem os 14 pares da decisão, com o nome exato do setor', () => {
    expect(lista).toHaveLength(14);
    for (const c of SC) expect(setorDe(c)).toBe('Sistemas Corporativos');
    for (const c of EPP) expect(setorDe(c)).toBe('Escritório de Processos e Projetos');
    for (const c of SVO) expect(setorDe(c)).toBe('Sistemas de Vendas e Operações');
    for (const i of lista) expect(SETORES_SUSTENTACAO).toContain(i.rotulo);
  });
  it('as 6 equipes sem setor não estão na lista', () => {
    for (const c of SEM_SETOR) expect(setorDe(c)).toBeUndefined();
    expect(new Set(lista.map((i) => i.codigo)).size).toBe(14);
  });
  it('toda equipe da lista existe em equipe e o recorte e o vocabulário seguem iguais', () => {
    const d = lerDominio().arquivo.dominios;
    const eq = new Set(d.equipe!.map((e) => e.codigo));
    for (const i of lista) expect(eq.has(i.codigo)).toBe(true);
    expect(d.equipe).toHaveLength(20);
    expect(d.organizacao_recorte!.map((o) => o.codigo)).toEqual(['3', '13']);
    expect(d.tipo_recorte!.map((o) => o.codigo)).toEqual(['23']);
    const linhas = (Object.entries(d) as [string, { codigo: string; rotulo: string }[]][]).flatMap(([campo, v]) => v.map((i) => ({ campo, ...i })));
    const semSetor = linhas.filter((l) => l.campo !== 'setor_equipe');
    expect(hashesDasListas(linhas, [])).toEqual(hashesDasListas(semSetor, []));
  });
});

describe('setores da Sustentação x setores fechados do fluxo (pedido 116, A3 do review)', () => {
  it('SETORES_SUSTENTACAO tem os mesmos 6 nomes de SETORES_FECHADOS (só nomes, sem ler dado do BusinessMap)', () => {
    expect([...SETORES_SUSTENTACAO].sort()).toEqual(SETORES_FECHADOS.map((s) => s.rotulo).sort());
    expect(SETORES_SUSTENTACAO).toHaveLength(6);
  });
});
