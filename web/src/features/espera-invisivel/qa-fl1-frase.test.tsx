import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CartaoEI } from './components/CartaoEI'
import { renderizarCartao } from '@/test/helpers'

function dados(
  cliente: number,
  time: number,
  indicePct: number,
  acimaDe50 = false,
  nivel = 'FL1',
  status = 'ok',
  n = 30,
) {
  return {
    estado: 'ok',
    erro: null,
    atualizando: false,
    recarregar: () => {},
    dados: {
      nivel,
      segmentoPor: 'todos',
      base: { unidade: 'itens' },
      segmentos: [
        {
          chave: '',
          rotulo: '',
          estatistica: { status, n, valor: { cliente, time, indicePct, acimaDe50 } },
          serie: [],
        },
      ],
      serie: [],
    },
  } as never
}
async function texto(
  c: number,
  t: number,
  z: number,
  a = false,
  nivel = 'FL1',
  status = 'ok',
  n = 30,
) {
  renderizarCartao(
    <CartaoEI
      nivel={nivel as never}
      q={dados(c, t, z, a, nivel, status, n)}
      periodo={{} as never}
    />,
  )
  return (await screen.findByTestId(`leitura-EI-${nivel}`)).textContent
}
describe('QA 113 EI-FL1: frase-resumo (CA-2, CA-3, CA-4, CA-7)', () => {
  it('exemplo do dono (Z 0,56 arredonda a 1)', async () => {
    const s = await texto(248.5, 247.1, 0.56)
    expect(s).toBe(
      'Uma demanda típica (P50) leva 248,5 dias úteis da criação até a entrega. Depois de o time assumi-la (entrar na coluna de compromisso, aquela em que o time se compromete a fazer a demanda), leva 247,1 dias úteis. A diferença, cerca de 1,4 dias úteis, é espera antes de o time assumir: de cada 100 dias úteis da demanda, cerca de 1 foi de espera.',
    )
  })
  it('D sai dos valores arredondados: 248,54 e 247,06 dão 1,4 (e não 1,5)', async () => {
    const s = await texto(248.54, 247.06, 0.56)
    expect(s).toContain('leva 248,5 dias úteis')
    expect(s).toContain('leva 247,1 dias úteis')
    expect(s).toContain('cerca de 1,4 dias úteis,')
  })
  it('D=1,4 fica no plural: a regra do singular vale só para D arredondado igual a 1', async () => {
    expect(await texto(248.5, 247.1, 0.56)).not.toContain('1,4 dia útil')
  })
  it('dica de termo ao lado do (P50) da frase, sem mudar o texto lido', async () => {
    const { within } = await import('@testing-library/react')
    await texto(248.5, 247.1, 0.56)
    const frase = await screen.findByTestId('leitura-EI-FL1')
    const dica = await within(frase).findByRole('button', { name: 'O que é Tempo típico?' })
    expect(frase).toContainElement(dica)
    expect(frase.textContent).toContain('Uma demanda típica (P50) leva')
  })
  it('descrição do gráfico lê só o texto da frase: a dica fica fora do aria-describedby (K-833)', async () => {
    const q = dados(248.5, 247.1, 0.56) as unknown as { dados: Record<string, unknown> }
    q.dados.criterios = { serie: [], janela: [] }
    ;(q.dados.segmentos as { serie: unknown[] }[])[0]!.serie = [
      { mes: '2026-01', cliente: 10, time: 9 },
    ]
    const { container } = renderizarCartao(
      <CartaoEI nivel="FL1" q={q as never} periodo={{} as never} />,
    )
    const frase = await screen.findByTestId('leitura-EI-FL1')
    await userEvent.click(await screen.findByRole('button', { name: /Ver evolução mensal/ }))
    const dica = await screen.findByRole('button', { name: 'O que é Tempo típico?' })
    expect(dica).not.toHaveAttribute('aria-hidden')
    const ids = (
      container.querySelector('figure[aria-describedby]')?.getAttribute('aria-describedby') ?? ''
    ).split(' ')
    const lida = ids.map((id) => document.getElementById(id)?.textContent ?? '').join('')
    expect(ids.length).toBe(2)
    expect(lida).toBe(frase.textContent)
    ids.forEach((id) => expect(document.getElementById(id)).not.toContainElement(dica))
  })
  it('singular D=1.0', async () => {
    expect(await texto(10, 9, 10)).toContain('cerca de 1 dia útil,')
  })
  it('D=1.04 arredonda p/ 1,0 singular', async () => {
    expect(await texto(10.04, 9, 10)).toContain('cerca de 1 dia útil,')
  })
  it('D=0 plural', async () => {
    expect(await texto(10, 10, 0)).toContain('cerca de 0 dias úteis,')
  })
  it('Z=0.49 menos de 1; Z=0.5 -> 1 (ou 0?)', async () => {
    expect(await texto(10, 9, 0.49)).toContain('cerca de menos de 1 foi')
  })
  it('Z=0.5', async () => {
    expect(await texto(10, 9, 0.5)).toContain('cerca de 1 foi')
  })
  it('Z=2 concordancia', async () => {
    expect(await texto(10, 9, 2)).toContain('cerca de 2 foram')
  })
  it('acima 50', async () => {
    expect(
      (await texto(10, 3, 70, true)).endsWith(
        'de espera. Acima de 50%, a conversa é sobre fila, não sobre produtividade da equipe.',
      ),
    ).toBe(true)
  })
  it('sem acima', async () => {
    expect(await texto(10, 3, 70, false)).not.toContain('Acima de 50%')
  })
  it('FL1 com amostra pequena: ressalva de indício e sem "Acima de 50%" (UX A1)', async () => {
    const s = await texto(10, 3, 70, true, 'FL1', 'insuficiente', 5)
    expect(s).toContain('Com poucas demandas, leia como indício.')
    expect(s).not.toContain('Acima de 50%')
  })
  it('FL1 com amostra ok e acima de 50%: mantém o trecho e sem ressalva', async () => {
    const s = await texto(10, 3, 70, true, 'FL1', 'ok', 25)
    expect(s).toContain('Acima de 50%')
    expect(s).not.toContain('leia como indício')
  })
  it('FL2 igual', async () => {
    const s = await texto(10, 3, 30, false, 'FL2')
    expect(
      s.startsWith(
        'O cliente espera 10 dias úteis (mediana); o time tem o pedido por 3 dias úteis. 30% do tempo do solicitante acontece fora da nossa gestão.',
      ),
    ).toBe(true)
  })
})
