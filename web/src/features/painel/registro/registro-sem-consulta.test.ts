import { afterEach, describe, expect, it, vi } from 'vitest'

/** F2 do 122, critério "importar um registro não dispara consulta à fonte": fetch e XHR não são chamados na carga. */
describe('registro por painel: importar não consulta a fonte', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('fetch e XMLHttpRequest ficam sem chamada ao importar os quatro registros', async () => {
    const fetchEspiao = vi.fn()
    const xhrEspiao = vi.fn()
    vi.stubGlobal('fetch', fetchEspiao)
    vi.stubGlobal('XMLHttpRequest', xhrEspiao)
    vi.resetModules()
    const modulos = await Promise.all([
      import('./operacional'),
      import('./tatico'),
      import('./estrategico'),
      import('./sustentacao'),
    ])
    expect(modulos.flatMap((m) => Object.keys(m)).length).toBe(4)
    expect(fetchEspiao).not.toHaveBeenCalled()
    expect(xhrEspiao).not.toHaveBeenCalled()
  })
})
