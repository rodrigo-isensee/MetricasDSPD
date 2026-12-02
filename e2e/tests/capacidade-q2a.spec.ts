import type { APIResponse, Locator, Page, Route } from '@playwright/test'
import { test, expect, rodarAxe } from '../fixtures/base'
import { TETO_PAINEL_PRONTO_MS } from '../pages/PainelPage'

// 119 Q2a: E2E da aba Capacidade (/tatico/capacidade) em modo mock. Sem CSV (é a Q2b).
// Limite do modo mock: a fonte da aba devolve sempre a mesma fixture, então trocar mês ou equipe muda a URL e os campos, nunca os números;
// e `?mock=` não alcança esta aba (ela busca fora da camada de métricas). Erro e carregando vêm de bloquear ou segurar o chunk com o mock
// (achado pelo conteúdo, não pelo nome do arquivo: `interceptarChunkDoMock`); o estado vazio só nasce de opções do fluxo sem mês e fica nos testes de componente.
test.use({ viewport: { width: 1280, height: 800 } })

const ROTA = '/tatico/capacidade'
const ABA_EXECUTIVA = 'Visão executiva'
const ABA_PLACAR = 'Placar esforço × resultado'
const ABA_CRUZAMENTOS = 'Cruzamentos e análise'
// O chunk do pacote mock é o único JS do build que traz, juntos, os nomes exportados `gerarCapacidadeMock` e `gerarBaseBusinessMap`
// (o chunk da rota só usa o primeiro). O nome do arquivo (`dist-<hash>.js`) vem da pasta do pacote e muda: não serve de chave.
const MARCAS_DO_MOCK = ['gerarCapacidadeMock', 'gerarBaseBusinessMap']

/** Intercepta os JS do build; `tratar` decide só o chunk do mock, os demais seguem como vieram. Devolve o contador de chamadas ao mock. */
async function interceptarChunkDoMock(
  page: Page,
  tratar: (r: Route, resp: APIResponse) => Promise<void>,
): Promise<{ chamadas: () => number }> {
  let chamadas = 0
  await page.route(/\/assets\/[^/]*\.js(\?.*)?$/, async (r) => {
    const resp = await r.fetch()
    const corpo = await resp.text()
    if (MARCAS_DO_MOCK.every((m) => corpo.includes(m))) {
      chamadas += 1
      await tratar(r, resp)
    } else {
      await r.fulfill({ response: resp, body: corpo })
    }
  })
  return { chamadas: () => chamadas }
}

async function abrir(page: Page, caminho = ROTA, pronto = 'cartoes-topo') {
  await page.goto(caminho)
  await expect(page.getByTestId(pronto)).toBeVisible({ timeout: TETO_PAINEL_PRONTO_MS })
}

const seletorMes = (page: Page) => page.getByRole('combobox', { name: 'Período (mês)' })
const seletorEquipe = (page: Page) => page.getByRole('combobox', { name: 'Equipe' })

async function valoresDasOpcoes(select: Locator): Promise<string[]> {
  return select.evaluate((el) => Array.from((el as HTMLSelectElement).options).map((o) => o.value))
}

test('Q2a-01 as três abas: padrão na Visão executiva, troca por clique e por seta, ?visao= na URL', async ({
  page,
}) => {
  await abrir(page)
  const lista = page.getByRole('tablist', { name: 'Visões da capacidade' })
  await expect(lista.getByRole('tab')).toHaveText([ABA_EXECUTIVA, ABA_PLACAR, ABA_CRUZAMENTOS])
  await expect(page.getByRole('tab', { name: ABA_EXECUTIVA })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName(ABA_EXECUTIVA)
  expect(new URL(page.url()).searchParams.has('visao')).toBe(false)

  await page.getByRole('tab', { name: ABA_PLACAR }).click()
  await expect(page.getByTestId('placar-capacidade')).toBeVisible()
  await expect(page).toHaveURL(/[?&]visao=placar(&|$)/)

  await page.getByRole('tab', { name: ABA_CRUZAMENTOS }).click()
  await expect(page.getByTestId('cruzamentos-capacidade')).toBeVisible()
  await expect(page).toHaveURL(/[?&]visao=cruzamentos(&|$)/)

  // Só teclado: a seta leva a Visão executiva de volta e tira o parâmetro da URL.
  await page.getByRole('tab', { name: ABA_CRUZAMENTOS }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: ABA_EXECUTIVA })).toBeFocused()
  await expect(page.getByRole('tab', { name: ABA_EXECUTIVA })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(page.getByTestId('cartoes-topo')).toBeVisible()
  expect(new URL(page.url()).searchParams.has('visao')).toBe(false)
})

