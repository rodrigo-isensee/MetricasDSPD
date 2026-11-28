import { TIPOS_CARD, type BaseAmostral, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Histograma, SerieLinhas } from '@/components/charts'
import { AmostraInsuficiente, CartaoMetrica, NumeroGrande, SeletorLocal } from '@/components/ui'
import { useMetrica } from '@/data'
import { useParametroLocal } from '@/features/filtros'
import { fmtData, fmtInteiro, fmtMes, plural } from '@/lib/formatar'
import { NOTAS_OPERACIONAL } from '../notas'
import { mesEmAndamento } from '../tempo'
import { propsCartao, slug } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'

const VALORES = TIPOS_CARD.map(slug)

/** O10 mostra só a visão do time (decisão do dono): a base do DTO traz o complemento "na visão do cliente", que fica fora da tela. */
function baseSoDoTime(base: BaseAmostral): BaseAmostral {
  const { complemento: _fora, ...resto } = base
  return resto
}

/** O10: envelhecimento do backlog (dias corridos). O contador ">180 dias" é contagem e fica com n<20; histogramas e evolução somem. */
export function CartaoO10({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetrica('O10', filtros)
  const d = q.dados
  const [aba, setAba] = useParametroLocal('o10', VALORES, slug(TIPOS_CARD[0]))
  const evo = d?.evolucao.find((e) => slug(e.tipo) === aba)
  const leitura = d
    ? `${fmtInteiro(d.acimaDe180.time)} ${plural(d.acimaDe180.time, 'item está parado', 'itens estão parados')} há mais de 180 dias.`
    : undefined
  return (
    <CartaoMetrica
      {...propsCartao('O10', q, NOTAS_OPERACIONAL.O10)}
      {...(d ? { base: baseSoDoTime(d.base) } : {})}
      {...(leitura ? { leitura } : {})}
      {...(d ? { statusMeta: d.statusMeta } : {})}
      {...(d
        ? {
            selos: (
              <span className="rounded-full border border-borda bg-superficie-2 px-2 py-0.5 text-sm">
                {fmtInteiro(d.time.n)} itens não iniciados em {fmtData(d.referencia)}
              </span>
            ),
          }
        : {})}
      className="lg:col-span-12 xl:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-4">
          <NumeroGrande
            data-testid="o10-time-180"
            valor={fmtInteiro(d.acimaDe180.time)}
            rotulo="itens com mais de 180 dias"
            textoCompleto={`${fmtInteiro(d.acimaDe180.time)} itens com mais de 180 dias`}
          />
          <div>
            <h4 className="text-sm font-semibold">Tudo o que está registrado</h4>
            {d.time.histograma.status === 'ok' ? (
              <Histograma
                faixas={d.time.histograma.valor.faixas}
                unidadeX="dias corridos"
                descricao="Idade do backlog: tudo o que está registrado"
              />
            ) : (
              <AmostraInsuficiente
                n={d.time.histograma.n}
                unidade={d.base.unidade}
                codigo="O10-time"
                oQue="Histograma"
                className="mt-2"
              />
            )}
          </div>
          {d.time.histograma.status === 'ok' ? (
            <SeletorLocal
              codigo="O10"
              rotulo="Evolução por tipo"
              valor={aba}
              onChange={setAba}
              itens={d.evolucao.map((e) => ({ valor: slug(e.tipo), rotulo: e.tipo }))}
            >
              {evo && (
                <SerieLinhas
                  descricao={`Evolução mensal da idade do backlog: mediana e P85 (${evo.tipo})`}
                  unidade="dias"
                  formatarX={fmtMes}
                  pontos={evo.serie.map((s) => ({
                    x: s.mes,
                    valores: { p50: s.p50, p85: s.p85 },
                    emAndamento: mesEmAndamento(s.mes, d.referencia),
                  }))}
                  series={[
                    { chave: 'p50', rotulo: 'Mediana (P50)', cor: 1, traco: 'solido' },
                    { chave: 'p85', rotulo: 'P85', cor: 2, traco: 'tracejado' },
                  ]}
                  marcacoes={d.criterios.serie}
                  altura={200}
                />
              )}
            </SeletorLocal>
          ) : (
            <AmostraInsuficiente
              n={d.time.histograma.n}
              unidade={d.base.unidade}
              codigo="O10-evolucao"
              oQue="Evolução da idade do backlog"
            />
          )}
          <LeiaJunto id="o10" />
        </div>
      )}
    </CartaoMetrica>
  )
}
