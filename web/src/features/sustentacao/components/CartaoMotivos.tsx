import type { ReactNode } from 'react'
import { Barras } from '@/components/charts'
import { CartaoMetrica, SeloAmostraPequena, TabelaDados, celula } from '@/components/ui'
import { MOTIVO_OUTRO, type BaseAmostral } from '@metricas-dspd/contratos'
import type { CorGrafico } from '@/components/charts'
import { useParametroLocal } from '@/features/filtros'
import { fmtInteiro, fmtMes, fmtPct, plural } from '@/lib/formatar'
import type { CartaoMetricaProps } from '@/components/ui'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'

interface Motivo {
  motivo: string
  n: number
  pct: number | null
  /** Regra 4a: de 1 a 19 chamados o percentual vem aqui (o `pct` segue null); `n` é a base do percentual. */
  pctAmostraPequena?: { n: number; valor: number } | undefined
}
/** Valor mostrado: o `pct` publicado ou, de 1 a 19 chamados, o do irmão `AmostraPequena`; o front não calcula. */
const pctDe = (m: Motivo) => m.pct ?? m.pctAmostraPequena?.valor ?? null
/** De 1 a 19 chamados sem irmão `AmostraPequena`: nenhum percentual chegou, só as contagens (leitura do S5 e aviso da tabela). */
export const semPercentual = (total: number, motivos: readonly Motivo[]): boolean =>
  total > 0 && total < 20 && motivos.every((m) => pctDe(m) === null)
/** 20 ou mais chamados e nenhum percentual chegou (UX N2 A1): não é amostra pequena; o front só explica o traço. */
export const percentualIndisponivel = (total: number, motivos: readonly Motivo[]): boolean =>
  total >= 20 && motivos.length > 0 && motivos.every((m) => pctDe(m) === null)
interface Mes {
  mes: string
  emAndamento: boolean
  n: number
  motivos: readonly Motivo[]
}

const VISOES = ['distribuicao', 'evolucao'] as const

/** Cor fixa do motivo (K-605 L11b-e): posição na lista do contrato (cores 1 a 5), "Outro" no cinza 7; nunca a do ranking. */
export function corDoMotivo(dominio: readonly string[], motivo: string): CorGrafico {
  const i = dominio.indexOf(motivo)
  return motivo === MOTIVO_OUTRO || i < 0 || i > 4 ? 7 : ((i + 1) as CorGrafico)
}

