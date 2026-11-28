import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type {
  Dominio,
  FiltrosDe,
  MetricaId,
  OpcoesFiltro,
  ResultadoDe,
} from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { destinoDaSustentacao } from '@/app/RedirecionaSustentacao'

type Chamada = { id: MetricaId; filtros: Record<string, unknown> }

/** Fonte com setores do Acelerato; guarda as consultas para comparar o bloco do Resumo com a aba Sustentação. */
class FonteAC extends MockFonteMetricas {
  chamadas: Chamada[] = []
  constructor() {
    super({ latenciaMs: 0 })
  }
  override async obter<K extends MetricaId>(id: K, filtros: FiltrosDe<K>): Promise<ResultadoDe<K>> {
    this.chamadas.push({ id, filtros: { ...filtros } })
    const resto = { ...filtros } as { setor?: string[] }
    delete resto.setor
    return super.obter(id, resto)
  }
  override async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    const r = await super.opcoesFiltro(dominio)
    if (r.dominio !== 'acelerato') return r
    return {
      ...r,
      setores: [
        { id: 'ac-a', nome: 'Atendimento A' },
        { id: 'ac-b', nome: 'Atendimento B' },
      ],
    }
  }
  com(id: MetricaId): Chamada[] {
    return this.chamadas.filter((c) => c.id === id)
  }
}

const tem = (f: FonteAC, id: MetricaId) =>
  f.com(id).some((c) => (c.filtros.setor as string[] | undefined)?.[0] === 'ac-a')

const com2 = (f: FonteAC, id: MetricaId) =>
  f.com(id).some((c) => {
    const s = c.filtros.setor as string[] | undefined
    return s?.length === 2 && s.includes('ac-a') && s.includes('ac-b')
  })

