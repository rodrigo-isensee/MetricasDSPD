import type { ReactNode } from 'react'
import type { RespostaCapacidade } from '@metricas-dspd/contratos'
import { fmtHoras } from '@/features/apontamento/formatar'
import { fmtNumero, fmtPct } from '@/lib/formatar'
import { CARTOES_TOPO, legendaCobertura, SEM_BASE_CARTAO, SEM_DADO_AINDA, VS_BASE } from './textos'

const comSinal = (v: number) => (v > 0 ? '+' : '') + fmtNumero(v, 1)

/** "8 h 48" a partir de segundos (só formata o teto que vem do contrato). */
export function fmtHM(segundos: number): string {
  const min = Math.round(segundos / 60)
  return String(Math.floor(min / 60)) + ' h ' + String(min % 60).padStart(2, '0')
}

/** Variação contra a base, sem cor de bom ou ruim; `null` (ou sem base) diz "sem linha de base". */
export function Variacao({
  valor,
  unidade,
}: {
  valor: number | null | undefined
  unidade: 'h' | 'p.p.'
}) {
  const medida =
    valor == null ? '' : unidade === 'h' ? comSinal(valor / 3600) + ' h' : comSinal(valor) + ' p.p.'
  return (
    <span className="text-xs text-texto-2">
      {valor == null ? SEM_BASE_CARTAO : medida + ' ' + VS_BASE}
    </span>
  )
}

function Cartao({
  titulo,
  valor,
  children,
}: {
  titulo: string
  valor: string
  children: ReactNode
}) {
  return (
    <li
      className="flex flex-col gap-1 rounded-md border border-borda p-3"
      data-testid="cartao-topo"
    >
      <h3 className="text-sm font-semibold text-texto">{titulo}</h3>
      <p className="text-2xl font-bold text-texto">{valor}</p>
      {children}
    </li>
  )
}

/** Quatro cartões do topo (HTML do dono). Tudo vem do DTO; sem o dado, "sem dado ainda". */
export function CartoesTopo({ dados }: { dados: RespostaCapacidade }) {
  const { capacidade: cap, investimento: inv } = dados.businessmap
  const grupo = (id: string) => inv.grupos?.find((g) => g.id === id)
  const evolucao = grupo('evolucao-adequacao')
  const sust = grupo('sustentacao')
  const sustH = inv.categorias.find((c) => c.categoria === 'sustentacao')?.segundos
  const pct = (v: number | null | undefined) => (v == null ? SEM_DADO_AINDA : fmtPct(v, 1))
  const base = cap.base
  return (
    <ul
      aria-label={CARTOES_TOPO.rotulo}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      data-testid="cartoes-topo"
    >
      <Cartao titulo={CARTOES_TOPO.horas} valor={fmtHoras(cap.total.trabalhadas)}>
        <Variacao valor={base?.variacao.trabalhadas} unidade="h" />
      </Cartao>
      <Cartao titulo={CARTOES_TOPO.evolucao} valor={pct(evolucao?.pct)}>
        <Variacao valor={evolucao?.variacaoPp} unidade="p.p." />
      </Cartao>
      <Cartao titulo={CARTOES_TOPO.sustentacao} valor={pct(sust?.pct)}>
        {sustH !== undefined && <span className="text-xs text-texto-2">{fmtHoras(sustH)}</span>}
        <Variacao valor={sust?.variacaoPp} unidade="p.p." />
      </Cartao>
      <Cartao titulo={CARTOES_TOPO.cobertura} valor={pct(cap.total.coberturaPct)}>
        <Variacao valor={base?.variacao.coberturaPp} unidade="p.p." />
        <span className="text-xs text-texto-2">
          {legendaCobertura(fmtHM(cap.tetoApontadasPorDiaSegundos))}
        </span>
      </Cartao>
    </ul>
  )
}