/** Distribuição e evolução mensal de um domínio fechado (S5 e S6): de 1 a 19 chamados o percentual vem com o selo de amostra pequena. */
export function CartaoMotivos({
  chave,
  dominio,
  motivos,
  evolucao,
  estadoProps,
  base,
  total,
  tituloEixo,
  foco,
  extra,
  naoInformado,
}: {
  chave: 's5' | 's6'
  /** Lista fechada do contrato (MOTIVOS_*_PUBLICADOS): a posição fixa a cor; não é copiada aqui. */
  dominio: readonly string[]
  motivos: readonly Motivo[]
  evolucao: readonly Mes[]
  estadoProps: Omit<CartaoMetricaProps, 'children' | 'acoes'>
  base: BaseAmostral | undefined
  total: number
  /** Título do eixo da evolução (base do percentual). */
  tituloEixo: string
  /** Motivo destacado com o rótulo "Foco da meta". */
  foco?: string
  extra?: ReactNode
  naoInformado?: number
}) {
  const [visao, setVisao] = useParametroLocal(chave, VISOES, 'distribuicao')
  const sufixo = chave.toUpperCase()
  const mesesPequenos = evolucao.filter((e) => e.motivos.some((m) => m.pctAmostraPequena))
  return (
    <CartaoMetrica
      {...estadoProps}
      {...(base ? { base } : {})}
      className="lg:col-span-6"
      acoes={
        <div role="group" aria-label="Visão" className="flex flex-wrap gap-1 text-xs">
          {VISOES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={visao === v}
              onClick={() => setVisao(v)}
              className={`alvo rounded border px-2 ${visao === v ? 'border-acento bg-acento-fundo font-semibold' : 'border-borda-controle'}`}
            >
              {v === 'distribuicao' ? 'Distribuição' : 'Evolução mensal'}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {extra}
        {total < 20 && <SeloAmostraPequena n={total} unidade="chamado" />}
        {visao === 'distribuicao' ? (
          <>
            <Barras
              orientacao="horizontal"
              descricao={`Distribuição dos motivos (${sufixo})`}
              unidade="chamados"
              larguraRotulos={200}
              agrupar={{ substantivo: 'motivos', unidade: 'chamados' }}
              semLegenda
              categorias={motivos.map((m) => ({
                rotulo: m.motivo === foco ? `${m.motivo} (Foco da meta)` : m.motivo,
                valores: { n: m.n },
              }))}
              series={[{ chave: 'n', rotulo: 'Chamados', cor: 1 }]}
            />
            <TabelaDados
              busca
              unidade="motivos"
              codigo={`${sufixo}-detalhe`}
              legenda={`Motivos (${sufixo}): contagem e percentual; de 1 a 19 chamados o percentual vem com o aviso de amostra pequena e nunca é publicado para "Não informado"`}
              colunas={[
                { chave: 'm', titulo: 'Motivo', ordenar: 'texto' },
                {
                  chave: 'n',
                  titulo: 'Chamados',
                  alinhar: 'direita',
                  ordenar: 'numero',
                  barra: true,
                },
                { chave: 'p', titulo: '%', alinhar: 'direita', ordenar: 'numero' },
              ]}
              linhas={[
                ...motivos.map((m) => ({
                  m: m.motivo === foco ? `${m.motivo} (Foco da meta)` : m.motivo,
                  n: celula(fmtInteiro(m.n), m.n),
                  p: celula(pctDe(m) === null ? '—' : fmtPct(pctDe(m) as number, 0), pctDe(m)),
                })),
                ...(naoInformado !== undefined
                  ? [
                      {
                        m: 'Não informado',
                        n: celula(fmtInteiro(naoInformado), naoInformado),
                        p: celula('—', null),
                      },
                    ]
                  : []),
              ]}
            />
            {semPercentual(total, motivos) && (
              <p className="text-sm text-atencao" data-testid={`${chave}-sem-percentual`}>
                Percentuais não publicados: amostra pequena; as contagens permanecem.
              </p>
            )}
          </>
        ) : (
          <>
            {evolucao.length < 3 && (
              <p className="text-sm text-texto-2" data-testid={`${chave}-poucos-meses`}>
                Só há {evolucao.length} {evolucao.length === 1 ? 'mês' : 'meses'} com dado (
                {evolucao.map((e) => fmtMes(e.mes)).join(', ')}). Com poucos meses a evolução ainda
                não mostra tendência.
              </p>
            )}
            {mesesPequenos.length > 0 && (
              <SeloAmostraPequena
                texto={`Amostra pequena em ${mesesPequenos.map((e) => `${fmtMes(e.mes)} (${fmtInteiro(e.n)} ${plural(e.n, 'chamado', 'chamados')})`).join(', ')}.`}
              />
            )}
            <Barras
              descricao={`Evolução mensal dos motivos (${sufixo}), 100% empilhado`}
              unidade="%"
              tituloY={tituloEixo}
              modo="empilhado"
              formatar={(v) => fmtPct(v, 0)}
              categorias={evolucao.map((e) => ({
                rotulo: e.motivos.some((m) => m.pctAmostraPequena)
                  ? `${fmtMes(e.mes)} (amostra pequena)`
                  : fmtMes(e.mes),
                emAndamento: e.emAndamento,
                valores: Object.fromEntries(e.motivos.map((m) => [m.motivo, pctDe(m)])),
              }))}
              series={motivos.map((m) => ({
                chave: m.motivo,
                cor: corDoMotivo(dominio, m.motivo),
                rotulo: m.motivo === foco ? `${m.motivo} (Foco da meta)` : m.motivo,
              }))}
            />
          </>
        )}
        {percentualIndisponivel(total, motivos) && (
          <p className="text-sm text-atencao" data-testid={`${chave}-percentual-indisponivel`}>
            Percentuais indisponíveis neste momento; as contagens permanecem.
          </p>
        )}
        <LeiaJunto id={chave} />
      </div>
    </CartaoMetrica>
  )
}
