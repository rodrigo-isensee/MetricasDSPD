import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, MapaCalor } from '@/components/charts'
import {
  CartaoMetrica,
  contagemDaAmostra,
  maioriaSemPrioridade,
  SemPrioridade,
  SeloAmostraPequena,
  StatusMeta,
} from '@/components/ui'
import { fmtData, fmtDiasUteis, fmtInteiro, fmtPct } from '@/lib/formatar'
import { META_ADERENCIA_SLE_PCT } from '@metricas-dspd/contratos'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { NOTAS_TATICO } from '../notas'
import { propsCartao } from '@/features/painel/propsCartao'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

type Classe = NonNullable<ReturnType<typeof useMetricaDoCartao<'T2'>>['dados']>['classes'][number]
const valorDe = (c: Classe) => {
  const t = c.dentroDoSle
  if (!t || t.n < 1 || t.pct === undefined) return null
  return { k: t.k, n: t.n, pct: t.pct }
}

// K-771 (decisão 11a): abaixo de 20 itens o prazo e o semáforo chegam nos campos de amostra pequena.
const sleDe = (c: Classe) => c.sle ?? c.sleAmostraPequena?.valor ?? null
const statusDe = (c: Classe) =>
  c.statusMeta === 'sem-referencia' && c.statusMetaAmostraPequena
    ? c.statusMetaAmostraPequena.valor
    : c.statusMeta

const ETAPAS = ['Fila', 'Espera', 'Execução', 'Homologação'] as const

// K-949 (UX 121-k949): o complemento "sem ciclo medido" some quando 0 ou nulo; maior que 0, vira frase própria.
export const fraseSemCiclo = (n: number): string =>
  n === 1
    ? '1 entrega ficou de fora porque não tem ciclo medido.'
    : `${fmtInteiro(n)} entregas ficaram de fora porque não têm ciclo medido.`

export function CartaoT2({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T2', filtros)
  const d = q.dados
  const classes = d?.classes ?? []
  const semCiclo = d?.base.complemento?.n ?? 0
  const { complemento: _fora, ...baseSemComplemento } = d?.base ?? {}
  // Decisão 11a: o valor aparece a partir de 1 item, com o selo de amostra pequena; quem manda o valor é o servidor.
  const publicadas = classes.flatMap((c) => {
    const t = valorDe(c)
    return t ? [{ c, t }] : []
  })
  const comSle = classes.filter((c) => c.sle)
  const leitura = publicadas.length
    ? publicadas
        .map(
          ({ c, t }) =>
            `${c.classe}: ${fmtPct(t.pct, 1)} das entregas ficaram dentro do prazo combinado (SLE).`,
        )
        .join(' ')
    : d
      ? maioriaSemPrioridade(d.semPrioridade)
        ? 'A maior parte dos cartões deste recorte está sem prioridade; nenhuma prioridade tem amostra suficiente para publicar a aderência ao prazo combinado (SLE).'
        : 'Nenhuma prioridade tem amostra suficiente para publicar a aderência ao prazo combinado (SLE).'
      : undefined
  return (
    <CartaoMetrica
      {...propsCartao('T2', q, NOTAS_TATICO.T2)}
      {...(d ? { base: baseSemComplemento as typeof d.base } : {})}
      {...(d && publicadas.length === 0 ? { baseVariante: 'insuficiente' as const } : {})}
      {...(leitura ? { leitura } : {})}
      {...(d ? { janelaPercentis: d.janelaPercentis, periodo: filtros.periodo } : {})}
      className="lg:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-3">
          {publicadas.length > 0 && (
            <Barras
              descricao="Percentual dentro do prazo combinado (SLE) por prioridade"
              orientacao="horizontal"
              unidade="%"
              formatar={(v) => fmtPct(v, 1)}
              categorias={publicadas.map(({ c, t }) => ({
                rotulo: c.classe,
                valores: { pct: t.pct },
              }))}
              series={[{ chave: 'pct', rotulo: 'Dentro do prazo combinado (SLE)', cor: 1 }]}
              referencias={[
                { valor: META_ADERENCIA_SLE_PCT, rotulo: `Meta ${META_ADERENCIA_SLE_PCT}%` },
              ]}
              semLegenda
            />
          )}
          <ul className="flex flex-col gap-2 text-sm" aria-label="Aderência por prioridade">
            {classes.map((c) => {
              const v = valorDe(c)
              const sle = sleDe(c)
              return (
                <li
                  key={c.classe}
                  className="flex flex-wrap items-center gap-2"
                  data-testid={`t2-${c.classe}`}
                >
                  <strong>{c.classe}:</strong>
                  {v ? (
                    <>
                      <span>
                        {fmtInteiro(v.k)} de {fmtInteiro(v.n)} entregues dentro do prazo combinado
                        (SLE)
                        {sle
                          ? ` de ${fmtDiasUteis(sle.diasUteis, 0)} (publicado em ${fmtData(sle.publicadoEm)}, provisório)`
                          : ''}
                        : <strong>{fmtPct(v.pct, 1)}</strong>
                      </span>
                      <StatusMeta status={statusDe(c)} />
                      {c.dentroDoSle?.status === 'insuficiente' && (
                        <SeloAmostraPequena
                          n={c.dentroDoSle.n}
                          unidade={d.base.unidade}
                          efeito="A porcentagem pode mudar muito com poucas entregas."
                        />
                      )}
                    </>
                  ) : (
                    <span>
                      {c.n >= 1 ? (
                        <>
                          Prazo combinado (SLE) não definido para esta prioridade (
                          {contagemDaAmostra(c.n, d.base.unidade)}).
                        </>
                      ) : (
                        'Sem entregas nesta prioridade no período.'
                      )}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
          {semCiclo > 0 && <p className="text-sm text-texto-2">{fraseSemCiclo(semCiclo)}</p>}
          <SemPrioridade {...d.semPrioridade} universo="entregues" codigo="T2" />
          {comSle.length > 0 && (
            <MapaCalor
              descricao="Nos itens que passaram do prazo, qual etapa durou mais? (contagem de itens)"
              rotuloLinhas="Prioridade"
              separada={{ coluna: 'Fila', frase: 'antes de o relógio começar' }}
              linhas={comSle.map((c) => c.classe)}
              colunas={[...ETAPAS]}
              valores={comSle.map((c) =>
                ETAPAS.map((e) => c.estouros.porEtapa.find((p) => p.etapa === e)?.contagem ?? 0),
              )}
            />
          )}
        </div>
      )}
      <LeiaJunto id="t2" />
    </CartaoMetrica>
  )
}
