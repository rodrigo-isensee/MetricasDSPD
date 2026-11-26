import { useEstadoColeta } from '@/data'

/** "12/11/2026" no fuso do projeto; texto vazio se a data não for lida (o aviso não depende dela). */
function dataMedida(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
}

/**
 * Aviso do K-598 (decisão 8a): o recorte da Sustentação são as 2 organizações do DSPD e o painel diz quantos
 * chamados ficaram fora. O número vem do back como está (campo `foraDoRecorte` do estado da coleta, contrato
 * 0.6.0): chamados com categoria de incidente das equipes do DSPD em outras organizações. Sem o campo (ainda
 * carregando, erro, sem medição) ou com zero, não mostra nada.
 */
export function AvisoForaDoRecorte() {
  const { data } = useEstadoColeta('acelerato')
  const fora = data?.foraDoRecorte
  if (!fora || fora.chamados <= 0) return null
  const n = fora.chamados
  const quando = dataMedida(fora.medidoEm)
  return (
    <p
      role="note"
      className="rounded-md border border-borda bg-superficie p-3 text-sm"
      data-testid="aviso-fora-do-recorte"
    >
      <strong>Fora do recorte:</strong>{' '}
      {n === 1 ? '1 chamado' : `${n.toLocaleString('pt-BR')} chamados`} com categoria de incidente{' '}
      {n === 1 ? 'das equipes do DSPD está' : 'das equipes do DSPD estão'} em outras organizações e{' '}
      {n === 1 ? 'não entra' : 'não entram'} nos números desta aba.
      {quando ? ` Medido em ${quando}.` : ''}
    </p>
  )
}
