import type { ReactNode } from 'react'
import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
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
    <span className="block text-xs tabular-nums text-texto-2">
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
      className="min-w-0 rounded-[14px] border border-t-4 border-borda border-t-[#212492] bg-superficie p-[17px] max-[440px]:p-3"
      data-testid="cartao-topo"
    >
      <h3 className="text-xs font-[650] text-texto-2">{titulo}</h3>
      <p className="my-[3px] text-[29px] font-bold tracking-[-1px] tabular-nums text-texto max-[440px]:text-[23px]">
        {valor}
      </p>
      {children}
    </li>
  )
}

const Descricao = ({ texto }: { texto: string }) => (
  <p className="m-0 text-xs text-texto-2">{texto}</p>
)

/** Quatro cartões do topo (HTML do dono). Tudo vem do DTO; sem o dado, "sem dado ainda". */
export function CartoesTopo({ dados }: { dados: RespostaCapacidadeV2 }) {
  const { capacidade: cap, investimento: inv } = dados.businessmap
  const grupo = (id: string) => inv.grupos?.find((g) => g.id === id)
  const evolucao = grupo('evolucao-adequacao')
  const sustentacao = grupo('sustentacao')
  const pct = (v: number | null | undefined) => (v == null ? SEM_DADO_AINDA : fmtPct(v, 1))
  const base = cap.base
  return (
    <ul
      aria-label={CARTOES_TOPO.rotulo}
      className="grid grid-cols-2 gap-3.5 min-[851px]:grid-cols-4"
      data-testid="cartoes-topo"
    >
      <Cartao titulo={CARTOES_TOPO.horas} valor={fmtHoras(cap.total.trabalhadas)}>
        <Variacao valor={base?.variacao.trabalhadas} unidade="h" />
        <Descricao texto={CARTOES_TOPO.descHoras} />
      </Cartao>
      <Cartao titulo={CARTOES_TOPO.evolucao} valor={pct(evolucao?.pct)}>
        <Variacao valor={evolucao?.variacaoPp} unidade="p.p." />
        <Descricao texto={CARTOES_TOPO.descEvolucao} />
      </Cartao>
      <Cartao titulo={CARTOES_TOPO.sustentacao} valor={pct(sustentacao?.pct)}>
        <Variacao valor={sustentacao?.variacaoPp} unidade="p.p." />
        <Descricao texto={CARTOES_TOPO.descSustentacao} />
      </Cartao>
      <Cartao titulo={CARTOES_TOPO.cobertura} valor={pct(cap.total.coberturaPct)}>
        <Variacao valor={base?.variacao.coberturaPp} unidade="p.p." />
        <Descricao texto={legendaCobertura(fmtHM(cap.tetoApontadasPorDiaSegundos))} />
      </Cartao>
    </ul>
  )
}
