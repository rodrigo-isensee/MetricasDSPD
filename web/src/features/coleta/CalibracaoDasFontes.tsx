import { useMemo, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import type { Dominio } from '@metricas-dspd/contratos'
import { FaixaCalibracao, ProvedorCalibracao } from '@/components/ui/Calibracao'
import { GrupoAvisos, type ItemAviso } from '@/components/ui/ContextoPainel'
import { useEstadoColeta, useMetricasEmCalibracao } from '@/data'
import { dominiosDaRota, NOME_FONTE, ROTA_DADOS, SIGLA_FONTE } from './fontes'

/** Liga os cartões e as faixas "Pede atenção" ao estado de calibração das duas fontes (cada id pertence a uma só). */
export function CalibracaoDasFontes({ children }: { children: ReactNode }) {
  const bm = useMetricasEmCalibracao('businessmap')
  const ac = useMetricasEmCalibracao('acelerato')
  const metricas = useMemo(() => new Set<string>([...bm, ...ac]), [bm, ac])
  const estadoBm = useEstadoColeta('businessmap')
  const estadoAc = useEstadoColeta('acelerato')
  const pendenteBm = estadoBm.isPending
  const pendenteAc = estadoAc.isPending
  // `pronta` espera só as fontes que a rota usa (K-061, A4): a Sustentação não espera o BusinessMap.
  const { pathname, search, hash } = useLocation()
  const usadas = dominiosDaRota(pathname, search, hash)
  const pendente =
    (usadas.includes('businessmap') && pendenteBm) || (usadas.includes('acelerato') && pendenteAc)
  // Leitura falhou numa fonte da rota: não dá para saber se está em calibração; oculta o status de meta.
  const falhou =
    (usadas.includes('businessmap') && estadoBm.isError) ||
    (usadas.includes('acelerato') && estadoAc.isError)
  return (
    <ProvedorCalibracao metricas={metricas} pronta={!pendente} statusOculto={falhou}>
      {children}
    </ProvedorCalibracao>
  )
}

const resumoCalibracao = (dominio: Dominio) => `calibração do ${NOME_FONTE[dominio]}`

/** O aviso de calibração de UMA fonte como item do grupo; `null` quando não há janela vigente. */
function useAvisoCalibracao(dominio: Dominio): { item: ItemAviso | null; pendente: boolean } {
  const { data, isPending } = useEstadoColeta(dominio)
  if (!data || data.calibracao.length === 0) return { item: null, pendente: isPending }
  const item: ItemAviso = {
    id: `calibracao-${dominio}`,
    resumo: resumoCalibracao(dominio),
    conteudo: (
      <FaixaCalibracao
        fonte={NOME_FONTE[dominio]}
        janelas={data.calibracao}
        saibaMais={`${ROTA_DADOS}?fonte=${SIGLA_FONTE[dominio]}#calibracao`}
        testid={`faixa-calibracao-${dominio}`}
      />
    ),
  }
  return { item, pendente: false }
}

/**
 * Avisos de contexto das fontes do painel, agrupados em "N avisos sobre estes dados" (F7b). Cada fonte em
 * calibração soma um aviso; as fontes nunca se misturam (um aviso por fonte, com o nome dela). Com uma só fonte em calibração a faixa aparece direto.
 */
export function AvisosDeContextoFontes({ dominios }: { dominios: readonly Dominio[] }) {
  const bm = useAvisoCalibracao('businessmap')
  const ac = useAvisoCalibracao('acelerato')
  const usa = (d: Dominio) => dominios.includes(d)
  const itens = [usa('businessmap') ? bm.item : null, usa('acelerato') ? ac.item : null].filter(
    (i): i is ItemAviso => i !== null,
  )
  const carregando = (usa('businessmap') && bm.pendente) || (usa('acelerato') && ac.pendente)
  return (
    <GrupoAvisos itens={itens} carregando={carregando} reserva={dominios.map(resumoCalibracao)} />
  )
}
