import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteAjustada, FonteFixa, J, JANELA } from '@/features/painel/testes/fonteFixa'

// K-660 (115, E2.30): plurais do T3, T4 e T7, casa decimal do T1 e rótulo com id do T9 (D9, D12, D13).
const cartao = async (c: string) => screen.findByTestId(`metrica-${c}`)
const ok = <T,>(n: number, valor: T) => ({ status: 'ok' as const, n, valor, janela: J })

const nat = (natureza: string, quantidade: number, tempo: number) => ({
  natureza,
  abaixoDe20: true,
  itens: { quantidade, pct: null },
  tempo: { quantidade: tempo, pct: null },
})
const t3 = (itens: number[], tempos: number[]) => ({
  ...COMUM,
  status: 'ok' as const,
  naturezas: ['Produto', 'Habilitador', 'Correção em produção', 'Saúde técnica e de processo'].map(
    (n, i) => nat(n, itens[i] ?? 0, tempos[i] ?? 0),
  ),
})

describe('T3: singular e plural pelo valor exibido (D12)', () => {
  it('itens: 0 e 2 no plural, 1 no singular', async () => {
    renderizarApp('/tatico', new FonteFixa({ T3: t3([0, 1, 2, 1], [5, 5, 5, 5]) }))
    const el = await cartao('T3')
    const lista = await within(el).findByRole('list', { name: 'Divisão por fatia' })
    const li = (n: string) => within(lista).getByText(n, { selector: 'strong' }).parentElement
    expect(li('Produto:')).toHaveTextContent('0 itens')
    expect(li('Habilitador:')).toHaveTextContent(/1 item(?!s)/)
    expect(li('Correção em produção:')).toHaveTextContent('2 itens')
  })

  it('tempo fracionário: 1,3 dia aparece como "1 dia útil", nunca "1 dias úteis"; 0,4 e 2 no plural', async () => {
    renderizarApp('/tatico', new FonteFixa({ T3: t3([9, 9, 9, 9], [1.3, 0.4, 2, 1]) }))
    const el = await cartao('T3')
    await userEvent.click(await within(el).findByRole('radio', { name: 'Tempo de ciclo' }))
    const lista = await within(el).findByRole('list', { name: 'Divisão por fatia' })
    const li = (n: string) => within(lista).getByText(n, { selector: 'strong' }).parentElement
    await waitFor(() => expect(li('Produto:')).toHaveTextContent('1 dia útil de ciclo'))
    expect(li('Produto:')).not.toHaveTextContent('1 dias')
    expect(li('Habilitador:')).toHaveTextContent('0 dias úteis de ciclo')
    expect(li('Correção em produção:')).toHaveTextContent('2 dias úteis de ciclo')
    expect(li('Saúde técnica e de processo:')).toHaveTextContent('1 dia útil de ciclo')
  })
})

const classeT4 =
  (chegada: number, vazao: number) =>
  (r: { classes: { classe: string; estatistica: { valor: Record<string, unknown> } }[] }) => {
    const media = r.classes.find((c) => c.classe === 'Média')
    if (!media) throw new Error('fixture sem a prioridade Média')
    media.estatistica.valor['chegada'] = { min: 0, max: 5, mediana: chegada, media: chegada }
    media.estatistica.valor['vazao'] = { min: 0, max: 5, mediana: vazao, media: vazao }
  }

