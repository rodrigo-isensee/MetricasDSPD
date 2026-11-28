import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, SerieLinhas } from '@/components/charts'
import { CartaoMetrica, NumeroGrande, SeloAmostraPequena } from '@/components/ui'
import { useMetrica } from '@/data'
import { fmtInteiro, fmtMes, plural } from '@/lib/formatar'
import { NOTAS_OPERACIONAL } from '../notas'
import { propsCartao, textoTaxa } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'

const GRUPOS = [
  { chave: 'contido', rotulo: 'Contido pela equipe', cor: 1, padrao: 'liso' },
  { chave: 'negocio', rotulo: 'Chegou ao negócio', cor: 2, padrao: 'liso' },
  { chave: 'producao', rotulo: 'Escapou para produção', cor: 3, padrao: 'liso' },
] as const

type DadosO15 = NonNullable<ReturnType<typeof useMetrica<'O15'>>['dados']>

/** Regra 4a: de 1 a 19 bugs a contagem vem no irmão, lido por si; sem ele, a fase fica sem número. */
const valorDaFase = (f: DadosO15['fases'][number]) =>
  f.contagem ?? f.contagemAmostraPequena?.valor ?? null

/** Só é chamada com duas ou mais fases (uma só tem texto próprio). */
function juntarNomes(nomes: string[]): string {
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`
}

/** `m` = `base.n` + `n`; vale 1 só com `base.n` = 0 e um bug fora (K-365): "1 de 1 bug". */
function textoFora(n: number, m: number): string {
  return n === 1
    ? `1 de ${fmtInteiro(m)} ${m === 1 ? 'bug' : 'bugs'} do período ficou fora desta conta: não tem fase de detecção na base.`
    : `${fmtInteiro(n)} de ${fmtInteiro(m)} bugs do período ficaram fora desta conta: não têm fase de detecção na base.`
}

/** Cada taxa tem a sua frase: com só um percentual publicado, o outro diz que está indisponível. */
function montarLeitura(d: DadosO15): string {
  const sem = `amostra pequena, ${fmtInteiro(d.base.n)} ${plural(d.base.n, 'bug', 'bugs')}`
  const contido =
    d.contencao.pct !== undefined
      ? `${textoTaxa(d.contencao)} dos bugs foram contidos antes da homologação`
      : `Percentual de contenção indisponível: ${sem}`
  const escapou =
    d.escape.pct !== undefined
      ? `${textoTaxa(d.escape)} chegaram à produção`
      : `percentual de escape indisponível: ${sem}`
  const taxas =
    d.contencao.pct === undefined && d.escape.pct === undefined
      ? `Percentuais indisponíveis: ${sem}.`
      : `${contido}; ${escapou}.`
  const nulas = d.fases.filter((f) => valorDaFase(f) === null).length
  if (nulas === 0) return taxas
  if (nulas < d.fases.length)
    return `${taxas} Fases sem contagem publicada aparecem sem número (—).`
  return d.base.n === 0
    ? `${taxas} Nenhum bug com fase de detecção no período.`
    : `${taxas} Nenhuma fase chegou a 20 bugs, por isso o gráfico não mostra contagens.`
}

/** Sem percentual: n = 0 diz "nenhum bug"; de 1 a 19, "poucos bugs" (sem repetir o mínimo, 11a). */
const semPct = (d: DadosO15) => (d.base.n === 0 ? 'nenhum bug' : 'poucos bugs')

/** O15: onde os bugs são encontrados, fases na ordem do processo. Sem meta nem status sobre o volume (E2). */
export function CartaoO15({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetrica('O15', filtros)
  const d = q.dados
  const leitura = d ? montarLeitura(d) : undefined
  const semContagem = d ? d.fases.filter((f) => valorDaFase(f) === null).map((f) => f.fase) : []
  const fasesPequenas = d
    ? d.fases.filter((f) => f.contagem === null && f.contagemAmostraPequena)
    : []
  const todasNulas = !!d && d.fases.length > 0 && semContagem.length === d.fases.length
  return (
    <CartaoMetrica
      {...propsCartao('O15', q, NOTAS_OPERACIONAL.O15)}
      {...(d && d.contencao.status === 'insuficiente'
        ? { baseVariante: 'insuficiente' as const }
        : {})}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-12 xl:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-4">
          <p className="text-sm font-medium" data-testid="o15-texto-fixo">
            O que se cobra é a taxa de escape, não o volume de bugs internos.
          </p>
          {d.bugsSemFase > 0 && (
            <p className="text-sm" data-testid="o15-fora">
              {textoFora(d.bugsSemFase, d.base.n + d.bugsSemFase)} O O15 conta só bugs ligados a um
              card da demanda; bug sem card da demanda, ligado a Sprint ou a item em backlog não
              entra.
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <NumeroGrande
                data-testid="o15-contencao"
                valor={textoTaxa(d.contencao)}
                rotulo={
                  d.contencao.pct !== undefined
                    ? 'taxa de contenção'
                    : `bugs contidos (sem percentual: ${semPct(d)})`
                }
                textoCompleto={`Taxa de contenção: ${textoTaxa(d.contencao)}`}
              />
              {d.contencao.status === 'insuficiente' && d.contencao.pct !== undefined && (
                <SeloAmostraPequena
                  n={d.contencao.n}
                  unidade={d.base.unidade}
                  efeito="Contenção. Use com cuidado."
                />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <NumeroGrande
                data-testid="o15-escape"
                valor={textoTaxa(d.escape)}
                rotulo={
                  d.escape.pct !== undefined
                    ? 'taxa de escape'
                    : `bugs em produção (sem percentual: ${semPct(d)})`
                }
                textoCompleto={`Taxa de escape: ${textoTaxa(d.escape)}`}
              />
              {d.escape.status === 'insuficiente' && d.escape.pct !== undefined && (
                <SeloAmostraPequena
                  n={d.escape.n}
                  unidade={d.base.unidade}
                  efeito="Escape. Use com cuidado."
                />
              )}
            </div>
          </div>
          {!todasNulas && (
            <Barras
              descricao="Bugs por fase de detecção, na ordem do processo"
              unidade="bugs"
              modo="empilhado"
              somaTotal
              categorias={d.fases.map((f) => ({
                rotulo: f.fase,
                valores: Object.fromEntries(
                  GRUPOS.map((g) => [g.chave, f.grupo === g.chave ? valorDaFase(f) : null]),
                ),
              }))}
              series={GRUPOS.map((g) => ({
                chave: g.chave,
                rotulo: g.rotulo,
                cor: g.cor,
                padrao: g.padrao,
              }))}
            />
          )}
          {fasesPequenas.map((f) => (
            <SeloAmostraPequena
              key={f.fase}
              n={f.contagemAmostraPequena?.n ?? 0}
              unidade={d.base.unidade}
              efeito={`Fase ${f.fase}. Use com cuidado.`}
            />
          ))}
          {semContagem.length > 0 && (
            <p className="text-sm" data-testid="o15-fases-sem-contagem">
              {semContagem.length === 1
                ? `Fase sem contagem publicada: ${semContagem[0]}.`
                : `Fases sem contagem publicada: ${juntarNomes(semContagem)}.`}
            </p>
          )}
          {d.contencao.status === 'ok' && (
            <SerieLinhas
              descricao="Contenção e escape por mês"
              unidade="%"
              formatarX={fmtMes}
              formatar={(v) => `${fmtInteiro(v)}%`}
              pontos={d.serieMensal.map((m) => ({
                x: m.mes,
                emAndamento: m.emAndamento,
                valores: {
                  contencao: m.contencao.status === 'ok' ? m.contencao.pct : null,
                  escape: m.escape.status === 'ok' ? m.escape.pct : null,
                },
              }))}
              series={[
                { chave: 'contencao', rotulo: 'Contenção', cor: 1, traco: 'solido' },
                { chave: 'escape', rotulo: 'Escape', cor: 2, traco: 'tracejado' },
              ]}
              marcacoes={d.criterios.serie}
              altura={200}
            />
          )}
          <LeiaJunto id="o15" />
        </div>
      )}
    </CartaoMetrica>
  )
}