test('Q2a-02 ?visao= abre direto na aba pedida; valor desconhecido cai na Visão executiva', async ({
  page,
}) => {
  await abrir(page, `${ROTA}?visao=placar`, 'placar-capacidade')
  await expect(page.getByRole('tab', { name: ABA_PLACAR })).toHaveAttribute('aria-selected', 'true')

  await abrir(page, `${ROTA}?visao=cruzamentos`, 'cruzamentos-capacidade')
  await expect(page.getByRole('tab', { name: ABA_CRUZAMENTOS })).toHaveAttribute(
    'aria-selected',
    'true',
  )

  await abrir(page, `${ROTA}?visao=xyz`)
  await expect(page.getByRole('tab', { name: ABA_EXECUTIVA })).toHaveAttribute(
    'aria-selected',
    'true',
  )
})

test('Q2a-03 filtros de mês e de equipe: uma equipe por vez, valor na URL, fora da lista cai no padrão, Restaurar limpa', async ({
  page,
}) => {
  await abrir(page)
  const mes = seletorMes(page)
  const equipe = seletorEquipe(page)

  const meses = await valoresDasOpcoes(mes)
  expect(meses.length, 'o mock oferece ao menos 2 meses').toBeGreaterThanOrEqual(2)
  expect(meses, 'do mais novo ao mais antigo').toEqual([...meses].sort().reverse())
  await expect(mes).toHaveValue(meses[0]!)

  const equipes = await valoresDasOpcoes(equipe)
  expect(equipes[0], '"Todas as equipes" vem primeiro').toBe('todas')
  expect(equipes.length, 'o mock oferece ao menos uma equipe').toBeGreaterThanOrEqual(2)
  await expect(equipe).toHaveValue('todas')
  expect(await equipe.getAttribute('multiple'), 'uma equipe por vez, nunca lado a lado').toBeNull()
  await expect(equipe.locator('option').first()).toHaveText('Todas as equipes')

  const maisAntigo = meses[meses.length - 1]!
  await mes.selectOption(maisAntigo)
  await expect(page).toHaveURL(new RegExp(`[?&]mes=${maisAntigo}(&|$)`))
  await equipe.selectOption(equipes[1]!)
  await expect(page).toHaveURL(new RegExp(`[?&]equipe=${equipes[1]}(&|$)`))
  await expect(mes).toHaveValue(maisAntigo)
  await expect(equipe).toHaveValue(equipes[1]!)
  await expect(page.getByTestId('cartoes-topo')).toBeVisible()

  await page.getByRole('button', { name: 'Restaurar filtros' }).click()
  await expect(mes).toHaveValue(meses[0]!)
  await expect(equipe).toHaveValue('todas')
  const q = new URL(page.url()).searchParams
  expect(q.has('mes') || q.has('equipe')).toBe(false)

  // Mês ou equipe fora da lista: o mês cai no mais novo e a equipe, em "Todas as equipes".
  await abrir(page, `${ROTA}?mes=1999-01&equipe=nao-existe`)
  await expect(seletorMes(page)).toHaveValue(meses[0]!)
  await expect(seletorEquipe(page)).toHaveValue('todas')
})

