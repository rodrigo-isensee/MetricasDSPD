import { useState } from 'react'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  contagemDaAmostra,
  Dica,
  SeloAmostraPequena,
} from '@/components/ui'
import { fmtInteiro, fmtPct } from '@/lib/formatar'
import { NOTAS_TATICO } from '../notas'
import { propsCartao } from '@/features/painel/propsCartao'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

type Contagem = 'itens' | 'tempo'

type Medida = {
  quantidade: number
  pct: number | null
  pctAmostraPequena?: { n: number; valor: number } | undefined
}

/** K-658 L4a (4a/11a): o percentual publicado, ou o valor de 1 a 19 que o servidor manda no irmão, com o n. */
const valorDe = (m: Medida): { pct: number; pequena: { n: number } | null } | null =>
  m.pct !== null
    ? { pct: m.pct, pequena: null }
    : m.pctAmostraPequena
      ? { pct: m.pctAmostraPequena.valor, pequena: { n: m.pctAmostraPequena.n } }
      : null

export function CartaoT3({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T3', filtros)
  const [contagem, setContagem] = useState<Contagem>('itens')
  const d = q.dados
  const ok = d?.status === 'ok'
  const med = (n: NonNullable<typeof d>['naturezas'][number]) => n[contagem]
  const publicadas = d
    ? d.naturezas.flatMap((n) => {
        const v = valorDe(med(n))
        return v ? [{ n, v }] : []
      })
    : []
  const algumaSemValor = !!d && d.naturezas.some((n) => valorDe(med(n)) === null && n.abaixoDe20)
  const algumaPequena = publicadas.some(({ v }) => v.pequena)
  const leitura = !d
    ? undefined
    : ok
      ? `O cartão mostra como as entregas se dividiram entre as fatias, sem comparar com combinado.${algumaPequena ? ' Fatia com amostra pequena traz o selo e o número de itens: leia como indício.' : ''}${algumaSemValor ? ' Fatia sem percentual mostra só a contagem; a soma dos percentuais mostrados fica abaixo de 100%.' : ''}`
      : publicadas.length > 0
        ? `Percentuais com amostra pequena, ${contagemDaAmostra(d.base.n, d.base.unidade)}: leia como indício.`
        : `Percentuais indisponíveis: amostra pequena, ${contagemDaAmostra(d.base.n, d.base.unidade)}.`
  const unidade = contagem === 'itens' ? 'itens' : 'dias úteis de ciclo (início à entrega)'
  // O número na tela é o arredondado (fmtInteiro): o singular segue o valor exibido, não o bruto fracionário.
  const unidadeDe = (q: number) =>
    contagem === 'itens'
      ? Math.round(q) === 1
        ? 'item'
        : 'itens'
      : Math.round(q) === 1
        ? 'dia útil de ciclo (início à entrega)'
        : unidade
  return (
    <CartaoMetrica
      {...propsCartao('T3', q, NOTAS_TATICO.T3)}
      {...(d && !ok ? { baseVariante: 'insuficiente' as const } : {})}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-6"
      acoes={
        <fieldset className="flex flex-wrap items-center gap-1 text-sm">
          <legend className="sr-only">Contar por</legend>
          <span aria-hidden="true">Contar por:</span>
          {(
            [
              ['itens', 'Itens'],
              ['tempo', 'Tempo de ciclo'],
            ] as const
          ).map(([v, r]) => (
            <label key={v} className="alvo flex cursor-pointer items-center gap-1 rounded px-1">
              <input
                type="radio"
                name="t3-contagem"
                className="size-4 accent-[var(--acento)]"
                checked={contagem === v}
                onChange={() => setContagem(v)}
              />
              {r}
            </label>
          ))}
          <Dica texto="'Tempo de ciclo' soma os dias úteis do início do trabalho à entrega, com filas e bloqueios dentro (não é só o bloco Execução do T1). Use quando os itens têm tamanhos muito diferentes." />
        </fieldset>
      }
    >
      {d && (
        <div className="flex flex-col gap-3">
          {ok && publicadas.length === 0 ? (
            <p className="text-sm" data-testid="t3-sem-fatia">
              Nenhuma fatia tem percentual publicado: só a contagem de cada uma aparece abaixo.
            </p>
          ) : publicadas.length > 0 ? (
            <Barras
              descricao={`Divisão das entregas por fatia, realizado (${unidade})`}
              orientacao="horizontal"
              unidade="% das entregas"
              formatar={(v) => fmtPct(v)}
              categorias={publicadas.map(({ n, v }) => ({
                rotulo: v.pequena ? `${n.natureza} (amostra pequena)` : n.natureza,
                valores: { realizado: v.pct },
              }))}
              series={[{ chave: 'realizado', rotulo: 'Entregas', cor: 1, padrao: 'liso' } as const]}
            />
          ) : (
            <AmostraInsuficiente
              n={d.base.n}
              unidade={d.base.unidade}
              codigo="T3"
              oQue="Percentuais de alocação"
            />
          )}
          <ul className="flex flex-col gap-1 text-sm" aria-label="Divisão por fatia">
            {d.naturezas.map((n) => {
              const m = med(n)
              const v = valorDe(m)
              return (
                <li key={n.natureza} className="flex flex-wrap items-center gap-2">
                  <strong>{n.natureza}:</strong>
                  <span>
                    {v
                      ? `realizado ${fmtPct(v.pct)} · ${fmtInteiro(m.quantidade)} ${unidadeDe(m.quantidade)}`
                      : `${fmtInteiro(m.quantidade)} ${unidadeDe(m.quantidade)}${n.abaixoDe20 ? ' · amostra pequena' : ''}`}
                  </span>
                  {v?.pequena && (
                    <SeloAmostraPequena
                      n={v.pequena.n}
                      unidade={d.base.unidade}
                      efeito="A porcentagem pode mudar muito com poucas entregas."
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </CartaoMetrica>
  )
}
