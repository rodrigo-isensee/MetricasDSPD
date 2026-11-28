import { acelerato } from '@metricas-dspd/metricas';
import { CALENDARIO_PADRAO, horasUteisEntre } from '@metricas-dspd/metricas/core';
import { describe, expect, it } from 'vitest';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { Contadores } from '../src/modulos/acelerato/allow-list.js';
import { fluxoDoChamado } from '../src/modulos/acelerato/normalizador.js';
import { naturezaSha256 } from '../src/modulos/acelerato/controle.js';
import { carregarNaturezaPorPrefixo, projetarAcelerato, TAMANHO_LOTE } from '../src/modulos/acelerato/projetor.js';
import { criarDublePg, type Chamada } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-10-30T12:00:00Z');
const stg = (sk: number, id: string, payload: Record<string, unknown>, marcas: { ausente?: boolean; fora?: boolean } = {}) => ({
  stg_sk: String(sk), id_origem: id, ausente_na_extracao: marcas.ausente ?? false, fora_do_recorte: marcas.fora ?? false, coletado_em: new Date('2026-10-29T09:00:00Z'),
  payload: { ticket_key: Number(id), tipo_ticket: 'TIPO-FICTICIO', status: 'Concluído', categoria: 'PFX-I Alfa', categoria_key: 1, organizacao: 'ORG-FICTICIA', equipe: 'SSSC TOTVS',
    com_agente: true, prioridade: 'P2 - ALTO', data_criacao: '2026-09-01 09:00:00', data_pronto: '2026-09-02 15:00:00', lixeira: false, arquivado: false,
    sla_pa_violado: false, sla_pa_status: 'REALIZADO_NO_PRAZO', sla_r_violado: false, sla_r_status: 'REALIZADO_NO_PRAZO', campos: { reincidente_90d: 'sim' }, ...payload },
});
const etapaStg = (chamado: string, id: string, descricao: string, tempo: number, workflow: string | null = null) => ({
  chamado_id: chamado, id_origem: id, stg_sk: '1', payload_sha256: Buffer.alloc(32), ausente_na_extracao: false, payload: { descricao, descricao_workflow: workflow, tempo_sla_segundos: tempo, quantidade_vezes: 1 },
});

type Cenario = { pendentes: ReturnType<typeof stg>[][]; etapas?: ReturnType<typeof etapaStg>[]; naturezas?: { codigo: string; rotulo: string }[]; semPendencia?: boolean; versaoD7?: boolean; parametros?: Record<string, unknown> };
function montar(c: Cenario) {
  let lote = 0;
  const d = criarDublePg((q: Chamada) => {
    const t = q.texto;
    // Espelha o filtro de `ultimoSucesso` da produção (K-593): ignora a linha de sucesso da homologação se a consulta o traz.
    if (t.startsWith('SELECT parametros')) return c.parametros === undefined || (t.includes("<> 'homologacao'") && c.parametros.ambiente === 'homologacao') ? [] : [{ parametros: c.parametros, finalizado_em: new Date('2026-10-29T10:00:00Z') }];
    if (t.includes('ref_versao_criterio')) return c.versaoD7 === true ? [{ '?column?': 1 }] : [];
    if (t.startsWith('SELECT 1 FROM')) return c.semPendencia === true ? [] : [{ '?column?': 1 }];
    if (t.includes("campo = 'natureza_prefixo'")) return c.naturezas ?? [{ codigo: 'PFX-I', rotulo: 'incidente' }, { codigo: 'PFX-R', rotulo: 'requisicao' }, { codigo: 'PFX-X', rotulo: 'outro' }];
    if (t.includes('INSERT INTO dspd_ac.ctl_coleta ')) return [{ coleta_id: '77' }];
    if (t.includes('FROM dspd_ac.stg_chamado s')) return c.pendentes[lote++] ?? [];
    if (t.includes('FROM dspd_ac.stg_etapa')) return c.etapas ?? [];
    return [];
  });
  return d;
}
const com = (d: ReturnType<typeof montar>, trecho: string): Chamada[] => d.chamadas.filter((x) => x.texto.includes(trecho));

