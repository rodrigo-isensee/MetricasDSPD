import { Link } from 'react-router'
import { AvisosCriterioOcultas } from './AvisosCriterioOcultas'
import { MostrarTodas } from './MostrarTodas'
import { nomeComCodigo } from '@/content/termos'
import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { usePreferenciasPainel } from '@/components/ui/PreferenciasPainel'

/** Faixa sempre visível com N>0: quantas e quais métricas estão ocultas, e como voltar (CA-6). */
export function FaixaOcultas() {
  const p = usePreferenciasPainel()
  if (!p || p.ocultos.size === 0) return null
  const ocultas = p.cartoes.filter((c) => p.ocultos.has(c.id))
  // Com os marcadores escondidos a faixa é a única marca na tela: traz o nome (UX A4 do K-445) e diz por que não há marcador.
  const escondidos = p.marcadoresVisiveis === false
  // B-122-2: "N de M" conta o núcleo; com complementar oculta a faixa diz os dois grupos, para não contradizer "N ocultas".
  const complementarOculta = p.complementaresVisiveis < p.complementaresTotal
  const ids = ocultas.map((c) => nomeComCodigo(c.rotulo, c.codigo))
  return (
    <>
      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-borda bg-superficie-2 p-3 text-sm"
        data-testid="faixa-ocultas"
      >
        <Icone nome="info" />
        <span>
          {p.ocultos.size} {p.ocultos.size === 1 ? 'métrica oculta' : 'métricas ocultas'}:{' '}
          {ids.join(', ')}
        </span>
        <span className="text-texto-2" data-testid="faixa-visiveis">
          {complementarOculta
            ? `${p.visiveis} de ${p.total} do núcleo e ${p.complementaresVisiveis} de ${p.complementaresTotal} complementares visíveis`
            : `${p.visiveis} de ${p.total} do núcleo visíveis`}
        </span>
        {escondidos && (
          <span className="text-texto-2">
            Os marcadores estão escondidos nas{' '}
            <Link to="/preferencias" className="text-acento underline">
              Preferências
            </Link>
            .
          </span>
        )}
        <MostrarTodas />
        <Botao onClick={p.usarMinhas}>Usar minhas preferências</Botao>
      </div>
      <AvisosCriterioOcultas p={p} />
    </>
  )
}
