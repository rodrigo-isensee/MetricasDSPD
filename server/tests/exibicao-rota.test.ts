import { CATALOGO_CARTOES, MARCACAO_PADRAO, marcacaoExibicaoSchema } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { montarMarcacao } from '../src/modulos/exibicao/index.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Respondedor } from './duble-pg.js';

// Pedidos 117 e 122, B3a (E1.64): `GET /api/v1/exibicao`, só leitura, contrato da versão 2 (lugar e desabilitar). Sem Postgres: o dublê responde a consulta da marcação vigente.
const AGORA = new Date('2026-11-28T12:00:00Z')
const nucleo = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo')!
const compl = CATALOGO_CARTOES.find((c) => c.grupo === 'complementar' && c.painel === nucleo.painel)!
const perc = CATALOGO_CARTOES.find((c) => c.grupo === 'percepcao')!
const outroPainel = CATALOGO_CARTOES.find((c) => c.painel !== nucleo.painel && c.grupo !== 'percepcao')!

const ehMarcacao = (c: { texto: string }): boolean => c.texto.includes('pref_exibicao_versao')
async function montar(r: Respondedor, S?: ReturnType<typeof montarEsquemas>) {
  const d = criarDublePg(r)
  const app = await buildApp({ db: d.pool, S, agora: () => AGORA, modoMock: true, nivelLog: 'silent' })
  return { app, d }
}
const versao = (conteudo: unknown, id: string | number = '7', registrado: Date | string = new Date('2026-11-27T10:00:00.123Z')) =>
  [{ versao_id: id, conteudo, registrado_em: registrado }]