describe('carregarNaturezaPorPrefixo', () => {
  it('lê só o domínio vigente e ignora rótulo que não é incidente nem requisição', async () => {
    const d = montar({ pendentes: [] });
    const m = await carregarNaturezaPorPrefixo(d.pool, S);
    expect([...m]).toEqual([['PFX-I', 'incidente'], ['PFX-R', 'requisicao']]);
  });
});

describe('projetarAcelerato (F2)', () => {
  describe('K-235 A1: a natureza projetada é a que a coleta conferiu', () => {
    const LIDAS = [{ codigo: 'PFX-I', rotulo: 'incidente' }, { codigo: 'PFX-R', rotulo: 'requisicao' }, { codigo: 'PFX-X', rotulo: 'outro' }];
    const hashDe = (l: { codigo: string; rotulo: string }[]): string => naturezaSha256(l.map((x) => ({ campo: 'natureza_prefixo', ...x })));
    const rodar = (parametros: Record<string, unknown> | undefined, naturezas = LIDAS) =>
      montar({ pendentes: [[stg(10, '1', {})]], naturezas, ...(parametros === undefined ? {} : { parametros }) });

    it('hash igual ao do último sucesso: projeta', async () => {
      const d = rodar({ natureza_sha256: hashDe(LIDAS) });
      expect((await projetarAcelerato(d.pool, S, () => AGORA, 'producao')).coletaId).toBe(77);
    });

    it('lista editada entre a coleta e a projeção (rótulo trocado): recusa com lista-sobrescrita, só o nome da chave, sem gravar nada', async () => {
      const editada = [{ codigo: 'PFX-I', rotulo: 'requisicao' }, { codigo: 'PFX-R', rotulo: 'incidente' }, { codigo: 'PFX-X', rotulo: 'outro' }];
      const d = rodar({ natureza_sha256: hashDe(LIDAS) }, editada);
      const erro = await projetarAcelerato(d.pool, S, () => AGORA, 'producao').catch((e: unknown) => e);
      expect(erro).toMatchObject({ codigo: 'lista-sobrescrita', coluna: 'natureza_sha256' });
      expect(JSON.stringify(erro)).not.toContain('PFX');
      expect(d.chamadas.some((x) => /INSERT|UPDATE|DELETE/.test(x.texto))).toBe(false);
      expect(d.chamadas.map((x) => x.texto)).toContain('ROLLBACK');
    });

    it('homologação: todo sucesso é de homologação e o ambiente tem de chegar à conferência; natureza editada recusa lá, e a produção ignora essa linha', async () => {
      const editada = [{ codigo: 'PFX-I', rotulo: 'requisicao' }, { codigo: 'PFX-R', rotulo: 'incidente' }, { codigo: 'PFX-X', rotulo: 'outro' }];
      const parametros = { natureza_sha256: hashDe(LIDAS), ambiente: 'homologacao' };
      const d = rodar(parametros, editada);
      await expect(projetarAcelerato(d.pool, S, () => AGORA, 'homologacao')).rejects.toMatchObject({ codigo: 'lista-sobrescrita', coluna: 'natureza_sha256' });
      expect(d.chamadas.some((x) => /INSERT|UPDATE|DELETE/.test(x.texto))).toBe(false);
      expect((await projetarAcelerato(rodar(parametros, editada).pool, S, () => AGORA, 'producao')).coletaId).toBe(77);
      expect((await projetarAcelerato(rodar(parametros).pool, S, () => AGORA, 'homologacao')).coletaId).toBe(77);
    });

    it('sem natureza_sha256 no último sucesso (primeira coleta após o deploy) ou sem último sucesso: não confere e projeta', async () => {
      expect((await projetarAcelerato(rodar({ recorte_sha256: 'x' }).pool, S, () => AGORA, 'producao')).coletaId).toBe(77);
      expect((await projetarAcelerato(rodar(undefined).pool, S, () => AGORA, 'producao')).coletaId).toBe(77);
    });
  });

  it('sem versão do staging pendente: nada é gravado e não há ctl_coleta de projeção', async () => {
    const d = montar({ pendentes: [], semPendencia: true });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r).toEqual({ coletaId: null, versoes: 0, chamados: 0, etapas: 0, semIntervalo: 0, contagens: {} });
    expect(d.chamadas.some((x) => /INSERT|UPDATE|DELETE/.test(x.texto.replace('BEGIN', '')))).toBe(false);
    expect(d.chamadas.map((x) => x.texto)).toContain('COMMIT');
  });

  it('projeta versão (append-only), vigente (upsert) e intervalos por etapa, na mesma transação, com a marca de carga', async () => {
    const d = montar({
      pendentes: [[stg(10, '1', {}), stg(11, '1', { status: 'Concluído', com_agente: false }), stg(12, '2', { data_pronto: null, prioridade: 'DHO - ALTA' })]],
      etapas: [etapaStg('1', '5', 'Pendente', 7200), etapaStg('1', '6', 'Em Atendimento N2', 3600), etapaStg('2', '5', 'Pendente', 900)],
    });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r).toMatchObject({ coletaId: 77, versoes: 3, chamados: 2, etapas: 2, semIntervalo: 0 });
    expect(r.contagens).toMatchObject({ sem_agente: 1, prioridade_fora_da_escala_p: 1 });
    const v = com(d, 'INSERT INTO dspd_ac.dim_chamado_versao')[0]!;
    expect(v.texto).toContain('ON CONFLICT ON CONSTRAINT uq_dim_chamado_versao DO NOTHING');
    expect(v.valores.filter((x) => x === '10' || x === '11' || x === '12')).toEqual(['10', '11', '12']); // stg_chamado_sk de cada versão
    const dim = com(d, 'INSERT INTO dspd_ac.dim_chamado ')[0]!;
    expect(dim.texto).not.toContain('ON CONFLICT');
    expect(dim.valores.filter((x) => x === '1' || x === '2')).toEqual(['1', '2']);
    expect(com(d, 'DELETE FROM dspd_ac.dim_chamado WHERE')[0]!.valores).toEqual([['1', '2']]);
    const apagou = com(d, 'DELETE FROM dspd_ac.fato_etapa_chamado')[0]!;
    expect(apagou.valores).toEqual([['1', '2']]);
    const fato = com(d, 'INSERT INTO dspd_ac.fato_etapa_chamado')[0]!;
    expect(fato.valores.filter((x) => x === 'Pendente' || x === 'Em atendimento N2')).toEqual(['Em atendimento N2', 'Pendente']);
    expect(com(d, 'UPDATE dspd_ac.ctl_coleta')[0]!.valores[0]).toBe(77);
    expect(com(d, 'INSERT INTO dspd_ac.ctl_coleta_contagem').map((x) => x.valores[1])).toEqual(expect.arrayContaining(['projecao_versao', 'projecao_chamado', 'projecao_etapa', 'projecao_sem_agente']));
    // BEGIN primeiro, COMMIT por último: tudo atômico.
    expect(d.chamadas[0]!.texto).toBe('BEGIN');
    expect(d.chamadas.at(-1)!.texto).toBe('COMMIT');
  });

  it('Q-099-5b: primeiro_atendimento_em segue para a versão e para a vigente, com o instante do primeiro comentário (nulo sem comentário)', async () => {
    const d = montar({ pendentes: [[stg(10, '1', { data_primeiro_comentario: '2026-09-01 09:20:00' }), stg(11, '2', { data_primeiro_comentario: null })]] });
    await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    for (const trecho of ['INSERT INTO dspd_ac.dim_chamado_versao', 'INSERT INTO dspd_ac.dim_chamado ']) {
      const q = com(d, trecho)[0]!;
      const colunas = /\(([^)]*)\) VALUES/.exec(q.texto)![1]!.split(',').map((x) => x.trim());
      const i = colunas.indexOf('primeiro_atendimento_em');
      expect(i).toBeGreaterThan(0);
      expect(q.valores).toContain('2026-09-01T12:20:00.000Z');
      expect(q.valores.length % colunas.length).toBe(0);
      expect(q.valores[colunas.length + i]).toBeNull();
    }
  });

  it('chamado aberto, excluído ou fora do recorte não gera intervalo por etapa; a vigente é a última versão do lote', async () => {
    const d = montar({
      pendentes: [[stg(20, '3', { data_pronto: null }), stg(21, '4', { lixeira: true }), stg(22, '5', {}, { fora: true }), stg(23, '5', {}, { ausente: true })]],
      etapas: ['3', '4', '5'].map((c) => etapaStg(c, '9', 'Pendente', 3600)),
    });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r).toMatchObject({ versoes: 4, chamados: 3, etapas: 0 });
    expect(com(d, 'INSERT INTO dspd_ac.fato_etapa_chamado')).toHaveLength(0);
  });

  it('etapa cujo total não cabe na busca é contada em projecao_etapa_sem_intervalo', async () => {
    const d = montar({ pendentes: [[stg(30, '6', {})]], etapas: [etapaStg('6', '1', 'Pendente', 1e15)] });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r).toMatchObject({ etapas: 0, semIntervalo: 1 });
    expect(com(d, 'INSERT INTO dspd_ac.ctl_coleta_contagem').map((x) => x.valores[1])).toContain('projecao_etapa_sem_intervalo');
  });

  it('vários lotes: continua do último stg_sk até acabar', async () => {
    const l1 = Array.from({ length: TAMANHO_LOTE }, (_, i) => stg(100 + i, String(1000 + i), {}));
    const d = montar({ pendentes: [l1, [stg(5000, '2000', {})]] });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r.versoes).toBe(TAMANHO_LOTE + 1);
    const consultas = com(d, 'FROM dspd_ac.stg_chamado s').filter((x) => !x.texto.startsWith('SELECT 1'));
    expect(consultas.map((x) => x.valores[0])).toEqual(['0', String(100 + TAMANHO_LOTE - 1), '5000']);
  });

  it('K-308 (ADR 0027, item 7.3): sem a versão 099:D-7-528 a projeção monta em 8 h; com ela, em 8 h 48 (calendário escolhido uma vez por rodada)', async () => {
    const SUST = acelerato.CALENDARIO_SUSTENTACAO_PADRAO;
    const rodar = async (versaoD7: boolean) => {
      const d = montar({ pendentes: [[stg(40, '7', {})]], etapas: [etapaStg('7', '1', 'Pendente', 16 * 3600)], versaoD7 });
      await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
      const [, , entrada, saida] = com(d, 'INSERT INTO dspd_ac.fato_etapa_chamado')[0]!.valores as string[];
      const gate = d.chamadas.filter((x) => x.texto.includes('ref_versao_criterio'));
      expect(gate).toHaveLength(1); // uma vez por rodada
      expect(gate[0]!.valores).toEqual(['099:D-7-528']);
      return { e: new Date(entrada!).getTime(), s: new Date(saida!).getTime() };
    };
    const antes = await rodar(false);
    expect(horasUteisEntre(antes.e, antes.s, CALENDARIO_PADRAO)).toBeCloseTo(16, 6);
    const depois = await rodar(true);
    expect(horasUteisEntre(depois.e, depois.s, SUST)).toBeCloseTo(16, 6);
    expect(depois.e).not.toBe(antes.e);
  });

  it('falha no meio desfaz tudo (ROLLBACK) e propaga', async () => {
    const d = criarDublePg((q) => (q.texto.includes('INSERT INTO dspd_ac.dim_chamado_versao') ? new Error('falhou') : q.texto.includes("campo = 'natureza_prefixo'") ? [{ codigo: 'PFX-I', rotulo: 'incidente' }] : q.texto.startsWith('SELECT 1 FROM') ? [{ x: 1 }] : q.texto.includes('INSERT INTO dspd_ac.ctl_coleta ') ? [{ coleta_id: '1' }] : q.texto.includes('FROM dspd_ac.stg_chamado s') ? [stg(1, '1', {})] : []));
    await expect(projetarAcelerato(d.pool, S, () => AGORA, 'producao')).rejects.toThrow('falhou');
    expect(d.chamadas.map((x) => x.texto)).toContain('ROLLBACK');
  });
});

