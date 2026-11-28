import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Provedores } from '@/app/App'
import type { Dominio, OpcoesFiltro } from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { fonteDeTeste } from '@/test/helpers'
import { useFiltros } from './useFiltros'
import { useMemoriaAtual } from './memoria'

function montar<P extends 'operacional' | 'estrategico' | 'sustentacao'>(
  painel: P,
  url: string,
  prefixo?: string,
  fonte: MockFonteMetricas = fonteDeTeste,
) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provedores fonte={fonte}>
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    </Provedores>
  )
  return renderHook(
    () => ({
      uso: useFiltros(painel as 'operacional', prefixo ? { prefixo } : undefined),
      loc: useLocation(),
    }),
    { wrapper },
  )
}

const aguardarOpcoes = (r: ReturnType<typeof montar>) =>
  waitFor(() => expect(r.result.current.uso.opcoes).toBeDefined())

class FonteComSetores extends MockFonteMetricas {
  constructor() {
    super({ latenciaMs: 0 })
  }
  override async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    const r = await super.opcoesFiltro(dominio)
    if (r.dominio !== 'businessmap') return r
    return {
      ...r,
      setores: [
        { id: 'plataformas', nome: 'Plataformas' },
        { id: 'marketing', nome: 'Marketing e Vendas' },
        { id: 'sistemas', nome: 'Sistemas Corporativos' },
      ],
    }
  }
}

describe('useFiltros: remover o filtro Setor (097 L11)', () => {
  it('um valor, todos, e valor que não está selecionado não muda nada', async () => {
    const r = montar(
      'operacional',
      '/operacional?setor=plataformas,marketing',
      undefined,
      new FonteComSetores(),
    )
    await aguardarOpcoes(r)
    act(() => r.result.current.uso.remover('setor', 'plataformas'))
    expect(r.result.current.loc.search).toBe('?setor=marketing')
    act(() => r.result.current.uso.remover('setor'))
    expect(r.result.current.loc.search).toBe('')
    act(() => r.result.current.uso.remover('setor', 'marketing'))
    expect(r.result.current.loc.search).toBe('')
  })
})

describe('useFiltros: remover cada filtro', () => {
  it('tipo, equipe e sistema: um valor ou todos; período volta ao padrão', async () => {
    const r = montar(
      'operacional',
      '/operacional?tipo=melhoria,divida-tecnica&equipe=fluig,senior&sistema=protheus,fluig&periodo=4s',
    )
    await aguardarOpcoes(r)
    act(() => r.result.current.uso.remover('tipo', 'melhoria'))
    expect(r.result.current.loc.search).toContain('tipo=divida-tecnica')
    expect(r.result.current.loc.search).not.toContain('melhoria')
    act(() => r.result.current.uso.remover('tipo'))
    expect(r.result.current.loc.search).not.toContain('tipo=')
    act(() => r.result.current.uso.remover('equipe', 'fluig'))
    expect(r.result.current.loc.search).toContain('equipe=senior')
    act(() => r.result.current.uso.remover('equipe'))
    expect(r.result.current.loc.search).not.toContain('equipe=')
    act(() => r.result.current.uso.remover('sistema', 'protheus'))
    expect(r.result.current.loc.search).toContain('sistema=fluig')
    act(() => r.result.current.uso.remover('sistema'))
    expect(r.result.current.loc.search).not.toContain('sistema=')
    act(() => r.result.current.uso.remover('periodo'))
    expect(r.result.current.loc.search).toBe('')
  })

  it('sustentação: prioridade e equipe, com e sem valor; chave desconhecida só reaplica', async () => {
    const r = montar('sustentacao', '/sustentacao?prioridade=p1,p2&equipe=sssc-fluig,sssc-senior')
    await aguardarOpcoes(r)
    act(() => r.result.current.uso.remover('prioridade', 'P1'))
    expect(r.result.current.loc.search).toContain('prioridade=p2')
    act(() => r.result.current.uso.remover('prioridade'))
    expect(r.result.current.loc.search).not.toContain('prioridade')
    act(() => r.result.current.uso.remover('equipe', 'sssc-fluig'))
    expect(r.result.current.loc.search).toContain('equipe=sssc-senior')
    act(() => r.result.current.uso.remover('inexistente'))
    expect(r.result.current.loc.search).toContain('equipe=sssc-senior')
    expect(r.result.current.uso.chips.map((c) => c.valor)).toEqual(['SSSC SENIOR'])
  })
})

