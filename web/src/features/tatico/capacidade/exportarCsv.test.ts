import type { PessoaCapacidade, RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { describe, expect, it } from 'vitest'
import { montarCsvIndicadores, montarCsvPessoas } from './exportarCsv'
import { PLACAR } from './textos'

type Linhas = RespostaCapacidadeV2['businessmap']['placar']['linhas']
type Totais = RespostaCapacidadeV2['businessmap']['capacidade']['total']

const pessoa = (nome: string, dias = 21, cobertura: number | null = 80.5): PessoaCapacidade => ({
  nome,
  totais: {
    nominal: dias * 31680,
    apontadas: 90000,
    extras: 0,
    ausencia: 0,
    disponivel: dias * 31680,
    disponibilidadePct: 100,
    coberturaPct: cobertura,
    diasNominais: dias,
    amostraPequena: dias < 20,
  },
})

const linhas = [
  {
    categoria: 'saude-tecnologica',
    pct: 30,
    variacaoPp: -3.2,
    movimento: 'queda',
    indicadores: [],
  },
] as unknown as Linhas
const total = { coberturaPct: 70, disponibilidadePct: 90, indisponibilidadePct: null } as Totais

describe('119 F5a: montagem dos CSV da aba Capacidade', () => {
  it('arquivo 1: BOM, ponto e vírgula, variação em p.p. como texto neutralizado e sem pessoa', () => {
    const csv = montarCsvIndicadores(linhas, [], total)
    expect(csv.startsWith('﻿')).toBe(true)
    expect(csv.split('\r\n')[1]).toBe(
      `"BusinessMap";"Saúde tecnológica";"Esforço (horas apontadas)";30%;"'-3,2 p.p.";"em queda";""`,
    )
    expect(csv).toContain('"Cobertura do apontamento";70%')
    expect(csv).toContain('"Indisponibilidade";"sem dado ainda"')
    expect(csv).not.toMatch(/Pessoa|Nome/)
  })

  it('arquivo 1: variação positiva em p.p. também sai entre aspas com apóstrofo', () => {
    const csv = montarCsvIndicadores(
      [{ ...linhas[0], variacaoPp: 1.5 }] as unknown as Linhas,
      [],
      total,
    )
    expect(csv.split('\r\n')[1]).toContain(`;30%;"'+1,5 p.p.";`)
  })

  it.each([
    ['@', '@cmd'],
    ['+', '+1'],
    ['tab', '\tx'],
    ['CR', '\rx'],
  ])('arquivo 2: nome iniciado por %s ganha apóstrofo', (_n, nome) => {
    const csv = montarCsvPessoas([pessoa(nome)])
    expect(csv).toContain(`\r\n"'${nome}";`)
  })

  it('arquivo 2: segue a ordem do DTO, neutraliza fórmula e traz nota, aviso e BOM', () => {
    const csv = montarCsvPessoas([
      pessoa('=SOMA(A1)'),
      pessoa('-3,2', 5),
      pessoa('Ana "A"', 21, null),
    ])
    const l = csv.split('\r\n')
    expect(csv.startsWith('﻿"Não é controle de ponto')).toBe(true)
    expect(l[1]).toContain(';"Aviso de amostra"')
    expect(l[2]).toMatch(/^"'=SOMA\(A1\)";/)
    expect(l[2]).toContain(';80,5%;')
    expect(l[3]).toMatch(/^"'-3,2";.*"Amostra pequena, 5 dias úteis"$/)
    expect(l[4]).toMatch(/^"Ana ""A""";.*;100%;"sem dado";""$/)
    expect(csv).not.toMatch(/R\$|custo/i)
  })

  it('arquivo 1: a Sustentação sai com % e variação do DTO, nunca como "Sem horas"', () => {
    const csv = montarCsvIndicadores(
      [
        { categoria: 'sustentacao', pct: 12, variacaoPp: 2.5, movimento: 'queda', indicadores: [] },
      ] as unknown as Linhas,
      [],
      total,
    )
    expect(csv.split('\r\n')[1]).toBe(
      `"BusinessMap";"Sustentação";"Esforço (horas apontadas)";12%;"'+2,5 p.p.";"em queda";""`,
    )
    expect(csv).not.toContain('Sem horas')
  })

  it('arquivo 1 com indicadores das duas fontes: cada linha tem uma fonte só', () => {
    const dto = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })
    const bm = dto.businessmap
    const csv = montarCsvIndicadores(
      bm.placar.linhas,
      dto.acelerato.indicadores,
      bm.capacidade.total,
    )
    const dados = csv.split('\r\n').slice(1).filter(Boolean)
    const doAcelerato = dados.filter((l) => l.startsWith(`"${PLACAR.fonteAcelerato}";`))
    expect(dto.acelerato.indicadores.length).toBeGreaterThan(0)
    expect(doAcelerato).toHaveLength(dto.acelerato.indicadores.length)
    expect(dados.filter((l) => l.startsWith('"BusinessMap";'))).toHaveLength(
      dados.length - doAcelerato.length,
    )
  })

  it('arquivo 2: cabeçalho de 8 colunas mais o aviso de amostra, sem coluna de custo', () => {
    const cabecalho = montarCsvPessoas([pessoa('Ana')])
      .split('\r\n')[1]!
      .split(';')
    expect(cabecalho).toHaveLength(9)
    expect(cabecalho.at(-1)).toBe('"Aviso de amostra"')
    expect(cabecalho.join(';')).not.toMatch(/custo|R\$/i)
  })
})
