import { describe, expect, it } from 'vitest'
import {
  MESES_DA_JANELA_REGULARIDADE,
  consultaRegularidadeSchema,
  mesRegularidadeSchema,
  respostaRegularidadeSchema,
  type MesRegularidade,
  type RespostaRegularidade,
} from './index'

// Fixture sintética: pessoas fictícias ("Pessoa 1", "Pessoa 2"), nenhum nome real.
const mes = (o: Partial<MesRegularidade> = {}): MesRegularidade => ({
  mes: '2026-10',
  estado: 'fechado',
  amostraPequena: false,
  diasUteisNaConta: 20,
  sem: 2,
  abaixo: 3,
  completo: 12,
  acima: 3,
  pctCompleto: 60,
  diasForaDaConta: 1,
  diasForaDosUteisComApontamento: 0,
  ...o,
})
const meses = (): MesRegularidade[] =>
  Array.from({ length: MESES_DA_JANELA_REGULARIDADE }, (_, i) => {
    const t = 2025 * 12 + 10 + i // 2025-11 a 2026-11
    return mes({
      mes: `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`,
      estado: i === MESES_DA_JANELA_REGULARIDADE - 1 ? 'em-andamento' : 'fechado',
    })
  })
const resposta = (): RespostaRegularidade => ({
  versaoContrato: 1,
  dominio: 'businessmap',
  janela: { de: '2025-11', ate: '2026-11' },
  frescor: { selo: 'atual', ultimaColetaOk: '2026-11-25T06:00:00-03:00' },
  nomesReais: false,
  criterios: [{ id: 'regularidade-x', data: '2026-11-25', descricao: 'Regularidade' }],
  pessoas: [
    { pessoaRef: 'p1', rotulo: 'Pessoa 1', meses: meses() },
    { pessoaRef: 'p2', rotulo: 'Pessoa 2', meses: meses() },
  ],
})

describe('contrato da regularidade (R10-2, AB-R3)', () => {
  it('aceita a resposta válida', () => {
    expect(respostaRegularidadeSchema.safeParse(resposta()).success).toBe(true)
  })
  it.each([
    'media',
    'meta',
    'posicao',
    'faixa',
    'segundos',
    'subgrupo',
    'ausencia',
    'diasAusencia',
    'horas',
    'ordem',
    'pct',
    'comentario',
  ])('AB-R3: a chave extra %s no mês, na pessoa ou na raiz quebra o parse estrito', (chave) => {
    const m = resposta()
    ;(m.pessoas[0]!.meses[0] as Record<string, unknown>)[chave] = 1
    expect(respostaRegularidadeSchema.safeParse(m).success).toBe(false)
    const p = resposta()
    ;(p.pessoas[0] as Record<string, unknown>)[chave] = 1
    expect(respostaRegularidadeSchema.safeParse(p).success).toBe(false)
    expect(respostaRegularidadeSchema.safeParse({ ...resposta(), [chave]: 1 }).success).toBe(false)
  })
  it('nenhuma chave do contrato leva "ausencia" no nome (A2) nem segue o vocabulário de horas ou de comparação', () => {
    const chaves = new Set<string>()
    const percorrer = (v: unknown): void => {
      if (Array.isArray(v)) v.forEach(percorrer)
      else if (typeof v === 'object' && v !== null)
        for (const [k, x] of Object.entries(v)) {
          chaves.add(k)
          percorrer(x)
        }
    }
    percorrer(resposta())
    for (const k of chaves)
      expect(k).not.toMatch(
        /ausencia|segundo|hora|media|mediana|meta|posicao|faixa|ranking|semaforo|^cor$/i,
      )
  })
  it('a consulta é fechada: nenhuma chave vale, nem as da aba', () => {
    expect(consultaRegularidadeSchema.safeParse({}).success).toBe(true)
    for (const k of [
      'de',
      'ate',
      'pessoa',
      'subgrupo',
      'ordem',
      'pagina',
      'limite',
      'offset',
      'cursor',
      'qualquer',
    ])
      expect(consultaRegularidadeSchema.safeParse({ [k]: 'x' }).success, k).toBe(false)
  })
  it('exige a janela de 13 meses e a versão e o domínio fixos', () => {
    const curta = resposta()
    curta.pessoas[0]!.meses = meses().slice(1)
    expect(respostaRegularidadeSchema.safeParse(curta).success).toBe(false)
    expect(respostaRegularidadeSchema.safeParse({ ...resposta(), versaoContrato: 2 }).success).toBe(
      false,
    )
    expect(
      respostaRegularidadeSchema.safeParse({ ...resposta(), dominio: 'acelerato' }).success,
    ).toBe(false)
  })
  it('pessoaRef só no formato p<n>: outra-area e o id do BusinessMap não passam', () => {
    for (const ref of ['outra-area', '1', 'p0', 'p01', 'user-9']) {
      const r = resposta()
      r.pessoas[0]!.pessoaRef = ref
      expect(respostaRegularidadeSchema.safeParse(r).success, ref).toBe(false)
    }
  })
  it('nomesReais falso recusa rótulo que não seja o fixo; verdadeiro aceita o nome', () => {
    const r = resposta()
    r.pessoas[0]!.rotulo = 'Fulana de Tal'
    expect(respostaRegularidadeSchema.safeParse(r).success).toBe(false)
    expect(respostaRegularidadeSchema.safeParse({ ...r, nomesReais: true }).success).toBe(true)
  })
})

