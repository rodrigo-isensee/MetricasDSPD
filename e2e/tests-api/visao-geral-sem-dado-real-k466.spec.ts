import { test, expect, rodarAxe } from '../fixtures/base'
import { ROTAS } from '../fixtures/constantes'
import { completarReferencia } from '../fixtures/referencia-completa'

// K-466 (pedido 112, E2.27): a Visão geral com partes sem dado real (`semDadoReal`) nunca traz número nelas, diz o motivo em frase de quem
// usa o painel, não estoura a largura e passa no axe. A resposta da API é simulada por page.route (a massa do E2E não traz `semDadoReal`).
// A frase abaixo repete a de web/src/features/visao-geral/textos.ts (fraseDoMotivo): o projeto do e2e não importa do web (alias `@/` e
// pacote contratos fora do seu tsconfig); se a frase mudar lá, mude aqui.
// Roda contra a SPA em VITE_FONTE=api e o stub do back (E2E_API_URL); o QA roda, não o front.
const MOTIVO_ESCALA =
  'escala da prioridade dos chamados não projetada (dim_chamado.escala_p); o dono roda o ac:reprojetar-escala'
const FRASE_ESCALA =
  'A escala de prioridade (P1 a P5) dos chamados ainda não está disponível; por isso este indicador não é calculado por prioridade.'
const INTERVALO = { inicio: '2026-07-18', fim: '2026-10-09' }
const JANELA = { ...INTERVALO, unidade: 'semanas', quantidade: 12 }

const indicador = (metrica: string, codigo: string, valor: number, de: number) => ({
  metrica,
  codigo,
  valor,
  de,
  base: { n: 30, unidade: 'itens' },
  status: 'dentro',
  amostra: null,
})

const VISAO_GERAL = {
  dataCorte: '2026-10-09',
  recortes: { fluxo: INTERVALO, estrategico: INTERVALO, sustentacao: INTERVALO },
  alertas: [],
  niveis: [
    {
      nivel: 'operacional',
      fonte: 'BusinessMap',
      status: 'dentro',
      indicadores: [indicador('O2', 'O2', 1, 30)],
    },
    {
      nivel: 'tatico',
      fonte: 'BusinessMap',
      status: 'dentro',
      indicadores: [indicador('T2', 'T2', 0, 4)],
    },
    {
      nivel: 'sustentacao',
      fonte: 'Acelerato',
      status: 'dentro',
      indicadores: [indicador('S2', 'S2', 0, 4)],
    },
  ],
  semDadoReal: [
    { parte: 'estrategico', motivo: 'Fonte do Estratégico ainda não definida' },
    { parte: 'S1', motivo: MOTIVO_ESCALA },
    { parte: 'FL2', motivo: 'Espera do Tático sem fonte' },
    { parte: 'FL3', motivo: 'Espera do Estratégico sem fonte' },
  ],
  esperaInvisivel: [
    {
      nivel: 'FL1',
      fonte: 'BusinessMap',
      unidade: 'dias-uteis',
      segmentos: [
        {
          chave: 'demanda',
          rotulo: 'Demanda',
          estatistica: {
            status: 'ok',
            n: 30,
            janela: JANELA,
            valor: { cliente: 10, time: 4, indicePct: 60, acimaDe50: true },
          },
        },
      ],
    },
    {
      nivel: 'SUST',
      fonte: 'Acelerato',
      unidade: 'horas-uteis',
      segmentos: [
        {
          chave: 'p2',
          rotulo: 'P2',
          estatistica: { status: 'insuficiente', n: 5, minimo: 20, janela: JANELA },
        },
      ],
    },
  ],
}

const VIEWPORTS = [
  { nome: '1280x800', width: 1280, height: 800 },
  { nome: '375x667', width: 375, height: 667 },
] as const

for (const v of VIEWPORTS) {
  test.describe(`K-466 Visão geral com semDadoReal em ${v.nome}`, () => {
    test.use({ viewport: { width: v.width, height: v.height } })

    test(`partes sem dado real com aviso e motivo traduzido, sem número, sem rolagem horizontal e sem violação do axe (${v.nome})`, async ({
      painel,
      page,
    }) => {
      await completarReferencia(page)
      await page.route(/\/api\/v1\/metricas\/VISAO_GERAL(\?.*)?$/, (r) =>
        r.fulfill({ json: VISAO_GERAL }),
      )
      await painel.ir(ROTAS.visaoGeral)
      await expect(page.getByTestId('nivel-estrategico')).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })

      // Nível inteiro sem dado: aviso e motivo, nenhuma lista de indicadores.
      const estrategico = page.getByTestId('nivel-estrategico')
      await expect(estrategico.getByText('Sem dado real')).toBeVisible()
      await expect(estrategico.getByRole('list')).toHaveCount(0)

      // S1: item da lista do cartão Sustentação, com o nome do indicador e a frase (nunca o texto técnico).
      const s1 = page.getByTestId('nivel-sustentacao').getByTestId('s1-sem-dado')
      await expect(s1).toContainText('Primeiro atendimento e restauração')
      await expect(page.getByTestId('motivo-sem-dado-real-VG-S1')).toHaveText(
        `Motivo: ${FRASE_ESCALA}`,
      )
      await expect(page.locator('body')).not.toContainText(/escala_p|ac:reprojetar/)

      // Esperas sem dado real: aviso, sem as medianas; a faixa nunca diz "Nada pede atenção".
      for (const nivel of ['fl2', 'fl3'])
        await expect(page.getByTestId(`ei-resumo-${nivel}`)).toContainText('Sem dado real')
      await expect(page.getByTestId('ei-resumo-fl2')).not.toContainText(/cliente .* time/)
      await expect(page.getByTestId('faixa-atencao-sem-dado-real-parcial')).toBeVisible()
      await expect(page.getByText(/Nada pede atenção agora/)).toHaveCount(0)

      const folga = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(folga, `rolagem horizontal em ${v.nome}`).toBeLessThanOrEqual(0)

      const r = await rodarAxe(page)
      expect([...r.bloqueantes, ...r.informativas], `axe em ${v.nome}`).toEqual([])
    })
  })
}
