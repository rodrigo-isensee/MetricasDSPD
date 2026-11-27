import { describe, expect, it } from 'vitest'
import { destinoComRecorte, destinoDoCartao } from './destinoCartao'

describe('destinoDoCartao', () => {
  it('a visão vem da tabela hash -> visão', () => {
    expect(destinoDoCartao({ painel: 'operacional', id: 'o2' })).toBe(
      '/operacional?cadencia=diaria#o2',
    )
    expect(destinoDoCartao({ painel: 'operacional', id: 'o3' })).toBe(
      '/operacional?cadencia=semanal#o3',
    )
    expect(destinoDoCartao({ painel: 'operacional', id: 'o5' })).toBe(
      '/operacional?cadencia=semanal#o5',
    )
  })
  it('a sustentação vive no Operacional', () => {
    expect(destinoDoCartao({ painel: 'sustentacao', id: 's2' })).toBe(
      '/operacional?cadencia=sustentacao#s2',
    )
  })
  it('os outros painéis têm rota própria', () => {
    expect(destinoDoCartao({ painel: 'tatico', id: 't1' })).toBe('/tatico#t1')
  })
})

describe('destinoComRecorte (K-687)', () => {
  it('Operacional para outra visão do Operacional: leva a busca inteira, com a visão do destino', () => {
    expect(
      destinoComRecorte(
        { painel: 'operacional', id: 'o19' },
        '?cadencia=diaria&setor=plataformas&mock=erro',
        'operacional',
      ),
    ).toBe('/operacional?cadencia=semanal&setor=plataformas#o19')
  })
  it('Operacional para a Sustentação: os dois conjuntos de filtros seguem', () => {
    expect(
      destinoComRecorte(
        { painel: 'sustentacao', id: 's2' },
        '?cadencia=semanal&setor=plataformas&sust_equipe=3',
        'operacional',
      ),
    ).toBe('/operacional?cadencia=sustentacao&setor=plataformas&sust_equipe=3#s2')
  })
  it('para o Tático: só os filtros do fluxo, sem parâmetros de cartão', () => {
    expect(
      destinoComRecorte(
        { painel: 'tatico', id: 't10' },
        '?cadencia=diaria&setor=plataformas&tipo=melhoria&periodo=4s&o3=tabela',
        'operacional',
      ),
    ).toBe('/tatico?setor=plataformas&tipo=melhoria&periodo=4s#t10')
  })
  it('para o Estratégico: fica de fora o que ele não oferece (equipe, tipo, período de 4 semanas)', () => {
    expect(
      destinoComRecorte(
        { painel: 'estrategico', id: 'e5' },
        '?setor=plataformas&equipe=analytics&tipo=melhoria&periodo=4s',
        'tatico',
      ),
    ).toBe('/estrategico?setor=plataformas#e5')
    expect(
      destinoComRecorte({ painel: 'estrategico', id: 'e5' }, '?sistema=1&periodo=6m', 'tatico'),
    ).toBe('/estrategico?sistema=1&periodo=6m#e5')
  })
  it('sem filtros, o endereço é o de sempre', () => {
    expect(destinoComRecorte({ painel: 'tatico', id: 't1' }, '', 'operacional')).toBe('/tatico#t1')
  })
  it('mesmo painel fora do Operacional: a busca inteira segue, menos o mock', () => {
    expect(
      destinoComRecorte(
        { painel: 'tatico', id: 't10' },
        '?mock=erro&setor=plataformas&t3=tabela',
        'tatico',
      ),
    ).toBe('/tatico?setor=plataformas&t3=tabela#t10')
  })
  it('para a Sustentação vindo de outro painel: vale o que o Operacional oferece', () => {
    expect(
      destinoComRecorte(
        { painel: 'sustentacao', id: 's2' },
        '?setor=plataformas&tipo=melhoria&periodo=4s',
        'tatico',
      ),
    ).toBe('/operacional?cadencia=sustentacao&setor=plataformas&tipo=melhoria&periodo=4s#s2')
  })
  it('período personalizado: fica onde o painel aceita e sai onde não aceita', () => {
    const busca = '?periodo=custom&de=2026-01-01&ate=2026-03-31'
    expect(destinoComRecorte({ painel: 'tatico', id: 't1' }, busca, 'operacional')).toBe(
      '/tatico?periodo=custom&de=2026-01-01&ate=2026-03-31#t1',
    )
    expect(destinoComRecorte({ painel: 'estrategico', id: 'e5' }, busca, 'operacional')).toBe(
      '/estrategico#e5',
    )
  })
  it('cartão sem id: o endereço não leva hash', () => {
    expect(
      destinoComRecorte({ painel: 'tatico', id: '' }, '?setor=plataformas', 'operacional'),
    ).toBe('/tatico?setor=plataformas')
  })
})