describe('useFiltros: definir, limpar e normalização da URL', () => {
  it('definir sem opções de navegação empilha; limpar volta ao padrão', async () => {
    const r = montar('operacional', '/operacional')
    await aguardarOpcoes(r)
    act(() => r.result.current.uso.definir({ equipe: ['fluig'] }))
    expect(r.result.current.loc.search).toBe('?equipe=fluig')
    act(() => r.result.current.uso.definir({ periodo: { tipo: '6m' } }, { replace: true }))
    expect(r.result.current.loc.search).toBe('?equipe=fluig&periodo=6m')
    act(() => r.result.current.uso.limpar())
    expect(r.result.current.loc.search).toBe('')
    expect(r.result.current.uso.foraDoPadrao).toBe(false)
  })

  it('sustentação: valores inválidos são corrigidos e viram aviso; dispensar limpa o estado', async () => {
    const r = montar('sustentacao', '/sustentacao?equipe=sssc-fluig,xyz&prioridade=p9')
    await waitFor(() => expect(r.result.current.loc.search).toBe('?equipe=sssc-fluig'))
    expect(r.result.current.uso.invalidos).toEqual(['equipe "xyz"', 'prioridade "p9"'])
    act(() => r.result.current.uso.dispensarInvalidos())
    await waitFor(() => expect(r.result.current.uso.invalidos).toEqual([]))
    expect(r.result.current.loc.search).toBe('?equipe=sssc-fluig')
  })

  it('Estratégico: período válido que o painel não oferece some em silêncio; chips usam o nome do sistema', async () => {
    const r = montar(
      'estrategico',
      '/estrategico?periodo=4s&equipe=fluig&tipo=melhoria&sistema=protheus',
    )
    await waitFor(() => expect(r.result.current.loc.search).toBe('?sistema=protheus'))
    await aguardarOpcoes(r)
    expect(r.result.current.uso.invalidos).toEqual([])
    expect(r.result.current.uso.filtros.equipe).toEqual([])
    expect(r.result.current.uso.chips.map((c) => `${c.rotulo}: ${c.valor}`)).toEqual([
      'Sistema: Protheus',
    ])
  })

  it('K-761 A2: período guardado fora das opções do Estratégico vira guardadosNaoAplicaveis; link sem memória, não', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/operacional?periodo=4s']}>{children}</MemoryRouter>
      </Provedores>
    )
    const r = renderHook(
      () => {
        const loc = useLocation()
        const nav = useNavigate()
        const uso = useFiltros(loc.pathname === '/estrategico' ? 'estrategico' : 'operacional')
        return { uso, nav }
      },
      { wrapper },
    )
    await waitFor(() => expect(r.result.current.uso.opcoes).toBeDefined())
    expect(r.result.current.uso.guardadosNaoAplicaveis).toEqual([])
    act(() => void r.result.current.nav('/estrategico'))
    await waitFor(() =>
      expect(r.result.current.uso.guardadosNaoAplicaveis).toEqual(['Período de 4 semanas']),
    )
    expect(r.result.current.uso.periodoGuardadoNaoAplicavel).toBe('Período de 4 semanas')
    const sem = montar('estrategico', '/estrategico?periodo=4s')
    await waitFor(() => expect(sem.result.current.loc.search).toBe(''))
    expect(sem.result.current.uso.guardadosNaoAplicaveis).toEqual([])
  })

  it('Estratégico: personalizado também é descartado; 6m é mantido', async () => {
    const r = montar('estrategico', '/estrategico?periodo=custom&de=2026-03-01&ate=2026-04-01')
    await waitFor(() => expect(r.result.current.loc.search).toBe(''))
    const r2 = montar('estrategico', '/estrategico?periodo=6m')
    await aguardarOpcoes(r2)
    expect(r2.result.current.loc.search).toBe('?periodo=6m')
    expect(r2.result.current.uso.chips.map((c) => c.valor)).toEqual(['Últimos 6 meses'])
  })

  it('período personalizado vira chip com o intervalo', async () => {
    const r = montar('operacional', '/operacional?periodo=custom&de=2026-03-01&ate=2026-04-01')
    await aguardarOpcoes(r)
    expect(r.result.current.uso.chips.map((c) => c.valor)).toEqual(['01/03/2026 a 01/04/2026'])
  })

  it('com prefixo, lê e escreve só os parâmetros do prefixo e não normaliza o resto', async () => {
    const r = montar('operacional', '/operacional?sust_equipe=fluig&equipe=xyz', 'sust_')
    await aguardarOpcoes(r)
    expect(r.result.current.uso.filtros.equipe).toEqual(['fluig'])
    act(() => r.result.current.uso.definir({ equipe: ['senior'] }))
    expect(r.result.current.loc.search).toContain('sust_equipe=senior')
    expect(r.result.current.loc.search).toContain('equipe=xyz')
    expect(r.result.current.uso.guardadosNaoAplicaveis).toEqual([])
  })

  it('sem opções carregadas, o chip mostra o id da equipe', () => {
    const r = montar('operacional', '/operacional?equipe=fluig')
    expect(r.result.current.uso.chips[0]?.valor).toBe('fluig')
  })

  it('a memória só guarda o que o painel oferece: definir no Estratégico não apaga equipe e tipo guardados', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/operacional?equipe=fluig&tipo=melhoria']}>
          {children}
        </MemoryRouter>
      </Provedores>
    )
    const r = renderHook(
      () => ({ op: useFiltros('operacional'), es: useFiltros('estrategico'), loc: useLocation() }),
      { wrapper },
    )
    await waitFor(() => expect(r.result.current.op.opcoes).toBeDefined())
    expect(r.result.current.es.guardadosNaoAplicaveis).toEqual([])
    act(() => r.result.current.es.definir({ sistema: ['protheus'], periodo: { tipo: '6m' } }))
    expect(r.result.current.loc.search).toContain('sistema=protheus')
  })
})

