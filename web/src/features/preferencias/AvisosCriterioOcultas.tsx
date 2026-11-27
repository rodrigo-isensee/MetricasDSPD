import { marcasCriterioLigadas } from '@/lib/marcasCriterio'
import { fmtData } from '@/lib/formatar'
import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { nomeComCodigo } from '@/content/termos'
import { useCriterios } from '@/data'
import type { PreferenciasPainel } from '@/components/ui/PreferenciasPainel'

/** Texto do aviso: datas em ordem crescente; com 4 ou mais versões, a contagem e só a mais recente (D1). */
export function textoAvisoCriterio(nome: string, datas: readonly string[]): string {
  const f = datas.map(fmtData)
  const n = f.length
  if (n === 1) return `Critério alterado em ${nome} (oculta) em ${f[0]}.`
  if (n === 2) return `Critério alterado 2 vezes em ${nome} (oculta): em ${f[0]} e em ${f[1]}.`
  if (n === 3)
    return `Critério alterado 3 vezes em ${nome} (oculta): em ${f[0]}, ${f[1]} e ${f[2]}.`
  return `Critério alterado ${n} vezes em ${nome} (oculta); a última em ${f[n - 1]}.`
}

/** Mudança de critério em métrica oculta nunca some: um aviso por cartão, com "Mostrar X" (CA-11, D1). */
export function AvisosCriterioOcultas({ p }: { p: PreferenciasPainel }) {
  const criterios = useCriterios().data ?? []
  const versoes = marcasCriterioLigadas() ? criterios : []
  const avisos = p.cartoes
    .filter((c) => p.ocultos.has(c.id))
    .map((c) => {
      const porId = new Map<string, string>()
      for (const v of versoes) {
        if (v.afeta.some((m) => c.metricas.includes(m))) porId.set(v.id, v.data)
      }
      return { c, datas: [...porId.values()].sort() }
    })
    .filter((a) => a.datas.length > 0)
  if (avisos.length === 0) return null
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0" data-testid="avisos-criterio-ocultas">
      {avisos.map(({ c, datas }) => (
        <li key={c.id}>
          <div
            role="note"
            className="flex flex-wrap items-center gap-2 rounded-md border border-atencao bg-atencao-fundo px-3 py-2 text-sm text-texto"
          >
            <Icone nome="alerta" className="size-4 text-atencao" />
            <span>{textoAvisoCriterio(nomeComCodigo(c.rotulo, c.codigo), datas)}</span>
            <Botao
              className="[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
              onClick={() => p.mostrar(c.id)}
            >
              Mostrar {nomeComCodigo(c.rotulo, c.codigo)} nesta visita
            </Botao>
          </div>
        </li>
      ))}
    </ul>
  )
}