describe('Resumo: setor no bloco Sustentação (K-664 F2, P-116-4 = b)', () => {
  it('sust_setor na URL vai a S1, S2, S3 e à tendência do bloco', async () => {
    const f = new FonteAC()
    renderizarApp('/operacional?sust_setor=ac-a', f)
    await waitFor(
      () => {
        for (const id of ['S1', 'S2', 'S3', 'TENDENCIA_SUST'] as const)
          expect(tem(f, id)).toBe(true)
      },
      { timeout: limiteEspera(8000) },
    )
  })

  it('oráculo: o S3 do bloco leva os mesmos filtros do S3 da aba Sustentação (mesmo setor e período)', async () => {
    const resumo = new FonteAC()
    renderizarApp('/operacional?sust_setor=ac-a', resumo)
    await waitFor(() => expect(tem(resumo, 'S3')).toBe(true), { timeout: limiteEspera(8000) })
    const aba = new FonteAC()
    renderizarApp('/operacional?cadencia=sustentacao&sust_setor=ac-a&sust_periodo=12s', aba)
    await waitFor(() => expect(tem(aba, 'S3')).toBe(true), { timeout: limiteEspera(8000) })
    const doResumo = resumo.com('S3').find((c) => c.filtros.setor)
    const daAba = aba.com('S3').find((c) => c.filtros.setor)
    expect(doResumo?.filtros).toEqual(daAba?.filtros)
  })

  it('sem sust_setor nenhuma consulta da Sustentação leva `setor` (mesmo cache de antes)', async () => {
    const f = new FonteAC()
    renderizarApp('/operacional', f)
    await screen.findByTestId('numero-volume', undefined, { timeout: limiteEspera(8000) })
    for (const c of f.chamadas.filter((x) => x.id.startsWith('S') || x.id === 'TENDENCIA_SUST'))
      expect(c.filtros).not.toHaveProperty('setor')
  })

  it('o bloco mostra o recorte: chip "Setor: X" e controle como o do bloco Fluxo (A1 do review)', async () => {
    const f = new FonteAC()
    renderizarApp('/operacional?sust_setor=ac-a', f)
    const bloco = await screen.findByTestId('resumo-sustentacao', undefined, {
      timeout: limiteEspera(8000),
    })
    await waitFor(() =>
      expect(within(bloco).getByTestId('chip-filtro-setor')).toHaveTextContent(
        'Setor: Atendimento A',
      ),
    )
    expect(await within(bloco).findByRole('button', { name: 'Setor: Atendimento A' })).toBeVisible()
    expect(within(bloco).queryByTestId('aviso-consolidado-setor-sustentacao')).toBeNull()
  })

  it('escolher o setor no bloco põe sust_setor na URL e leva o setor às consultas; limpar volta a Todos', async () => {
    const f = new FonteAC()
    const r = renderizarApp('/operacional', f)
    const bloco = await screen.findByTestId('resumo-sustentacao', undefined, {
      timeout: limiteEspera(8000),
    })
    await userEvent.click(
      await within(bloco).findByRole(
        'button',
        { name: 'Setor: Todos' },
        { timeout: limiteEspera(8000) },
      ),
    )
    const d = await screen.findByRole('dialog', { name: 'Setor' })
    await userEvent.click(within(d).getByRole('checkbox', { name: 'Atendimento A' }))
    await userEvent.click(within(d).getByRole('button', { name: 'Fechar' }))
    await waitFor(() =>
      expect(new URLSearchParams(r.roteador.state.location.search).get('sust_setor')).toBe('ac-a'),
    )
    await waitFor(() => expect(tem(f, 'S3')).toBe(true))
    await userEvent.click(
      await within(bloco).findByRole('button', {
        name: 'Limpar setores selecionados em Sustentação',
      }),
    )
    await waitFor(() =>
      expect(new URLSearchParams(r.roteador.state.location.search).has('sust_setor')).toBe(false),
    )
  })

  it('oráculo com dois setores: o S3 do bloco é o da aba (mesmo conjunto), com aviso consolidado e sem números por setor', async () => {
    const resumo = new FonteAC()
    renderizarApp('/operacional?sust_setor=ac-a,ac-b', resumo)
    const bloco = await screen.findByTestId('resumo-sustentacao', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(
      await within(bloco).findByTestId('aviso-consolidado-setor-sustentacao'),
    ).toHaveTextContent('Resultado consolidado de 2 setores. O sistema não compara setores.')
    await waitFor(() => expect(com2(resumo, 'S3')).toBe(true), { timeout: limiteEspera(8000) })
    const aba = new FonteAC()
    renderizarApp('/operacional?cadencia=sustentacao&sust_setor=ac-a,ac-b&sust_periodo=12s', aba)
    await waitFor(() => expect(com2(aba, 'S3')).toBe(true), { timeout: limiteEspera(8000) })
    const doResumo = resumo.com('S3').find((c) => c.filtros.setor)
    const daAba = aba.com('S3').find((c) => c.filtros.setor)
    expect(doResumo?.filtros).toEqual(daAba?.filtros)
    expect(doResumo?.filtros.setor).toEqual(['ac-a', 'ac-b'])
    expect(within(bloco).getAllByTestId('numero-s2')).toHaveLength(1)
  })

  it.each([
    ['vazio', '/operacional?sust_setor='],
    ['inválido', '/operacional?sust_setor=nao-existe'],
  ])(
    'setor %s na URL: a consulta vigente não leva `setor` e o bloco mostra "Setor: Todos"',
    async (_n, url) => {
      const f = new FonteAC()
      renderizarApp(url, f)
      const bloco = await screen.findByTestId('resumo-sustentacao', undefined, {
        timeout: limiteEspera(8000),
      })
      expect(
        await within(bloco).findByRole(
          'button',
          { name: 'Setor: Todos' },
          { timeout: limiteEspera(8000) },
        ),
      ).toBeVisible()
      await screen.findByTestId('numero-volume', undefined, { timeout: limiteEspera(8000) })
      // Antes das opções chegarem o id ainda não foi validado; depois delas a consulta vigente não leva `setor`.
      await waitFor(
        () => {
          for (const id of ['S1', 'S2', 'S3'] as const)
            expect(f.com(id).at(-1)?.filtros).not.toHaveProperty('setor')
        },
        { timeout: limiteEspera(8000) },
      )
      expect(within(bloco).queryByTestId('chip-filtro-setor')).toBeNull()
    },
  )

  it('a rota antiga /sustentacao leva o setor como sust_setor', () => {
    expect(destinoDaSustentacao('?setor=ac-a', '')).toBe(
      '/operacional?cadencia=sustentacao&sust_setor=ac-a',
    )
  })
})