describe('useFiltros: período do Estratégico e memória (K-852)', () => {
  it('escolher 6 meses no Estratégico não troca o período guardado do fluxo; a memória segue com as 4 semanas e o aviso continua', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/operacional?periodo=4s']}>{children}</MemoryRouter>
      </Provedores>
    )
    const r = renderHook(
      () => {
        const loc = useLocation()
        const nav = useNavigate()
        const uso = useFiltros(loc.pathname === '/estrategico' ? 'estrategico' : 'operacional')
        const guardado = useMemoriaAtual()
        return { uso, nav, loc, guardado }
      },
      { wrapper },
    )
    await waitFor(() => expect(r.result.current.uso.opcoes).toBeDefined())
    act(() => void r.result.current.nav('/estrategico'))
    await waitFor(() =>
      expect(r.result.current.uso.periodoGuardadoNaoAplicavel).toBe('Período de 4 semanas'),
    )
    act(() => r.result.current.uso.definir({ periodo: { tipo: '6m' } }))
    await waitFor(() => expect(r.result.current.loc.search).toContain('periodo=6m'))
    expect(r.result.current.uso.periodoGuardadoNaoAplicavel).toBe('Período de 4 semanas')
    // a memória (de onde o painel de fluxo restaura ao voltar) segue com as 4 semanas
    expect(r.result.current.guardado.periodo).toBe('4s')
  })
})

describe('useFiltros: ações em sequência rápida (IF-001, IS-003)', () => {
  it('duas ações no mesmo tick (antes de o router renderizar) partem uma da outra', async () => {
    const r = montar('operacional', '/operacional?cadencia=semanal')
    await aguardarOpcoes(r)
    act(() => {
      r.result.current.uso.definir({ equipe: ['fluig'] })
      r.result.current.uso.definir({ tipo: ['Melhoria'] })
    })
    expect(r.result.current.loc.search).toBe('?cadencia=semanal&equipe=fluig&tipo=melhoria')
  })

  it('remover dois chips em sequência remove os dois', async () => {
    const r = montar('operacional', '/operacional?equipe=fluig,dados&tipo=incidente')
    await aguardarOpcoes(r)
    act(() => {
      r.result.current.uso.remover('equipe', 'fluig')
      r.result.current.uso.remover('tipo', 'incidente')
    })
    expect(r.result.current.loc.search).toBe('?equipe=dados')
  })

  it('limpar logo depois de definir não deixa o filtro novo para trás', async () => {
    const r = montar('operacional', '/operacional')
    await aguardarOpcoes(r)
    act(() => {
      r.result.current.uso.definir({ equipe: ['fluig'] })
      r.result.current.uso.limpar()
    })
    expect(r.result.current.loc.search).toBe('')
  })

  it('Sustentação com prefixo: filtros e cadência em sequência acumulam', async () => {
    const r = montar('sustentacao', '/sustentacao?sust_prioridade=p1', 'sust_')
    await aguardarOpcoes(r)
    act(() => {
      r.result.current.uso.definir({ equipe: ['sssc-fluig'] })
      r.result.current.uso.definir({ periodo: { tipo: '12m' } })
    })
    expect(r.result.current.loc.search).toContain('sust_prioridade=p1')
    expect(r.result.current.loc.search).toContain('sust_equipe=sssc-fluig')
    expect(r.result.current.loc.search).toContain('sust_periodo=12m')
  })
})