describe('fluxo do chamado (pedido 099, D1 1a)', () => {
  const e = (w: string | null | undefined) => ({ descricao: 'Pendente', tempo_sla_segundos: 60, quantidade_vezes: 1, ...(w === undefined ? {} : { descricao_workflow: w }) });
  it('um só workflow, repetido em várias etapas, é o fluxo; sem contagem', () => {
    const c = new Contadores();
    expect(fluxoDoChamado('1', [e('SSVO'), e('SSVO'), e(null)], c)).toBe('SSVO');
    expect(c.entradas()).toEqual([]);
  });
  it('sem etapa, ou sem workflow nelas, é nulo e não conta fluxo_multiplo', () => {
    const c = new Contadores();
    expect(fluxoDoChamado('1', [], c)).toBeNull();
    expect(fluxoDoChamado('1', [e(null), e(undefined), e('')], c)).toBeNull();
    expect(c.entradas()).toEqual([]);
  });
  it('mais de um workflow distinto é nulo com a contagem fluxo_multiplo, sem escolher nenhum (nem o da primeira etapa)', () => {
    const c = new Contadores();
    expect(fluxoDoChamado('1', [e('SSVO'), e('PROC')], c)).toBeNull();
    expect(fluxoDoChamado('2', [e('PROC'), e('SSVO'), e('PROC')], c)).toBeNull();
    expect(c.entradas()).toEqual([['fluxo_multiplo', 2]]);
  });
  it('K-354 (decisão A): duas versões do mesmo chamado contam fluxo_multiplo uma vez só', () => {
    const c = new Contadores();
    fluxoDoChamado('1', [e('SSVO'), e('PROC')], c);
    fluxoDoChamado('1', [e('SSVO'), e('PROC')], c);
    expect(c.entradas()).toEqual([['fluxo_multiplo', 1]]);
  });
  it('K-354 (decisão A): lote com duas versões do mesmo chamado conta fluxo_multiplo e sem_agente 1 cada', async () => {
    const d = montar({
      pendentes: [[stg(10, '1', { com_agente: false }), stg(11, '1', { com_agente: false })]],
      etapas: [etapaStg('1', '5', 'Pendente', 60, 'SSVO'), etapaStg('1', '6', 'Em Atendimento N2', 60, 'PROC')],
    });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r).toMatchObject({ versoes: 2, chamados: 1 });
    expect(r.contagens).toMatchObject({ fluxo_multiplo: 1, sem_agente: 1 });
  });
  it('o projetor grava o fluxo só em dim_chamado (a versão não ganha a coluna) e conta o chamado de dois workflows', async () => {
    const d = montar({
      pendentes: [[stg(10, '1', {}), stg(11, '2', {}), stg(12, '3', {})]],
      etapas: [etapaStg('1', '5', 'Pendente', 60, 'SSVO'), etapaStg('1', '6', 'Em Atendimento N2', 60, 'SSVO'),
        etapaStg('2', '5', 'Pendente', 60, 'SSVO'), etapaStg('2', '6', 'Em Atendimento N2', 60, 'PROC')],
    });
    const r = await projetarAcelerato(d.pool, S, () => AGORA, 'producao');
    expect(r.contagens).toMatchObject({ fluxo_multiplo: 1 });
    const dim = com(d, 'INSERT INTO dspd_ac.dim_chamado ')[0]!;
    const cols = /\(([^)]*)\) VALUES/.exec(dim.texto)![1]!.split(',').map((x) => x.trim());
    const n = cols.length;
    expect(cols).toContain('fluxo');
    const col = cols.indexOf('fluxo');
    expect([0, 1, 2].map((i) => dim.valores[i * n + col])).toEqual(['SSVO', null, null]);
    expect(com(d, 'INSERT INTO dspd_ac.dim_chamado_versao')[0]!.texto).not.toContain('fluxo');
  });
});