describe('T4: plural da leitura (D12)', () => {
  it.each([
    [1, 'Média: chega 1 item por semana e sai'],
    [2, 'Média: chegam 2 itens por semana e sai'],
    [0, 'Média: chegam 0 itens por semana e sai'],
    [1.5, 'Média: chegam 1,5 itens por semana e sai'],
  ])('mediana de chegada %s', async (m, texto) => {
    renderizarApp('/tatico', new FonteAjustada({ T4: classeT4(m, 1) }))
    const el = await cartao('T4')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    expect(await within(el).findByTestId('leitura-T4')).toHaveTextContent(texto)
  })

  it('sem a média na resposta: nunca mostra NaN nem inventa número', async () => {
    renderizarApp(
      '/tatico',
      new FonteAjustada({
        T4: (r: {
          classes: { classe: string; estatistica: { valor: Record<string, unknown> } }[]
        }) => {
          const media = r.classes.find((c) => c.classe === 'Média')
          if (!media) throw new Error('fixture sem a prioridade Média')
          media.estatistica.valor['chegada'] = { min: 0, max: 5, mediana: 2 }
          media.estatistica.valor['vazao'] = { min: 0, max: 5, mediana: 1 }
        },
      }),
    )
    const el = await cartao('T4')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    const leitura = await within(el).findByTestId('leitura-T4')
    expect(leitura).toHaveTextContent('média semanal de chegada e saída indisponível')
    expect(leitura).not.toHaveTextContent('NaN')
  })
})

const t7 = (projetosComFrentes: number, frentesEmAndamento: number) => ({
  ...COMUM,
  janelaPercentis: JANELA,
  kpis: { frentesEmAndamento, projetosComFrentes, limiteFrentes: null, acimaDoLimite: null },
  porProjeto: [{ projetoId: 'p1', projeto: 'Alfa', abertas: frentesEmAndamento }],
  idades: [],
  referencia: ok(27, { p50: 10, p85: 30, p95: 50 }),
  histograma: ok(27, { faixas: [{ rotulo: '0-10', min: 0, max: 10, contagem: 27 }] }),
})

describe('T7: plural da leitura e dos números grandes (D12)', () => {
  it('1 projeto com 1 frente: singular', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(1, 1) }))
    const el = await cartao('T7')
    expect(await within(el).findByTestId('leitura-T7')).toHaveTextContent(
      '1 projeto tem frente em andamento (1 aberta).',
    )
    expect(within(el).getByText('frente em andamento')).toBeInTheDocument()
    expect(within(el).getByText('projeto com frentes em andamento')).toBeInTheDocument()
  })
  it('2 projetos com 3 frentes: plural', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(2, 3) }))
    const el = await cartao('T7')
    expect(await within(el).findByTestId('leitura-T7')).toHaveTextContent(
      '2 projetos têm frentes em andamento (3 abertas).',
    )
    expect(within(el).getByText('frentes em andamento')).toBeInTheDocument()
    expect(within(el).getByText('projetos com frentes em andamento')).toBeInTheDocument()
  })
})

describe('T1: uma casa decimal nos blocos do gráfico (D13)', () => {
  it('bloco menor que 1 dia aparece como 0,4, não 0', async () => {
    const blocos = { fila: 0.4, espera: 0.6, execucao: 9, homologacao: 3 }
    const dto = {
      ...COMUM,
      janelaPercentis: JANELA,
      semPrioridade: { n: 0, total: 64 },
      classes: [
        {
          classe: 'Média',
          n: 64,
          estatistica: ok(64, { blocos, total: { p50: 38, p85: 60, p95: 80 }, fracaoFilaPct: 3 }),
        },
      ],
    }
    renderizarApp('/tatico', new FonteFixa({ T1: dto }))
    const el = await cartao('T1')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    await userEvent.click(within(el).getByRole('button', { name: /Ver como tabela/ }))
    const celulas = (await within(el).findAllByRole('cell')).map((c) => c.textContent)
    expect(celulas).toContain('0,4')
    expect(celulas).toContain('0,6')
  })
})