describe('useFiltros: URL canônica e avisos (IF-005, IF-006)', () => {
  const buscaFinal = async (painel: 'operacional' | 'estrategico', url: string) => {
    const r = montar(painel, url)
    await aguardarOpcoes(r)
    return r
  }

  it.each([
    ['/operacional?periodo=12s', ''],
    ['/estrategico?periodo=12m', ''],
    ['/operacional?equipe=%20FLUIG%20,fluig,Dados', '?equipe=fluig,dados'],
    ['/operacional?equipe=fluig&equipe=dados', '?equipe=fluig'],
  ])('%s vira a URL canônica', async (url, esperado) => {
    const r = await buscaFinal(url.startsWith('/estrategico') ? 'estrategico' : 'operacional', url)
    await waitFor(() => expect(r.result.current.loc.search).toBe(esperado))
    expect(r.result.current.uso.invalidos).toEqual([])
  })

  it('K-691: /operacional?de=...&ate=... sem periodo=custom vira a URL canônica e avisa', async () => {
    const r = await buscaFinal('operacional', '/operacional?de=2026-06-01&ate=2026-08-31')
    await waitFor(() => expect(r.result.current.loc.search).toBe(''))
    expect(r.result.current.uso.invalidos).toEqual(['datas sem período personalizado'])
  })

  it('marcar todas as equipes na URL equivale a Todas e some', async () => {
    const r = await buscaFinal('operacional', '/operacional')
    const todas = r.result.current.uso.opcoes!.equipes.map((e) => e.id).join(',')
    const r2 = await buscaFinal('operacional', `/operacional?equipe=${todas}`)
    await waitFor(() => expect(r2.result.current.loc.search).toBe(''))
  })

  it.each([
    '/operacional?periodo=custom',
    '/operacional?periodo=custom&de=2026-08-31&ate=2026-06-01',
    '/sustentacao?periodo=custom&de=2026-02-30&ate=2026-03-31',
    '/sustentacao?periodo=custom&de=ontem&ate=hoje',
  ])('período personalizado inválido (%s) é descartado COM aviso', async (url) => {
    const r = montar(url.startsWith('/sust') ? 'sustentacao' : 'operacional', url)
    await waitFor(() => expect(r.result.current.uso.invalidos).toEqual(['período personalizado']))
    expect(r.result.current.loc.search).toBe('')
  })
})

describe('useFiltros: busca pendente e Voltar (K-565)', () => {
  it('K-565: depois de mudar o filtro e apertar Voltar, a próxima ação parte da URL do Voltar', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/operacional?periodo=4s']}>{children}</MemoryRouter>
      </Provedores>
    )
    const r = renderHook(
      () => ({ uso: useFiltros('operacional'), loc: useLocation(), nav: useNavigate() }),
      { wrapper },
    )
    await waitFor(() => expect(r.result.current.uso.opcoes).toBeDefined())
    act(() => r.result.current.uso.definir({ equipe: ['fluig'] }))
    expect(r.result.current.loc.search).toContain('equipe=fluig')
    act(() => void r.result.current.nav(-1))
    expect(r.result.current.loc.search).not.toContain('equipe=')
    act(() => r.result.current.uso.definir({ periodo: { tipo: '6m' } }))
    expect(r.result.current.loc.search).toContain('periodo=6m')
    expect(r.result.current.loc.search).not.toContain('equipe=')
  })
})
