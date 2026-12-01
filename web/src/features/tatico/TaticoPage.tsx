import { FaixaAtencao, estadoFaixa, type ItemAtencao } from '@/components/ui'
import { SecaoPainel } from '@/features/preferencias'
import { useMetrica } from '@/data'
import { PainelFluxo } from '@/features/painel/PainelPagina'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SeletorVisaoTatico } from './SeletorVisaoTatico'
import { REGISTRO_TATICO } from '@/features/painel/registro/tatico'
import { ComplementaresNoPainel } from '@/features/complementares/ComplementaresNoPainel'
import { MaisMetricas } from '@/features/complementares/MaisMetricas'
import { cartaoDoRegistro } from '@/features/complementares/registro'

/** F3 do 122: as seções montam pelo registro do painel (lugar e habilitada); o Pede atenção e a exportação seguem pelo catálogo. */
const pelo = (filtros: FiltrosFluxo) => ({
  registro: REGISTRO_TATICO,
  painel: 'tatico' as const,
  filtros,
})

function Atencao({ filtros }: { filtros: FiltrosFluxo }) {
  const qT2 = useMetrica('T2', filtros)
  const t2 = qT2.dados
  const qT4 = useMetrica('T4', filtros)
  const t4 = qT4.dados
  const qT9 = useMetrica('T9', filtros)
  const t9 = qT9.dados
  const itens: ItemAtencao[] = []
  const fora2 = t2?.classes.filter((c) => c.statusMeta === 'fora').length ?? 0
  if (fora2)
    itens.push({
      id: 't2',
      texto: `Aderência ao prazo combinado (SLE) abaixo da meta em ${fora2} ${fora2 === 1 ? 'prioridade' : 'prioridades'}`,
      para: '#t2',
    })
  const fora4 = t4?.classes.filter((c) => c.statusMeta === 'fora').length ?? 0
  if (fora4)
    itens.push({
      id: 't4',
      texto: `Razão chegada/vazão fora de 0,9 a 1,0 em ${fora4} ${fora4 === 1 ? 'prioridade' : 'prioridades'}`,
      para: '#t4',
    })
  if (t9?.projetosComEscopoCrescido)
    itens.push({
      id: 't9',
      texto: `${t9.projetosComEscopoCrescido} ${t9.projetosComEscopoCrescido === 1 ? 'projeto' : 'projetos'} com frentes adicionadas depois do início`,
      para: '#t9',
    })
  const { estado, recarregar } = estadoFaixa([qT2, qT4, qT9])
  return (
    <FaixaAtencao
      momento="semana"
      itens={itens}
      estado={estado}
      onTentarDeNovo={recarregar}
      reserva={{ mobile: 294, desktop: 130 }}
    />
  )
}

export default function TaticoPage() {
  return (
    <PainelFluxo
      painel="tatico"
      slug="tatico"
      rotuloFaixa="Unifique · Depto de Desenvolvimento · Tático · Fluxo de projeto (BusinessMap)"
      titulo="Tático"
      pergunta="O projeto está avançando de verdade, e no ritmo previsto?"
      publico="Para coordenadores · quinzenal e mensal."
      extra={<SeletorVisaoTatico visao="painel" />}
    >
      {(filtros) => (
        <>
          <Atencao filtros={filtros} />
          <SecaoPainel
            cartoes={['t2', 't1', 't5']}
            id="publicado"
            titulo="Estamos cumprindo o que publicamos?"
            {...pelo(filtros)}
          />
          <SecaoPainel
            cartoes={['t4', 't3']}
            id="fila"
            titulo="O que entra, e o que sai da fila para isso caber?"
            {...pelo(filtros)}
          />
          <SecaoPainel
            cartoes={['t9', 't7']}
            id="projetos"
            titulo="Os projetos estão avançando de verdade?"
            {...pelo(filtros)}
          />
          <SecaoPainel
            cartoes={['ei-fl2']}
            id="espera-invisivel"
            titulo="Quanto do tempo do solicitante fica fora da nossa gestão?"
            {...pelo(filtros)}
          />
          <ComplementaresNoPainel painel="tatico" registro={REGISTRO_TATICO} filtros={filtros} />
          <MaisMetricas
            fonte="BusinessMap"
            renderizar={(id) => cartaoDoRegistro(REGISTRO_TATICO, id, filtros)}
          />
        </>
      )}
    </PainelFluxo>
  )
}

export const handle = { titulo: 'Tático' }
