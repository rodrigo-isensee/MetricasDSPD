import { contagemDaAmostra, Icone } from '@/components/ui'
import { fmtInteiro } from '@/lib/formatar'

/** "Amostra pequena: 12 chamados": ícone + texto com o número de chamados, sem o valor que o servidor não mandou (ADR 0039). */
export function TextoInsuficiente({ n, testid }: { n: number; testid?: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-atencao" data-testid={testid}>
      <Icone nome="alerta" className="size-3.5" />
      Amostra pequena: {contagemDaAmostra(n, 'chamados')}
    </span>
  )
}

/**
 * Pedido 105 (D2, P1 = B do dono): S5, S6 e S7 só contam os cinco fluxos do PROC; quantos chamados do período ficaram de fora vem do contrato
 * (`foraDoFluxo`). Some quando é zero (a base não separa fluxo, ou nenhum ficou de fora).
 */
export function NotaForaDoFluxo({
  n,
  testid,
  variante = 'proc',
  vazio = false,
}: {
  n: number
  testid: string
  /** `proc` (S5 e S6): só os cinco fluxos do PROC. `s7`: igual, mais o aviso de que a contagem passa do total de incidentes (K-764). `sem-fluxo` (S11): a regra da avaliação depende do fluxo do chamado. */
  variante?: 'proc' | 's7' | 'sem-fluxo'
  /** Cartão vazio: a nota abre com "Fora da conta:" (K-404). */
  vazio?: boolean
}) {
  if (n <= 0) return null
  const um = n === 1
  const fora = vazio ? '' : um ? 'ficou fora desta métrica: ' : 'ficaram fora desta métrica: '
  const texto =
    variante === 'sem-fluxo'
      ? `${um ? 'chamado' : 'chamados'} ${fora}${um ? 'não tem' : 'não têm'} fluxo definido ou ${um ? 'tem' : 'têm'} mais de um. Sem fluxo definido, não há regra de avaliação para ${um ? 'ele' : 'eles'}.`
      : `${um ? 'chamado' : 'chamados'} ${fora}${um ? 'é de outro fluxo, não tem fluxo ou tem mais de um.' : 'são de outro fluxo, não têm fluxo ou têm mais de um.'} A métrica vale só para os cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas).${variante === 's7' ? ' A métrica conta todos os tipos de chamado (incidente, requisição e outros), abertos ou encerrados no período, por isso o total deste cartão pode passar do número de incidentes.' : ''}`
  return (
    <p className="flex items-start gap-1 text-sm text-texto-2" data-testid={testid}>
      <Icone nome="info" className="mt-1 size-3.5 shrink-0" />
      {vazio && 'Fora da conta: '}
      {fmtInteiro(n)} {texto}
    </p>
  )
}
