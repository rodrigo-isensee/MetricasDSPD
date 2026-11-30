import * as contratos from '@metricas-dspd/contratos'
import {
  MOTIVO_ALVOS_NAO_CARREGADOS,
  MOTIVO_CALCULO_NAO_DEFINIDO,
  MOTIVO_ESCALA_NAO_PROJETADA,
  MOTIVO_FLUXOS_PROC_NAO_CARREGADOS,
  MOTIVO_FONTE_REAL_NAO_DEFINIDA,
  MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
  MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL,
  MOTIVO_O22_AGUARDANDO_CARGA,
  MOTIVO_O26_HISTORICO_RESPONSAVEIS,
  MOTIVO_O27_AGUARDANDO_CARGA,
  MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
  MOTIVO_S11_CONVERSAO_SEM_DADO_REAL,
} from '@metricas-dspd/contratos'
import {
  FRASE_SEM_DADO_GENERICA,
  MOTIVOS_COM_FRASE,
  dataEmDiaMesAno,
  fraseDoMotivo,
} from './fraseDoMotivo'

// Texto literal de cada frase (nunca a própria função como oráculo): trocar a frase de uma entrada por outra quebra o teste.
const FRASES_LITERAIS: ReadonlyArray<readonly [string, string, string]> = [
  [
    'FONTE_REAL_NAO_DEFINIDA',
    MOTIVO_FONTE_REAL_NAO_DEFINIDA,
    'Ainda não foi definido de onde vêm os dados desta parte.',
  ],
  [
    'ALVOS_NAO_CARREGADOS',
    MOTIVO_ALVOS_NAO_CARREGADOS,
    'Os prazos combinados por prioridade ainda não foram carregados.',
  ],
  [
    'ESCALA_NAO_PROJETADA',
    MOTIVO_ESCALA_NAO_PROJETADA,
    'Ainda não foi calculada a prioridade (P1 a P5) de cada chamado; por isso esta parte ainda não mostra dados.',
  ],
  [
    'FLUXOS_PROC_NAO_CARREGADOS',
    MOTIVO_FLUXOS_PROC_NAO_CARREGADOS,
    'Os fluxos de problema ainda não foram carregados.',
  ],
  [
    'CALCULO_NAO_DEFINIDO',
    MOTIVO_CALCULO_NAO_DEFINIDO,
    'O cálculo desta métrica ainda não foi definido para o Acelerato.',
  ],
  [
    'O8_POR_TAMANHO',
    MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
    'Aguardando a régua de tamanho aprovada: nenhum card tem tamanho pela régua do time.',
  ],
  [
    'O27_AGUARDANDO_CARGA',
    MOTIVO_O27_AGUARDANDO_CARGA,
    'Aguardando a carga do campo Causa Raiz dos bugs do BusinessMap.',
  ],
  [
    'O12_RESPONSABILIDADE',
    MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
    'Ainda não há cards vencidos com o campo "Responsabilidade do Atraso" preenchido. Esta parte começa a ser contada em 16/11/2026.',
  ],
  [
    'O22_AGUARDANDO_CARGA',
    MOTIVO_O22_AGUARDANDO_CARGA,
    'O histórico de quando cada card foi mexido pela primeira vez ainda não foi carregado. Esta parte aparece assim que ele chegar.',
  ],
  [
    'O17_CAUSA_RAIZ',
    MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL,
    'A causa raiz do incidente é registrada em texto livre no Acelerato e por isso não é contada.',
  ],
  [
    'O26_HISTORICO_RESPONSAVEIS',
    MOTIVO_O26_HISTORICO_RESPONSAVEIS,
    'Ainda sem dado real: o histórico de atendimento começou em 18/11/2026 e precisa de 12 semanas para a janela ficar completa. A métrica passa a mostrar dado real em 10/02/2027.',
  ],
  [
    'S11_CONVERSAO',
    MOTIVO_S11_CONVERSAO_SEM_DADO_REAL,
    'Aguardando o vínculo do chamado com o Registro de Problema.',
  ],
]

// Exports MOTIVO_ string do contrato que NÃO são motivo de "sem dado real" (categorias de bloqueio/escalação e um export
// obsoleto sem uso). MOTIVO_ORIGEM_MOCK também sai pelo filtro de tipo (typeof valor === 'string'), pois é um objeto
// (mapa por métrica), não um motivo. Qualquer outro MOTIVO_ novo no contrato sem frase faz o teste abaixo falhar.
const FORA_DO_MAPA = new Set(['MOTIVO_NAO_CLASSIFICADO', 'MOTIVO_OUTRO', 'MOTIVO_AGUARDANDO_CAMPO'])