test('Q2a-04 tabela por pessoa abre em ordem alfabética; qualquer coluna ordena por escolha de quem lê, com o aviso de que a ordem não mede desempenho', async ({
  page,
}) => {
  await abrir(page)
  const AVISO = 'Ordem escolhida por você; ela não mede desempenho.'
  const tabela = page.getByRole('table', { name: /Capacidade por pessoa, em ordem alfabética/ })
  await expect(tabela).toBeVisible()
  const nomesDaTabela = () =>
    tabela
      .locator('tbody th[scope="row"]')
      .evaluateAll((els) => els.map((el) => (el.childNodes[0]?.textContent ?? '').trim()))
  const nomes = await nomesDaTabela()
  expect(nomes.length, 'o mock traz pessoas na tabela').toBeGreaterThanOrEqual(3)
  expect(nomes.every((n) => n.length > 0)).toBe(true)
  expect(nomes).toEqual([...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')))
  // Aberta na ordem padrão: sem aviso de ordem e todas as 8 colunas ordenáveis, por botão no cabeçalho.
  await expect(page.getByText(AVISO, { exact: true })).toHaveCount(0)
  await expect(tabela.getByRole('columnheader')).toHaveCount(8)
  await expect(tabela.getByRole('columnheader').getByRole('button')).toHaveCount(8)
  // Ordenar por uma coluna numérica é escolha de quem lê: aparece o aviso e a coluna fica com aria-sort.
  await tabela.getByRole('button', { name: 'Ordenar por Apontadas' }).click()
  // A legenda deixa de afirmar a ordem alfabética e passa a dizer a ordem escolhida.
  const ordenada = page.getByRole('table', {
    name: /Capacidade por pessoa, ordenada por Apontadas, crescente/,
  })
  await expect(ordenada).toBeVisible()
  await expect(page.getByText(AVISO, { exact: true })).toBeVisible()
  await expect(ordenada.getByRole('columnheader', { name: 'Apontadas' })).toHaveAttribute(
    'aria-sort',
    'ascending',
  )
  // Voltar à ordem padrão tira o aviso e restaura a ordem alfabética.
  await page.getByRole('button', { name: /voltar à ordem padrão/i }).click()
  await expect(page.getByText(AVISO, { exact: true })).toHaveCount(0)
  expect(await nomesDaTabela()).toEqual(nomes)
})

test('Q2a-05 erro: o chunk com o mock falha, a aba mostra o erro com "Tentar de novo" e o resto da página fica', async ({
  page,
}) => {
  const mock = await interceptarChunkDoMock(page, (r) => r.abort())
  await page.goto(ROTA)
  const erro = page.getByTestId('erro-capacidade')
  await expect(erro).toBeVisible({ timeout: TETO_PAINEL_PRONTO_MS })
  await expect(erro).toHaveAttribute('role', 'alert')
  await expect(erro).toContainText('Não foi possível carregar a capacidade')
  await expect(erro.getByRole('button', { name: 'Tentar de novo' })).toBeVisible()
  await expect(page.getByTestId('cartoes-topo')).toHaveCount(0)
  // O cabeçalho, o seletor de visão do Tático e os filtros seguem na tela.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByTestId('seletor-visao-tatico')).toBeVisible()
  const r = await rodarAxe(page)
  expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
  // Prova de que o chunk do mock foi mesmo barrado (renomear marca ou chunk derruba aqui, não por tempo).
  await expect
    .poll(() => mock.chamadas(), {
      message: 'o chunk do mock foi pedido e barrado ao menos uma vez',
    })
    .toBeGreaterThanOrEqual(1)
  // Com a falha mantida, tentar de novo pede o chunk outra vez, falha de novo e o erro volta, sem travar.
  const antes = mock.chamadas()
  await erro.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect
    .poll(() => mock.chamadas(), { message: 'Tentar de novo refaz o pedido ao chunk do mock' })
    .toBeGreaterThan(antes)
  await expect(erro).toBeVisible()
})

test('Q2a-06 carregando: esqueleto anunciado enquanto o mock não chega e conteúdo depois', async ({
  page,
}) => {
  let liberar: () => void = () => undefined
  const segurado = new Promise<void>((resolve) => {
    liberar = resolve
  })
  const mock = await interceptarChunkDoMock(page, async (r, resp) => {
    await segurado
    await r.fulfill({ response: resp })
  })
  await page.goto(ROTA)
  await expect(page.getByTestId('estado-carregando-CAP')).toBeVisible({
    timeout: TETO_PAINEL_PRONTO_MS,
  })
  await expect(page.getByTestId('anuncio-capacidade')).toHaveText('Carregando a capacidade.')
  await expect(page.getByTestId('cartoes-topo')).toHaveCount(0)
  // O contador sobe depois de ler o corpo do chunk, então espera-se (sem tempo fixo) o chunk do mock chegar à retenção.
  await expect
    .poll(() => mock.chamadas(), { message: 'o chunk do mock foi pedido e está seguro' })
    .toBeGreaterThanOrEqual(1)
  await expect(page.getByTestId('estado-carregando-CAP')).toBeVisible()
  liberar()
  await expect(page.getByTestId('cartoes-topo')).toBeVisible({ timeout: TETO_PAINEL_PRONTO_MS })
  await expect(page.getByTestId('estado-carregando-CAP')).toHaveCount(0)
  await expect(page.getByTestId('anuncio-capacidade')).toHaveText('')
})

test('Q2a-07 "sem dado ainda" não traz número: o custo por entrega e o que o DTO não tem', async ({
  page,
}) => {
  await abrir(page)
  const transversais = page.getByTestId('transversais')
  const custo = transversais.locator('dt', { hasText: 'Custo por entrega' })
  await expect(custo).toBeVisible()
  await expect(custo.locator('xpath=following-sibling::dd')).toHaveText('sem dado ainda')
  // Nenhum valor "sem dado ainda" da aba aparece junto de algarismo.
  const semDado = page.getByText(/sem dado ainda/i)
  expect(await semDado.count()).toBeGreaterThanOrEqual(1)
  for (const texto of await semDado.allTextContents()) {
    expect(texto.trim(), 'o texto "sem dado ainda" vem sem número').toMatch(/^sem dado ainda\.?$/i)
  }
})

test('Q2a-08 cada gráfico, a barra de distribuição e o placar têm a tabela equivalente', async ({
  page,
}) => {
  await abrir(page)
  const graficos = [
    {
      testid: 'grafico-grupos',
      titulo: 'Distribuição do investimento (%)',
      tabela: 'Participação por grupo, equivalente ao gráfico',
    },
    {
      testid: 'grafico-capacidade',
      titulo: 'Disponibilidade e cobertura de apontamentos (%)',
      tabela: 'Disponibilidade e cobertura por mês, equivalente ao gráfico',
    },
  ]
  for (const g of graficos) {
    const bloco = page.getByTestId(g.testid)
    await expect(bloco.getByRole('img', { name: g.titulo })).toBeVisible()
    // A tabela equivalente fica recolhida (details): abre o Ver como tabela antes de buscá-la.
    await bloco.getByText('Ver como tabela', { exact: true }).click()
    const tabela = bloco.getByRole('table', { name: g.tabela })
    await expect(tabela).toBeVisible()
    expect(
      await tabela.getByTestId('linha-mes').count(),
      `${g.testid}: meses na tabela`,
    ).toBeGreaterThanOrEqual(2)
    expect(await tabela.getByRole('columnheader').count()).toBeGreaterThanOrEqual(2)
  }

  // Distribuição: barra e tabela por categoria, uma faixa por linha com horas.
  const distribuicao = page.getByTestId('distribuicao-capacidade')
  await expect(
    distribuicao.getByRole('img', {
      name: 'Distribuição proporcional das horas apontadas por categoria',
    }),
  ).toBeVisible()
  const faixas = await distribuicao.getByTestId('faixa-categoria').count()
  await distribuicao.getByRole('button', { name: 'Ver como tabela' }).click()
  const tabelaDistribuicao = distribuicao.getByRole('table', {
    name: 'Distribuição por categoria, equivalente à barra',
  })
  await expect(tabelaDistribuicao).toBeVisible()
  const categorias = await tabelaDistribuicao.getByTestId('linha-categoria').count()
  expect(categorias).toBeGreaterThanOrEqual(5)
  expect(faixas).toBe(categorias)

  // Placar: tabela por categoria, na outra aba.
  await page.getByRole('tab', { name: ABA_PLACAR }).click()
  const placar = page.getByRole('table', { name: 'Placar esforço × resultado por categoria' })
  await expect(placar).toBeVisible()
  expect(await placar.getByTestId('linha-placar').count()).toBeGreaterThanOrEqual(5)
})

for (const tema of ['light', 'dark'] as const) {
  test(`Q2a-09 axe WCAG 2.2 AA nas três abas, sem violação crítica ou séria (${tema})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: tema })
    await page.addInitScript(
      (t) => localStorage.setItem('metricas-dspd:tema', t === 'dark' ? 'escuro' : 'claro'),
      tema,
    )
    const abas: [string, string, string][] = [
      [ROTA, 'cartoes-topo', ABA_EXECUTIVA],
      [`${ROTA}?visao=placar`, 'placar-capacidade', ABA_PLACAR],
      [`${ROTA}?visao=cruzamentos`, 'cruzamentos-capacidade', ABA_CRUZAMENTOS],
    ]
    for (const [caminho, pronto, nome] of abas) {
      await abrir(page, caminho, pronto)
      const r = await rodarAxe(page)
      expect(r.bloqueantes, `${nome} (${tema}): ${JSON.stringify(r.bloqueantes)}`).toEqual([])
    }
  })
}
