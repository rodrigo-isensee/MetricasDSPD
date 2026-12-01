import { FaixaAtencao, estadoFaixa, type ItemAtencao } from '@/components/ui'
import { SecaoPainel } from '@/features/preferencias'
import { useMetrica } from '@/data'
import { PainelFluxo } from '@/features/painel/PainelPagina'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { REGISTRO_ESTRATEGICO } from '@/features/painel/registro/estrategico'
import { ComplementaresNoPainel } from '@/features/complementares/ComplementaresNoPainel'
import { MaisMetricas } from '@/features/complementares/MaisMetricas'
import { cartaoDoRegistro } from '@/features/complementares/registro'

/** F4 do 122: as seções montam pelo registro do painel (lugar e habilitada); o Pede atenção e a exportação seguem pelo catálogo. */
const pelo = (filtros: FiltrosFluxo) => ({
  registro: REGISTRO_ESTRATEGICO,
  painel: 'estrategico' as const,
  filtros,
})

function Atencao({ filtros }: { filtros: FiltrosFluxo }) {
  const qE2 = useMetrica('E2', filtros)
  const e2 = qE2.dados
  const qE3 = useMetrica('E3', filtros)
  const e3 = qE3.dados
  const itens: ItemAtencao[] = []
  if (e3 && e3.semFicha > 0)
    itens.push({
      id: 'e3',
      texto: `${e3.semFicha} ${e3.semFicha === 1 ? 'iniciativa sem resultado declarado' : 'iniciativas sem resultado declarado'}`,
      para: '#e3',
    })
  if (e2?.statusMeta === 'fora')
    itens.push({ id: 'e2', texto: 'Evolução vinculada a objetivo abaixo da meta', para: '#e2' })
  const { estado, recarregar } = estadoFaixa([qE2, qE3])
  return (
    <FaixaAtencao
      momento="agora"
      itens={itens}
      estado={estado}
      onTentarDeNovo={recarregar}
      reserva={{ mobile: 108, desktop: 98 }}
    />
  )
}

export default function EstrategicoPage() {
  return (
    <PainelFluxo
      painel="estrategico"
      slug="estrategico"
      rotuloFaixa="Unifique · Depto de Desenvolvimento · Estratégico · Fluxo de projeto (BusinessMap)"
      titulo="Estratégico"
      pergunta="Estamos fazendo as apostas certas, e elas estão terminando?"
      publico="Para o gerente · mensal e trimestral."
    >
      {(filtros) => (
        <>
          <Atencao filtros={filtros} />
          <SecaoPainel
            cartoes={['e1']}
            id="prazo"
            titulo="Quanto tempo leva decidir e entregar?"
            {...pelo(filtros)}
          />
          <SecaoPainel
            cartoes={['e2', 'e3']}
            id="apostas"
            titulo="As entregas refletem as prioridades e geram resultado?"
            {...pelo(filtros)}
          />
          <SecaoPainel
            cartoes={['ei-fl3']}
            id="espera-invisivel"
            titulo="Quanto do tempo do solicitante fica fora da nossa gestão?"
            {...pelo(filtros)}
          />
          <ComplementaresNoPainel
            painel="estrategico"
            registro={REGISTRO_ESTRATEGICO}
            filtros={filtros}
          />
          <MaisMetricas
            fonte="BusinessMap"
            renderizar={(id) => cartaoDoRegistro(REGISTRO_ESTRATEGICO, id, filtros)}
          />
        </>
      )}
    </PainelFluxo>
  )
}

export const handle = { titulo: 'Estratégico' }