describe('cobertura do contrato (K-628)', () => {
  const motivosDoContrato: Array<[string, string]> = []
  for (const [nome, valor] of Object.entries(contratos)) {
    if (nome.startsWith('MOTIVO_') && typeof valor === 'string' && !FORA_DO_MAPA.has(nome)) {
      motivosDoContrato.push([nome, valor])
    }
  }
  it('o contrato exporta motivos (a leitura do pacote não veio vazia)', () => {
    expect(motivosDoContrato.length).toBeGreaterThanOrEqual(12)
  })
  it.each(motivosDoContrato)('%s tem frase própria no mapa', (_nome, motivo) => {
    expect(MOTIVOS_COM_FRASE.has(motivo)).toBe(true)
  })
})

describe('fraseDoMotivo (K-515)', () => {
  it.each(FRASES_LITERAIS)('%s mostra o texto literal esperado', (_nome, motivo, frase) => {
    expect(fraseDoMotivo(motivo)).toBe(frase)
  })
  it('a frase genérica tem o texto literal esperado', () => {
    expect(FRASE_SEM_DADO_GENERICA).toBe('Ainda não foi definido de onde vêm os dados desta parte.')
  })
  it('motivo fora do mapa vira a frase genérica, nunca o texto cru', () => {
    expect(fraseDoMotivo('rode o ac:ref-sync')).toBe(FRASE_SEM_DADO_GENERICA)
  })
  it('motivo com nome de propriedade de objeto vira a frase genérica, nunca função', () => {
    for (const m of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(fraseDoMotivo(m)).toBe(FRASE_SEM_DADO_GENERICA)
    }
  })
  it('o motivo O22 aguardando a carga tem a frase própria', () => {
    expect(fraseDoMotivo(contratos.MOTIVO_O22_AGUARDANDO_CARGA)).toBe(
      'O histórico de quando cada card foi mexido pela primeira vez ainda não foi carregado. Esta parte aparece assim que ele chegar.',
    )
  })
  it('todo MOTIVO_ de "sem dado" exportado do contrato tem frase própria', () => {
    // Fora: rótulos de categoria (não classificado, Outro) o motivo que já é a frase genérica e o export obsoleto AGUARDANDO_CAMPO.
    const rotulos = new Set<string>([
      contratos.MOTIVO_NAO_CLASSIFICADO,
      contratos.MOTIVO_OUTRO,
      contratos.MOTIVO_FONTE_REAL_NAO_DEFINIDA,
    ])
    const motivos = Object.entries(contratos).filter(
      ([k, v]) =>
        k.startsWith('MOTIVO_') &&
        k !== 'MOTIVO_AGUARDANDO_CAMPO' &&
        typeof v === 'string' &&
        !rotulos.has(v),
    ) as [string, string][]
    expect(motivos.length).toBeGreaterThan(10)
    for (const [nome, v] of motivos) {
      expect(fraseDoMotivo(v), nome).not.toBe(FRASE_SEM_DADO_GENERICA)
    }
  })
})

describe('dataEmDiaMesAno (O12)', () => {
  it.each([
    ['2026-11-16', '16/11/2026'],
    ['2026-11-16T00:00:00.000Z', '16/11/2026'],
    ['16/11/2026', '16/11/2026'],
    ['2028-02-29', '29/02/2028'],
    ['2026-12-31', '31/12/2026'],
  ])('%s vira %s', (entrada, saida) => {
    expect(dataEmDiaMesAno(entrada)).toBe(saida)
  })

  it.each([
    ['2026-13-45'],
    ['2026-13-01'],
    ['2026-00-10'],
    ['2026-04-31'],
    ['2026-02-29'],
    ['2026-11-00'],
    ['2026-13-45T00:00:00.000Z'],
  ])('data inválida %s volta como veio', (entrada) => {
    expect(dataEmDiaMesAno(entrada)).toBe(entrada)
  })

  it('29/02 de ano bissexto é válido e de ano comum não', () => {
    expect(dataEmDiaMesAno('2024-02-29')).toBe('29/02/2024')
    expect(dataEmDiaMesAno('2026-02-29')).toBe('2026-02-29')
  })

  it('texto com sufixo depois da data não é convertido (âncora)', () => {
    expect(dataEmDiaMesAno('2026-11-16 e mais texto')).toBe('2026-11-16 e mais texto')
    expect(dataEmDiaMesAno('2026-11-161')).toBe('2026-11-161')
    expect(dataEmDiaMesAno('x2026-11-16')).toBe('x2026-11-16')
  })
})
