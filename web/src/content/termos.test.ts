import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TERMOS, termo, textoTermo } from './termos'

const IDS_CA4 = [
  'percentil',
  'p50',
  'p85',
  'p95',
  'mediana',
  'media',
  'janela',
  'dias-uteis',
  'horas-uteis',
  'minimo-20',
  'monte-carlo',
  'razao-p85-p50',
  'acima-p95',
  'entre-p85-p95',
  'variacao-p85',
  'previsao',
  'sle',
]

function fontes(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return fontes(p)
    return /\.(ts|tsx)$/.test(n) &&
      !/\.test\.tsx?$/.test(n) &&
      n !== 'termos.ts' &&
      n !== 'termos-base.ts'
      ? [p]
      : []
  })
}

describe('fonte única dos termos', () => {
  it('CA-4: tem os 17 termos da especificação, com texto curto e sem repetição de id', () => {
    for (const id of IDS_CA4) expect(termo(id).curto.length).toBeGreaterThan(10)
    const ids = TERMOS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('CA-9: mantém os termos do glossário atual na mesma fonte', () => {
    for (const id of ['wip', 'sla', 'mtta', 'mttr', 'aging', 'vazao', 'espera-invisivel']) {
      expect(termo(id).grupo).toBe('fluxo')
    }
  })

  it('a janela vem dos parâmetros e o termo de amostra pequena não cita mínimo, e o texto respeita o limite de duas frases', () => {
    expect(termo('janela').curto).toContain('12 semanas')
    expect(termo('minimo-20').curto).not.toMatch(/20|mínimo/)
    expect(termo('minimo-20').curto).toContain('amostra pequena')
    for (const t of TERMOS.filter((x) => x.grupo === 'numeros')) {
      expect((t.curto.match(/\. /g) ?? []).length).toBeLessThanOrEqual(1)
    }
  })

  it('SLE não é definido por outra sigla (L14)', () => {
    expect(termo('sle').curto).not.toMatch(/P85 publicado/)
  })

  it('textoTermo devolve o curto; id desconhecido falha alto', () => {
    expect(textoTermo('p85')).toBe(termo('p85').curto)
    expect(() => termo('p90')).toThrow()
  })

  it('CA-17: nenhum texto padrão da seção 3 escrito à mão fora de termos.ts', () => {
    const raiz = join(__dirname, '..')
    const achados = fontes(raiz).flatMap((f) => {
      const src = readFileSync(f, 'utf8').replace(/\s+/g, ' ')
      return TERMOS.filter((t) => src.includes(t.curto)).map((t) => `${f}: ${t.id}`)
    })
    expect(achados).toEqual([])
  })
})

/**
 * CA-17: P50, P85, P95 e "percentil" em texto de tela vivem em `termos.ts`. Esta é a lista fechada dos
 * arquivos que hoje citam o termo como rótulo ou frase de leitura (cada um com legenda ou dica ao lado,
 * vindas da fonte única). Arquivo novo que citar o termo falha aqui: use `termos.ts` e `TermoDica`.
 */
const CITAM_O_TERMO_HOJE = new Set([
  'components/ui/AmostraInsuficiente.tsx',
  'components/ui/LegendaPercentis.tsx',
  'components/ui/RodapeJanelaPercentis.tsx',
  'components/ui/SeloJanela.tsx',
  'content/catalogo-metricas.ts',
  'features/ajuda/AjudaPage.tsx',
  'features/complementares/estrategicas.tsx',
  'features/complementares/fluxo.tsx',
  'features/complementares/notas.ts',
  'features/complementares/operacionais.tsx',
  'features/complementares/previsao.tsx',
  'features/complementares/sustentacao.tsx',
  'features/complementares/taticas.tsx',
  'features/espera-invisivel/components/CartaoEI.tsx',
  'features/espera-invisivel/notas.ts',
  'features/estrategico/components/CartaoE1.tsx',
  'features/estrategico/notas.ts',
  'features/exportar/modelo.ts',
  'features/operacional/atencao.ts',
  'features/operacional/components/CartaoO10.tsx',
  'features/operacional/components/CartaoO2.tsx',
  'features/operacional/components/CartaoO3.tsx',
  'features/operacional/components/CartaoO9.tsx',
  'features/operacional/notas.ts',
  'features/operacional/o2.ts',
  'features/operacional/resumo/BlocoFluxo.tsx',
  'features/operacional/resumo/TendenciaFluxo.tsx',
  'features/operacional/resumo/modelo.ts',
  'features/sustentacao/components/CartaoS1.tsx',
  'features/sustentacao/components/CartaoS4.tsx',
  'features/sustentacao/notas.ts',
  'features/tatico/components/CartaoT1.tsx',
  'features/tatico/components/CartaoT7.tsx',
  'features/tatico/notas.ts',
  'features/visao-geral/textos.ts',
])

const TERMO_EM_TEXTO = /\b(P50|P85|P95)\b|\bpercentis?\b|\bpercentil\b/i
const SO_SIGLA = /\b(P50|P85|P95)\b|\bpercentis?\b/

describe('CA-17: termo de percentil em texto de tela fora da fonte única', () => {
  it('só os arquivos da lista fechada citam P50, P85, P95 ou percentil', () => {
    const raiz = join(__dirname, '..')
    const novos = fontes(raiz).flatMap((f) => {
      const rel = f.slice(raiz.length + 1).replace(/\\/g, '/')
      const linhas = readFileSync(f, 'utf8')
        .split('\n')
        .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      const cita = linhas.some((l) => SO_SIGLA.test(l) || /\bpercentil\b/i.test(l))
      return cita && !CITAM_O_TERMO_HOJE.has(rel) ? [rel] : []
    })
    expect(novos).toEqual([])
  })

  it('a lista fechada não guarda arquivo que deixou de citar o termo', () => {
    const raiz = join(__dirname, '..')
    const sobrando = [...CITAM_O_TERMO_HOJE].filter(
      (rel) =>
        !readFileSync(join(raiz, rel), 'utf8')
          .split('\n')
          .some((l) => TERMO_EM_TEXTO.test(l)),
    )
    expect(sobrando).toEqual([])
  })
})
