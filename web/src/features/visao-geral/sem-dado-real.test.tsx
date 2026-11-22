import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MOTIVO_ALVOS_NAO_CARREGADOS, MOTIVO_ESCALA_NAO_PROJETADA } from '@metricas-dspd/contratos'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { SemDadoRealErro } from '@/data'
import { renderizarApp } from '@/test/helpers'
import { fraseDoMotivo, FRASE_SEM_DADO_GENERICA } from '@/lib/fraseDoMotivo'

type R = {
  niveis: { nivel: string }[]
  esperaInvisivel: { nivel: string }[]
  alertas: unknown[]
  semDadoReal?: { parte: string; motivo: string }[]
}
const GEN = 'fonte real ainda não definida'
const fonte = (ajuste: (r: R) => void) => new FonteAjustada({ VISAO_GERAL: ajuste })
/** Fonte em que a Visão geral inteira responde "sem dado real" com o motivo dado (as outras métricas vêm do mock). */
const fonteDaPaginaSemDadoReal = (motivo: string) => {
  const base = new FonteAjustada({})
  return Object.create(base, {
    obter: {
      value: (id: string, ...r: unknown[]) =>
        id === 'VISAO_GERAL'
          ? Promise.reject(new SemDadoRealErro(id, motivo))
          : (base.obter as (...a: unknown[]) => Promise<unknown>).call(base, id, ...r),
    },
  }) as FonteAjustada
}