describe('T9: projetos de mesmo título ganham o id no rótulo (D7)', () => {
  const proj = (projetoId: string, projeto: string) => ({
    projetoId,
    projeto,
    totalFrentes: 10,
    originais: 10,
    adicionadas: 0,
    concluidas: 5,
    emAndamento: 3,
    aFazer: 2,
    avancoPct: 50,
    crescimentoEscopoPct: 0,
  })
  it('título repetido mostra o id; título único fica como está', async () => {
    const dto = {
      ...COMUM,
      projetosComEscopoCrescido: 0,
      projetos: [proj('P-0008', 'Portal'), proj('P-0011', 'Portal'), proj('P-0020', 'Unico')],
    }
    renderizarApp('/tatico', new FonteFixa({ T7: t7(1, 1), T9: dto }))
    const el = await cartao('T9')
    expect(await within(el).findByRole('row', { name: /Portal \(P-0008\)/ })).toBeInTheDocument()
    expect(within(el).getByRole('row', { name: /Portal \(P-0011\)/ })).toBeInTheDocument()
    expect(within(el).getByRole('row', { name: /Unico/ })).not.toHaveTextContent('P-0020')
  })
})

describe('K-858: o mesmo rótulo no T7 e no T9 (decisão 19:08)', () => {
  it('título repetido só no T9 mostra o setor também no T7', async () => {
    const proj = (projetoId: string, setor: string) => ({
      projetoId,
      projeto: 'Portal',
      setores: [setor],
      totalFrentes: 10,
      originais: 10,
      adicionadas: 0,
      concluidas: 5,
      emAndamento: 3,
      aFazer: 2,
      avancoPct: 50,
      crescimentoEscopoPct: 0,
    })
    const t9 = {
      ...COMUM,
      projetosComEscopoCrescido: 0,
      projetos: [proj('p1', 'Plataformas'), proj('p2', 'Ciência de Dados')],
    }
    const t7dto = {
      ...t7(1, 1),
      porProjeto: [{ projetoId: 'p1', projeto: 'Portal', setores: ['Plataformas'], abertas: 1 }],
    }
    renderizarApp('/tatico', new FonteFixa({ T7: t7dto, T9: t9 }))
    const el7 = await cartao('T7')
    await userEvent.click(await within(el7).findByRole('button', { name: /Ver como tabela/ }))
    expect((await within(el7).findAllByText('Portal (Plataformas)')).length).toBeGreaterThan(0)
    const el9 = await cartao('T9')
    expect(
      await within(el9).findByRole('row', { name: /Portal \(Plataformas\)/ }),
    ).toBeInTheDocument()
  })

  it('dois setores no mesmo projeto: texto completo na tabela do T7, na linha e na leitura do T9 (A3 e A4)', async () => {
    const setores = ['Plataformas', 'Ciência de Dados']
    const proj = (projetoId: string, setoresDoProjeto: string[]) => ({
      projetoId,
      projeto: 'Portal do Cliente',
      setores: setoresDoProjeto,
      totalFrentes: 10,
      originais: 10,
      adicionadas: 0,
      concluidas: 5,
      emAndamento: 3,
      aFazer: 2,
      avancoPct: 50,
      crescimentoEscopoPct: 0,
    })
    const t9 = {
      ...COMUM,
      projetosComEscopoCrescido: 0,
      projetos: [proj('p1', setores), proj('p2', ['Infraestrutura'])],
    }
    const t7dto = {
      ...t7(2, 2),
      porProjeto: [
        { projetoId: 'p1', projeto: 'Portal do Cliente', setores, abertas: 1 },
        { projetoId: 'p2', projeto: 'Portal do Cliente', setores: ['Infraestrutura'], abertas: 1 },
      ],
    }
    renderizarApp('/tatico', new FonteFixa({ T7: t7dto, T9: t9 }))
    const completo = 'Portal do Cliente (Plataformas, Ciência de Dados)'
    const el7 = await cartao('T7')
    await userEvent.click(await within(el7).findByRole('button', { name: /Ver como tabela/ }))
    expect((await within(el7).findAllByText(completo)).length).toBeGreaterThan(0)
    const el9 = await cartao('T9')
    expect(
      await within(el9).findByRole('row', { name: new RegExp(completo.replace(/[()]/g, '\\$&')) }),
    ).toBeInTheDocument()
    expect(await within(el9).findByTestId('leitura-T9')).toHaveTextContent(
      `O projeto ${completo} tem`,
    )
  })
})