describe('conferência dos meses contra a janela (A4)', () => {
  it('janela que não fecha 13 meses entre de e ate é recusada', () => {
    expect(
      respostaRegularidadeSchema.safeParse({
        ...resposta(),
        janela: { de: '2025-11', ate: '2026-10' },
      }).success,
    ).toBe(false)
    expect(
      respostaRegularidadeSchema.safeParse({
        ...resposta(),
        janela: { de: '2025-10', ate: '2026-11' },
      }).success,
    ).toBe(false)
  })
  it('mês fora da sequência, repetido ou fora de ordem é recusado', () => {
    const repetido = resposta()
    repetido.pessoas[0]!.meses[5]!.mes = repetido.pessoas[0]!.meses[4]!.mes
    expect(respostaRegularidadeSchema.safeParse(repetido).success).toBe(false)
    const trocado = resposta()
    const [a, b] = [trocado.pessoas[1]!.meses[2]!, trocado.pessoas[1]!.meses[3]!]
    trocado.pessoas[1]!.meses[2] = b
    trocado.pessoas[1]!.meses[3] = a
    expect(respostaRegularidadeSchema.safeParse(trocado).success).toBe(false)
  })
  it('em-andamento só no último mês', () => {
    const r = resposta()
    r.pessoas[0]!.meses[3]!.estado = 'em-andamento'
    expect(respostaRegularidadeSchema.safeParse(r).success).toBe(false)
    const ultimoFechado = resposta()
    ultimoFechado.pessoas[0]!.meses[12]!.estado = 'fechado'
    expect(respostaRegularidadeSchema.safeParse(ultimoFechado).success).toBe(true)
  })
})

describe('coerência do mês (11a, A2)', () => {
  it('as classes somam os dias úteis na conta', () => {
    expect(mesRegularidadeSchema.safeParse(mes({ sem: 3 })).success).toBe(false)
  })
  it('porcentagem nula só sem dia na conta, e inteira de 0 a 100', () => {
    expect(mesRegularidadeSchema.safeParse(mes({ pctCompleto: null })).success).toBe(false)
    expect(mesRegularidadeSchema.safeParse(mes({ pctCompleto: 60.5 })).success).toBe(false)
    expect(mesRegularidadeSchema.safeParse(mes({ pctCompleto: 101 })).success).toBe(false)
    expect(
      mesRegularidadeSchema.safeParse(
        mes({
          diasUteisNaConta: 0,
          sem: 0,
          abaixo: 0,
          completo: 0,
          acima: 0,
          pctCompleto: null,
          amostraPequena: false,
        }),
      ).success,
    ).toBe(true)
  })
  it('amostra pequena é de 1 a 19 dias na conta', () => {
    const pouco = {
      diasUteisNaConta: 19,
      sem: 1,
      abaixo: 3,
      completo: 12,
      acima: 3,
      pctCompleto: 63,
    }
    expect(mesRegularidadeSchema.safeParse(mes({ ...pouco, amostraPequena: true })).success).toBe(
      true,
    )
    expect(mesRegularidadeSchema.safeParse(mes({ ...pouco, amostraPequena: false })).success).toBe(
      false,
    )
    expect(mesRegularidadeSchema.safeParse(mes({ amostraPequena: true })).success).toBe(false) // 20 dias
  })
  it('mês sem dado não traz contagem', () => {
    const zero = {
      diasUteisNaConta: 0,
      sem: 0,
      abaixo: 0,
      completo: 0,
      acima: 0,
      pctCompleto: null,
      amostraPequena: false,
      diasForaDaConta: 0,
      diasForaDosUteisComApontamento: 0,
    }
    expect(mesRegularidadeSchema.safeParse(mes({ ...zero, estado: 'sem-dado' })).success).toBe(true)
    expect(
      mesRegularidadeSchema.safeParse(mes({ ...zero, estado: 'sem-dado', diasForaDaConta: 1 }))
        .success,
    ).toBe(false)
  })
})