describe('Visão geral: partes sem dado real', () => {
  it('(1) cada parte aparece no lugar, com o título, "Sem dado real ainda" e o motivo em frase simples', async () => {
    renderizarApp(
      '/',
      fonte((r) => {
        r.niveis = r.niveis.filter((n) => n.nivel !== 'estrategico')
        r.esperaInvisivel = r.esperaInvisivel.filter((e) => !['FL2', 'FL3'].includes(e.nivel))
        r.semDadoReal = [
          { parte: 'estrategico', motivo: GEN },
          { parte: 'FL2', motivo: GEN },
          { parte: 'FL3', motivo: GEN },
          { parte: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA },
        ]
      }),
    )
    const est = await screen.findByTestId('sem-dado-estrategico')
    expect(within(est).getByRole('heading', { name: 'Estratégico' })).toBeInTheDocument()
    expect(est).toHaveTextContent('Sem dado real ainda')
    expect(est).toHaveTextContent(FRASE_SEM_DADO_GENERICA)
    expect(screen.queryByTestId('nivel-estrategico')).not.toBeInTheDocument()
    expect(screen.getByTestId('nivel-operacional')).toBeInTheDocument()
    expect(screen.getByTestId('sem-dado-FL2')).toHaveTextContent(/Tático:\s*Sem dado real ainda/)
    expect(screen.getByTestId('sem-dado-FL3')).toHaveTextContent(/Estratégico:/)
    expect(screen.getByTestId('ei-resumo-fl1')).toBeInTheDocument()
    const s1 = screen.getByTestId('sem-dado-S1')
    expect(s1).toHaveTextContent('Sem dado real ainda')
    expect(s1).not.toHaveTextContent(/ac:reprojetar|dim_chamado|escala_p/)
    expect(s1).toHaveTextContent(fraseDoMotivo(MOTIVO_ESCALA_NAO_PROJETADA))
  })

  it('(A1) com parte sem dado real, a faixa de atenção nunca diz "Nada pede atenção agora"', async () => {
    renderizarApp(
      '/',
      fonte((r) => {
        r.niveis = r.niveis.filter((n) => n.nivel !== 'estrategico')
        r.alertas = []
        r.semDadoReal = [{ parte: 'estrategico', motivo: GEN }]
      }),
    )
    await screen.findByTestId('sem-dado-estrategico')
    expect(screen.queryByText(/Nada pede atenção agora/)).not.toBeInTheDocument()
  })

  it('motivo desconhecido nunca vaza texto técnico: cai na frase genérica', () => {
    expect(fraseDoMotivo('rode o ac:ref-sync')).toBe(FRASE_SEM_DADO_GENERICA)
  })

  it('(CA-5) o mesmo motivo dá a mesma frase na página inteira e na parte', async () => {
    const { unmount } = renderizarApp('/', fonteDaPaginaSemDadoReal(MOTIVO_ALVOS_NAO_CARREGADOS))
    const daPagina = (await screen.findByTestId('motivo-sem-dado-real-VISAO_GERAL')).textContent
    unmount()
    renderizarApp(
      '/',
      fonte((r) => {
        r.niveis = r.niveis.filter((n) => n.nivel !== 'estrategico')
        r.semDadoReal = [{ parte: 'estrategico', motivo: MOTIVO_ALVOS_NAO_CARREGADOS }]
      }),
    )
    const daParte = (await screen.findByTestId('sem-dado-estrategico')).textContent
    expect(daPagina).toBe('Motivo: ' + fraseDoMotivo(MOTIVO_ALVOS_NAO_CARREGADOS))
    expect(daParte).toContain(fraseDoMotivo(MOTIVO_ALVOS_NAO_CARREGADOS))
  })

  it('(CA-1, CA-4) página inteira com os alvos não carregados mostra a frase, sem o texto técnico', async () => {
    renderizarApp('/', fonteDaPaginaSemDadoReal(MOTIVO_ALVOS_NAO_CARREGADOS))
    const m = await screen.findByTestId('motivo-sem-dado-real-VISAO_GERAL')
    expect(m).toHaveTextContent(
      'Motivo: Os prazos combinados por prioridade ainda não foram carregados.',
    )
    expect(document.body).not.toHaveTextContent(/ref_alvo_prioridade|ac:ref-sync/)
  })

  it('(CA-2) página inteira com a escala de prioridade não projetada mostra a frase, sem o texto técnico', async () => {
    renderizarApp('/', fonteDaPaginaSemDadoReal(MOTIVO_ESCALA_NAO_PROJETADA))
    const m = await screen.findByTestId('motivo-sem-dado-real-VISAO_GERAL')
    expect(m).toHaveTextContent(
      'Motivo: A escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base.',
    )
    expect(document.body).not.toHaveTextContent(/dim_chamado|escala_p|ac:reprojetar/)
  })

  it('(CA-3) motivo fora do mapa na página inteira mostra a frase genérica, sem repetir o texto recebido', async () => {
    const fonteX = fonteDaPaginaSemDadoReal('rode o ac:ref-sync')
    renderizarApp('/', fonteX)
    const m = await screen.findByTestId('motivo-sem-dado-real-VISAO_GERAL')
    expect(m).toHaveTextContent('Motivo: ' + FRASE_SEM_DADO_GENERICA)
    expect(document.body).not.toHaveTextContent(/ac:ref-sync/)
  })

  it('(2) nível ausente do array, sem semDadoReal, não quebra a tela nem esvazia a página', async () => {
    renderizarApp(
      '/',
      fonte((r) => {
        r.niveis = r.niveis.filter((n) => n.nivel === 'operacional')
        r.semDadoReal = []
      }),
    )
    expect(await screen.findByTestId('nivel-operacional')).toBeInTheDocument()
    expect(screen.queryByTestId('nivel-tatico')).not.toBeInTheDocument()
    expect(screen.queryByTestId('nivel-sustentacao')).not.toBeInTheDocument()
    expect(screen.queryByTestId('visao-geral-vazia')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Por reunião' })).toBeInTheDocument()
  })

  it('(3) tudo vazio: a tela diz o que falta e não fica em branco', async () => {
    renderizarApp(
      '/',
      fonte((r) => {
        r.niveis = []
        r.esperaInvisivel = []
        r.semDadoReal = [
          { parte: 'operacional', motivo: GEN },
          { parte: 'FL1', motivo: GEN },
        ]
      }),
    )
    expect(await screen.findByTestId('visao-geral-vazia')).toHaveTextContent(
      'Nenhuma parte da Visão geral tem dado real ainda.',
    )
    expect(screen.getByTestId('sem-dado-operacional')).toHaveTextContent('Sem dado real ainda')
    expect(screen.getByTestId('sem-dado-FL1')).toBeInTheDocument()
  })

  it('(3) tudo vazio sem lista de motivos: ainda diz que falta dado', async () => {
    renderizarApp(
      '/',
      fonte((r) => {
        r.niveis = []
        r.esperaInvisivel = []
      }),
    )
    expect(await screen.findByTestId('visao-geral-vazia')).toBeInTheDocument()
  })

  it('(4) modo mock (sem semDadoReal): os quatro níveis e as quatro esperas, como hoje', async () => {
    renderizarApp('/')
    await screen.findByTestId('nivel-operacional')
    for (const n of ['operacional', 'tatico', 'estrategico', 'sustentacao'])
      expect(screen.getByTestId(`nivel-${n}`)).toBeInTheDocument()
    for (const e of ['fl1', 'fl2', 'fl3', 'sust'])
      expect(screen.getByTestId(`ei-resumo-${e}`)).toBeInTheDocument()
    expect(screen.queryByText('Sem dado real ainda')).not.toBeInTheDocument()
    expect(screen.queryByTestId('visao-geral-vazia')).not.toBeInTheDocument()
  })

  it('(5) espera invisível da sustentação: com dado aparece a espera; sem dado, o motivo no lugar', async () => {
    const { unmount } = renderizarApp(
      '/',
      fonte((r) => {
        r.semDadoReal = [{ parte: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA }]
      }),
    )
    expect(await screen.findByTestId('ei-resumo-sust')).toBeInTheDocument()
    expect(screen.queryByTestId('sem-dado-SUST')).not.toBeInTheDocument()
    unmount()
    renderizarApp(
      '/',
      fonte((r) => {
        r.esperaInvisivel = r.esperaInvisivel.filter((e) => e.nivel !== 'SUST')
        r.semDadoReal = [{ parte: 'SUST', motivo: GEN }]
      }),
    )
    const sust = await screen.findByTestId('sem-dado-SUST')
    expect(sust).toHaveTextContent(/Sustentação:\s*Sem dado real ainda/)
    expect(sust).toHaveTextContent(FRASE_SEM_DADO_GENERICA)
    expect(screen.queryByTestId('ei-resumo-sust')).not.toBeInTheDocument()
  })
})