describe('GET /api/v1/exibicao', () => {
  it('sem linha na tabela devolve o padrão (revisão 0, tudo habilitado) e no-cache', async () => {
    const { app } = await montar((c) => (ehMarcacao(c) ? [] : []))
    const r = await app.inject('/api/v1/exibicao')
    expect(r.statusCode).toBe(200)
    expect(r.headers['cache-control']).toBe('no-cache')
    expect(r.json()).toEqual(MARCACAO_PADRAO)
    expect(marcacaoExibicaoSchema.safeParse(r.json()).success).toBe(true)
  })

  it('devolve a vigente da v2 com lugar e desabilitar; revisão e data saem das colunas', async () => {
    const conteudo = { versao: 2, paineis: { [nucleo.painel]: { lugar: { [compl.id]: 'painel' }, desabilitar: [nucleo.id] } } }
    const { app, d } = await montar((c) => (ehMarcacao(c) ? versao(conteudo) : []))
    const r = await app.inject('/api/v1/exibicao')
    expect(r.statusCode).toBe(200)
    expect(r.json()).toEqual({
      versao: 2, revisao: 7, atualizadoEm: '2026-11-27T10:00:00.123Z',
      paineis: { [nucleo.painel]: { lugar: { [compl.id]: 'painel' }, desabilitar: [nucleo.id] } },
    })
    expect(marcacaoExibicaoSchema.safeParse(r.json()).success).toBe(true)
    // Uma consulta só, de leitura, sem parâmetro, ordenada pela maior versão (a vigente).
    const q = d.chamadas.filter((c) => ehMarcacao(c))
    expect(q).toHaveLength(1)
    expect(q[0]!.texto).toMatch(/^SELECT .* ORDER BY versao_id DESC LIMIT 1$/s)
    expect(q[0]!.valores).toEqual([])
    expect(d.chamadas.some((c) => /\b(INSERT|UPDATE|DELETE|TRUNCATE)\b/i.test(c.texto))).toBe(false)
  })

  it('usa o schema do ambiente (prefixo de teste) na consulta', async () => {
    const S = montarEsquemas('tabc123_')
    const { app, d } = await montar((c) => (ehMarcacao(c) ? [] : []), S)
    await app.inject('/api/v1/exibicao')
    expect(d.chamadas.find(ehMarcacao)!.texto).toContain('tabc123_dspd_core.pref_exibicao_versao')
  })

  it('a v1 gravada (sem desabilitar) sai como v2 com tudo habilitado', async () => {
    const conteudo = { versao: 1, paineis: { [nucleo.painel]: { lugar: { [compl.id]: 'painel' } } } }
    const { app } = await montar((c) => (ehMarcacao(c) ? versao(conteudo, 3) : []))
    const j = (await app.inject('/api/v1/exibicao')).json()
    expect(j.versao).toBe(2)
    expect(j.revisao).toBe(3)
    expect(j.paineis[nucleo.painel]).toEqual({ lugar: { [compl.id]: 'painel' }, desabilitar: [] })
  })

  it('leitura tolerante: id desconhecido, de outro painel, da percepção e repetido descartam só a entrada', async () => {
    const conteudo = {
      versao: 2,
      paineis: {
        [nucleo.painel]: {
          lugar: { 'id-do-futuro': 'painel', [perc.id]: 'painel', [compl.id]: 'valor-novo', [nucleo.id]: 'complementares' },
          desabilitar: [nucleo.id, nucleo.id, outroPainel.id, perc.id, 'id-do-futuro', 7],
        },
        fantasma: { lugar: { a: 'painel' } },
      },
    }
    const { app } = await montar((c) => (ehMarcacao(c) ? versao(conteudo, 9) : []))
    const r = await app.inject('/api/v1/exibicao')
    expect(r.statusCode).toBe(200)
    const bloco = r.json().paineis[nucleo.painel]
    expect(bloco.lugar).toEqual({ [nucleo.id]: 'complementares' })
    expect(bloco.desabilitar).toEqual([nucleo.id])
    expect(Object.keys(r.json().paineis)).toEqual([nucleo.painel])
    expect(r.json().revisao).toBe(9)
  })

  it('conteúdo inválido (não objeto, versão desconhecida) vira o padrão vazio, com a revisão e a data das colunas (A1 do B3a), sem erro', async () => {
    for (const conteudo of [[], 'x', null, { versao: 3, paineis: {} }, { paineis: {} }]) {
      const { app } = await montar((c) => (ehMarcacao(c) ? versao(conteudo) : []))
      const r = await app.inject('/api/v1/exibicao')
      expect(r.statusCode).toBe(200)
      expect(r.json()).toEqual({ versao: 2, revisao: 7, paineis: {}, atualizadoEm: '2026-11-27T10:00:00.123Z' })
    }
  })

  it('a resposta não tem campo de pessoa nem de origem e nunca o texto cru do banco', async () => {
    const conteudo = { versao: 2, paineis: {}, autor: 'fulano@exemplo.com', origem: 'time' }
    const { app } = await montar((c) => (ehMarcacao(c) ? versao(conteudo) : []))
    const r = await app.inject('/api/v1/exibicao')
    expect(Object.keys(r.json()).sort()).toEqual(['atualizadoEm', 'paineis', 'revisao', 'versao'])
    expect(r.body).not.toContain('fulano')
  })

  it('parâmetro de consulta é recusado (400) e nenhuma consulta vai ao banco', async () => {
    const { app, d } = await montar(() => [])
    const r = await app.inject('/api/v1/exibicao?painel=tatico')
    expect(r.statusCode).toBe(400)
    expect(d.chamadas.filter(ehMarcacao)).toHaveLength(0)
  })

  it('só existe o GET: PUT, POST, PATCH e DELETE não escrevem (404, sem consulta)', async () => {
    const { app, d } = await montar(() => [])
    for (const method of ['PUT', 'POST', 'PATCH', 'DELETE'] as const) {
      const r = await app.inject({ method, url: '/api/v1/exibicao', payload: { revisao: 0, paineis: {} } })
      expect(r.statusCode, method).toBe(404)
    }
    expect(d.chamadas.filter(ehMarcacao)).toHaveLength(0)
  })

  it('banco fora = erro 500 sem detalhe interno', async () => {
    const { app } = await montar((c) => (ehMarcacao(c) ? new Error('senha=segredo host=10.0.0.1') : []))
    const r = await app.inject('/api/v1/exibicao')
    expect(r.statusCode).toBe(500)
    expect(r.body).not.toContain('segredo')
  })
})

describe('montarMarcacao (serviço)', () => {
  it('sem versão, o padrão é uma cópia: alterá-lo não altera MARCACAO_PADRAO', () => {
    const m = montarMarcacao(null)
    m.paineis[nucleo.painel] = { lugar: {}, desabilitar: [nucleo.id] }
    expect(MARCACAO_PADRAO.paineis).toEqual({})
  })
  it('versao_id em texto (bigint) ou número e data em texto ou Date dão o mesmo resultado', () => {
    const conteudo = { versao: 2, paineis: { [nucleo.painel]: { desabilitar: [nucleo.id] } } }
    const a = montarMarcacao({ versaoId: '12', conteudo, registradoEm: new Date('2026-11-28T00:00:00Z') })
    const b = montarMarcacao({ versaoId: 12, conteudo, registradoEm: '2026-11-28T00:00:00.000Z' })
    expect(a).toEqual(b)
    expect(a.revisao).toBe(12)
    expect(a.atualizadoEm).toBe('2026-11-28T00:00:00.000Z')
  })
  it('data ilegível vira atualizadoEm nulo; revisão ilegível vira o padrão', () => {
    const conteudo = { versao: 2, paineis: {} }
    expect(montarMarcacao({ versaoId: '1', conteudo, registradoEm: 'lixo' }).atualizadoEm).toBeNull()
    expect(montarMarcacao({ versaoId: 'x', conteudo, registradoEm: new Date() })).toEqual(MARCACAO_PADRAO)
  })
})
