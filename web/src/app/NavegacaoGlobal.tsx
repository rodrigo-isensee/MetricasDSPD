import { Dialog } from 'radix-ui'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { CHAVES_MEMORIA, useMemoriaAtual } from '@/features/filtros/memoria'
import { PAINEIS, type PainelId } from '@/features/filtros/paineis'
import { textoBusca } from '@/features/filtros/codec'
import { focarTituloDaRota } from './focoDeRota'
import { DESTINOS } from './rotas'
import { SeletorTema } from './SeletorTema'

/**
 * Os links para painéis de FLUXO são montados com os filtros de fluxo da SESSÃO (memória em memória,
 * não só a URL do painel de origem): quem sai do Operacional com `equipe=fluig`, passa pelo
 * Estratégico (que não usa equipe) e volta, encontra a equipe de novo. Sustentação e Visão geral
 * são sempre limpas (spec 1.2, critério 6). O parâmetro oculto `mock` nunca é propagado (6.6).
 */
function useBusca(): (destino: (typeof DESTINOS)[number]) => string {
  const memoria = useMemoriaAtual()
  return (d) => {
    const p = new URLSearchParams()
    if (d.fluxo) for (const k of CHAVES_MEMORIA) if (memoria[k]) p.set(k, memoria[k])
    // O padrão do destino nunca entra na URL (2.5): 12 meses memorizado no Operacional não vai ao Estratégico.
    const painel = PAINEIS[d.to.slice(1) as PainelId] as (typeof PAINEIS)[PainelId] | undefined
    if (painel && p.get('periodo') === painel.periodoPadrao) {
      p.delete('periodo')
      p.delete('de')
      p.delete('ate')
    }
    const s = textoBusca(p)
    return s ? `?${s}` : ''
  }
}

const cls = ({ isActive }: { isActive: boolean }) =>
  `alvo inline-flex items-center whitespace-nowrap rounded-md px-1.5 py-1.5 text-sm xl:px-2 hover:bg-superficie-2 ${isActive ? 'font-bold underline decoration-2 underline-offset-4' : 'font-medium'}`

/** Navegação completa em uma linha, a partir de 1024 px (MOB-CA-10). */
export function NavegacaoGlobal() {
  const busca = useBusca()
  return (
    <nav aria-label="Navegação principal" className="hidden lg:block">
      <ul className="m-0 flex list-none items-center gap-0.5 p-0 xl:gap-1">
        {DESTINOS.map((d) => (
          <li key={d.to}>
            <NavLink to={{ pathname: d.to, search: busca(d) }} end={d.to === '/'} className={cls}>
              {d.rotulo}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const clsGaveta =
  'alvo inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium hover:bg-superficie-2'

/**
 * Gaveta do Menu abaixo de 1024 px (MOB-CA-9 e 11): "Fechar" de 44 px no topo, destinos, Preferências, Ajuda
 * e o tema. Ao tocar num destino a gaveta fecha e o foco vai ao h1 da página (não de volta ao botão Menu).
 */
export function MenuGaveta({ variante = 'completa' }: { variante?: 'completa' | 'mais' }) {
  const mais = variante === 'mais'
  const busca = useBusca()
  const [aberta, setAberta] = useState(false)
  const navegou = useRef(false)
  const cancelarFoco = useRef<(() => void) | null>(null)
  useEffect(() => () => cancelarFoco.current?.(), [])
  const irAoDestino = () => {
    navegou.current = true
    setAberta(false)
  }
  return (
    <div className={mais ? 'hidden lg:max-[1360px]:block' : 'lg:hidden'}>
      <Dialog.Root open={aberta} onOpenChange={setAberta}>
        <Dialog.Trigger asChild>
          {mais ? (
            <Botao data-testid="abrir-mais" aria-label="Mais opções" className="px-2">
              Mais
            </Botao>
          ) : (
            <Botao data-testid="abrir-menu" className="min-h-11!">
              <Icone nome="menu" /> Menu
            </Botao>
          )}
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
          <Dialog.Content
            className={`fixed inset-y-0 ${mais ? 'right-0 border-l' : 'left-0 border-r'} z-50 w-72 max-w-[85vw] overflow-auto border-borda-controle bg-superficie p-4 shadow-xl`}
            aria-describedby={undefined}
            onCloseAutoFocus={(e) => {
              if (!navegou.current) return
              navegou.current = false
              e.preventDefault()
              cancelarFoco.current?.()
              cancelarFoco.current = focarTituloDaRota()
            }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <Dialog.Title className="text-lg font-bold">
                {mais ? 'Mais opções' : 'Menu'}
              </Dialog.Title>
              <Dialog.Close asChild>
                <Botao className="min-h-11! min-w-11!" data-testid="fechar-menu">
                  <Icone nome="x" /> Fechar
                </Botao>
              </Dialog.Close>
            </div>
            <nav aria-label={mais ? 'Mais opções' : 'Navegação principal'}>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {(mais ? [] : DESTINOS).map((d) => (
                  <li key={d.to}>
                    <NavLink
                      to={{ pathname: d.to, search: busca(d) }}
                      end={d.to === '/'}
                      className={cls}
                      onClick={irAoDestino}
                    >
                      {d.rotulo}
                    </NavLink>
                  </li>
                ))}
                <li>
                  <Link to="/preferencias" className={clsGaveta} onClick={irAoDestino}>
                    Preferências
                  </Link>
                </li>
                <li>
                  <Link to="/ajuda" className={clsGaveta} onClick={irAoDestino}>
                    Ajuda
                  </Link>
                </li>
              </ul>
            </nav>
            <div className="mt-4 border-t border-borda pt-4">
              <SeletorTema
                testId={mais ? 'seletor-tema-mais' : 'seletor-tema-gaveta'}
                rotuloVisivel
              />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
