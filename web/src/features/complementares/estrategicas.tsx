import type { FiltrosFluxo, ResultadoE6, ResultadoE7, ResultadoE8 } from '@metricas-dspd/contratos'
import { Barras, Dispersao, type FormaPonto } from '@/components/charts'
import { AmostraInsuficiente, Icone, TabelaDados, celula } from '@/components/ui'
import { useMetrica } from '@/data'
import { fmtData, fmtInteiro, fmtNumero, plural, semanasDoIntervalo } from '@/lib/formatar'
import { textoTaxa } from '@/features/painel/propsCartao'
import { CartaoComplementar } from './CartaoComplementar'
import { Leia } from './comuns'

interface P {
  filtros: FiltrosFluxo
}

const dias = (n: number) => `${fmtInteiro(n)} ${plural(n, 'dia útil', 'dias úteis')}`

/** Faixas de espera do E9, na ordem do contrato (limite superior inclusivo). */
const FAIXAS_E9 = ['0–30', '31–90', '91–180', 'mais de 180'] as const
/** Coluna da faixa, derivada da idade (limites do contrato: 30, 90 e 180), não do texto da faixa. */
const colunaE9 = (idade: number): number => (idade > 180 ? 3 : idade > 90 ? 2 : idade > 30 ? 1 : 0)
const formaE9 = (idade: number): FormaPonto =>
  idade > 180 ? 'triangulo' : idade > 90 ? 'losango' : 'circulo'

/** E9: projetos aprovados e ainda não iniciados. Retrato do dia; P85 de referência de um segmento só, com todos os projetos. */
export function CartaoE9({ filtros }: P) {
  const q = useMetrica('E9', filtros)
  const d = q.dados
  const projetos = d?.projetos ?? []
  const mais = projetos.reduce((m, p) => Math.max(m, p.idadeDiasUteis), 0)
  const acima90 = projetos.filter((p) => p.idadeDiasUteis > 90).length
  const n = projetos.length
  return (
    <CartaoComplementar
      id="E9"
      q={q}
      semTabela
      baseVariante="censo"
      aplicaveis={['sistema']}
      className="lg:col-span-12"
      leitura={
        d && n > 0
          ? `${fmtInteiro(n)} ${plural(n, 'projeto aprovado ainda não começou', 'projetos aprovados ainda não começaram')}. O mais antigo espera há ${dias(Math.round(mais))}; ${fmtInteiro(acima90)} ${plural(acima90, 'espera', 'esperam')} há mais de 90.`
          : undefined
      }
    >
      {(r) => {
        const maisAntigosPrimeiro = [...r.projetos].sort(
          (a, b) => b.idadeDiasUteis - a.idadeDiasUteis,
        )
        const ref = r.referenciaP85
        const referencias =
          ref.status === 'ok'
            ? [
                {
                  valor: ref.valor.p85,
                  rotulo: `P85 do tempo antes do início dos projetos concluídos (E1): ${fmtNumero(ref.valor.p85, 0)} dias úteis`,
                  traco: 'tracejado' as const,
                },
              ]
            : []
        const grafico = (
          <div className="mt-3 flex flex-col gap-3">
            {r.projetos.length > 0 && (
              <Dispersao
                descricao={`Idade em dias úteis dos ${fmtInteiro(r.projetos.length)} projetos aguardando início, por faixa de espera`}
                eixoX={{ tipo: 'categorias', categorias: FAIXAS_E9 }}
                rotuloY="Espera (dias úteis)"
                {...(ref.status === 'insuficiente' ? { poucosItens: ref.n } : {})}
                pontos={r.projetos.map((p) => ({
                  id: p.cardId,
                  x: colunaE9(p.idadeDiasUteis),
                  y: p.idadeDiasUteis,
                  forma: formaE9(p.idadeDiasUteis),
                  rotulo: `${p.codigo} ${p.titulo}`,
                }))}
                referencias={referencias}
                legendaFormas={{
                  circulo: 'até 90 dias úteis',
                  losango: '91 a 180',
                  triangulo: 'mais de 180',
                }}
                altura={260}
              />
            )}
            {ref.status === 'insuficiente' && (
              <p
                className="inline-flex items-center gap-1 rounded-md border border-borda bg-superficie-2 p-2 text-sm text-texto-2"
                data-testid="e9-sem-referencia"
              >
                <Icone nome="info" className="size-4" />
                Sem referência: menos de 20 projetos concluídos ({fmtInteiro(ref.n)} de 20). É
                esperado concluir poucos projetos.
              </p>
            )}
          </div>
        )
        return (
          <div className="flex flex-col gap-3">
            {grafico}
            <TabelaDados
              busca
              codigo="E9"
              legenda="Projetos aprovados e ainda não iniciados; Ordem inicial: do mais antigo para o mais novo"
              ordemPadrao="Ordem inicial: do mais antigo para o mais novo"
              colunas={[
                { chave: 'p', titulo: 'Projeto', ordenar: 'texto' },
                { chave: 't', titulo: 'Tipo', ordenar: 'texto' },
                { chave: 'a', titulo: 'Aprovado em', ordenar: 'data' },
                {
                  chave: 'e',
                  titulo: 'Espera (dias úteis)',
                  alinhar: 'direita',
                  ordenar: 'numero',
                  barra: true,
                },
              ]}
              linhas={maisAntigosPrimeiro.map((p) => ({
                p: `${p.codigo} ${p.titulo}`,
                t: p.tipo,
                a: celula(fmtData(p.criadoEm), p.criadoEm),
                e: celula(fmtInteiro(Math.round(p.idadeDiasUteis)), Math.round(p.idadeDiasUteis)),
              }))}
            />
            <Leia>
              A espera conta da criação do card de projeto, que nasce com a aprovação na comissão.
              Retrato do dia: o filtro de período não se aplica. Leia junto com o lead time de
              projetos (E1) e as iniciadas × concluídas (E4).
            </Leia>
          </div>
        )
      }}
    </CartaoComplementar>
  )
}

const formaE6 = (replanejamentos: number): FormaPonto =>
  replanejamentos >= 2 ? 'triangulo' : replanejamentos === 1 ? 'losango' : 'circulo'

function leituraE6(d: ResultadoE6): string | undefined {
  const n = d.projetos.length
  if (n === 0) return undefined
  const atrasos = d.projetos.filter((p) => p.deslizeDiasUteis > 0).map((p) => p.deslizeDiasUteis)
  const replan = d.projetos.filter((p) => p.replanejamentos > 0).length
  const naData = n - atrasos.length
  const parte1 =
    naData === 0
      ? n === 1
        ? 'O projeto concluído no período não saiu na data comprometida.'
        : `Nenhum dos ${fmtInteiro(n)} projetos concluídos no período saiu na data comprometida.`
      : `${fmtInteiro(naData)} de ${fmtInteiro(n)} ${plural(n, 'projeto concluído', 'projetos concluídos')} no período ${plural(n, 'saiu', 'saíram')} na data comprometida.`
  const todos = naData === 0
  const menor = atrasos.reduce((a, b) => Math.min(a, b), Infinity)
  const maior = atrasos.reduce((a, b) => Math.max(a, b), -Infinity)
  const parte2 =
    atrasos.length === 0
      ? ' Nenhum atrasou;'
      : menor === maior
        ? ` ${todos ? (n === 1 ? 'Ele atrasou' : 'Todos atrasaram') : plural(atrasos.length, 'O outro atrasou', 'Os demais atrasaram')} ${dias(maior)};`
        : ` ${todos ? 'Todos atrasaram' : 'Os demais atrasaram'} de ${fmtInteiro(menor)} a ${dias(maior)};`
  return `${parte1}${parte2} ${fmtInteiro(replan)} ${plural(replan, 'teve', 'tiveram')} a data replanejada ao menos uma vez.`
}

/** Do menor para o maior deslize (o contrato não traz a data de conclusão); empate pelo id do card (`cardId`), ordem estável. */
const ordenarPorDeslize = <T extends { deslizeDiasUteis: number; cardId: string }>(
  l: readonly T[],
) =>
  [...l].sort((a, b) => a.deslizeDiasUteis - b.deslizeDiasUteis || a.cardId.localeCompare(b.cardId))

/** E6: deslize de cada projeto concluído em relação à data comprometida (a registrada no compromisso). */
/** E6: projeto concluído sem data comprometida fica fora da conta; a nota vale no corpo e no estado vazio (K-373). */
function notaSemDataE6(n: number, vazio = false) {
  if (n <= 0) return null
  return (
    <Leia>
      {vazio && 'Fora da conta: '}
      {fmtInteiro(n)}{' '}
      {plural(
        n,
        vazio
          ? 'projeto concluído sem data comprometida registrada.'
          : 'projeto concluído sem data comprometida registrada ficou fora desta conta.',
        vazio
          ? 'projetos concluídos sem data comprometida registrada.'
          : 'projetos concluídos sem data comprometida registrada ficaram fora desta conta.',
      )}
    </Leia>
  )
}

export function CartaoE6({ filtros }: P) {
  const q = useMetrica('E6', filtros)
  const d = q.dados
  return (
    <CartaoComplementar
      id="E6"
      q={q}
      semTabela
      baseVariante={d?.naData.status === 'ok' ? 'ok' : 'insuficiente'}
      aplicaveis={['sistema', 'periodo']}
      className="lg:col-span-12"
      leitura={d ? leituraE6(d) : undefined}
      complementoVazio={(r) => notaSemDataE6(r.semData, true)}
    >
      {(r) => {
        const projetos = ordenarPorDeslize(r.projetos)
        return (
          <div className="flex flex-col gap-3">
            {r.naData.status === 'ok' ? (
              <p className="text-sm" data-testid="e6-estatistica">
                {textoTaxa(r.naData)} dos projetos concluídos saíram na data comprometida (
                {fmtInteiro(r.naData.k)} de {fmtInteiro(r.naData.n)}).
                {r.deslize.status === 'ok' &&
                  ` Deslize: P50 ${dias(r.deslize.valor.p50)} e P85 ${dias(r.deslize.valor.p85)}.`}
              </p>
            ) : (
              <AmostraInsuficiente
                n={r.naData.n}
                unidade={r.base.unidade}
                codigo="E6"
                oQue="O percentual e os percentis do deslize"
                variante="lenta"
                entidade="projetos"
                {...(r.base.janela
                  ? {
                      janela: {
                        unidade: 'semanas' as const,
                        quantidade: semanasDoIntervalo(r.base.janela),
                      },
                    }
                  : {})}
              />
            )}
            {projetos.length > 0 && (
              <Dispersao
                descricao={`Deslize em dias úteis de ${fmtInteiro(projetos.length)} projetos concluídos em relação à data comprometida`}
                eixoX={{ tipo: 'categorias', categorias: projetos.map((p) => p.codigo) }}
                rotuloY="Deslize (dias úteis)"
                {...(r.naData.status === 'insuficiente' ? { poucosItens: r.naData.n } : {})}
                pontos={projetos.map((p, i) => ({
                  id: p.cardId,
                  x: i,
                  y: p.deslizeDiasUteis,
                  forma: formaE6(p.replanejamentos),
                  rotulo: `${p.codigo} ${p.titulo} · ${p.replanejamentos} ${plural(p.replanejamentos, 'replanejamento', 'replanejamentos')}`,
                }))}
                referencias={[{ valor: 0, rotulo: 'data comprometida', traco: 'solido' }]}
                legendaFormas={{
                  circulo: 'nenhum replanejamento',
                  losango: '1 replanejamento',
                  triangulo: '2 ou mais',
                }}
                altura={280}
              />
            )}
            <TabelaDados
              busca
              codigo="E6"
              legenda="Deslize por projeto concluído; Ordem inicial: do menor para o maior (negativo = antes da data comprometida; 0 = na data)"
              ordemPadrao="Ordem inicial: do menor para o maior"
              colunas={[
                { chave: 'p', titulo: 'Projeto', ordenar: 'texto' },
                {
                  chave: 'd',
                  titulo: 'Deslize (dias úteis)',
                  alinhar: 'direita',
                  ordenar: 'numero',
                },
                { chave: 'r', titulo: 'Replanejamentos', alinhar: 'direita', ordenar: 'numero' },
              ]}
              linhas={projetos.map((p) => ({
                p: `${p.codigo} ${p.titulo}`,
                d: celula(fmtInteiro(p.deslizeDiasUteis), p.deslizeDiasUteis),
                r: celula(fmtInteiro(p.replanejamentos), p.replanejamentos),
              }))}
            />
            {notaSemDataE6(r.semData)}
            <Leia>
              Data comprometida: a registrada no compromisso; mudanças posteriores contam como
              replanejamentos. Tolerância zero: entregar até a data é cumprir. Leia junto com a
              previsão de término (E5) e o avanço real e escopo (T9).
            </Leia>
          </div>
        )
      }}
    </CartaoComplementar>
  )
}

/**
 * K-794: o E7 aceita as duas formas de `natureza` (a antiga e a do T3, que o back passa a devolver). As oito chaves têm
 * cor e padrão próprios e só as que vierem na resposta entram na barra e na legenda.
 */
const NATUREZAS = [
  { chave: 'Sustentação', cor: 1, padrao: 'liso' },
  { chave: 'Evolução', cor: 2, padrao: 'hachura' },
  { chave: 'Projetos', cor: 3, padrao: 'pontos' },
  { chave: 'Dívida técnica', cor: 4, padrao: 'listras' },
  { chave: 'Produto', cor: 5, padrao: 'liso' },
  { chave: 'Habilitador', cor: 6, padrao: 'hachura' },
  { chave: 'Correção em produção', cor: 8, padrao: 'pontos' },
  { chave: 'Saúde técnica e de processo', cor: 9, padrao: 'listras' },
] as const

const NATUREZAS_T3 = NATUREZAS.slice(4)

/** A natureza chega como texto: a forma nova não consta ainda no contrato instalado (0.6.0). */
const nomeNatureza = (x: { natureza: string }): string => x.natureza

function naturezasDoE7(d: ResultadoE7) {
  const vindas = new Set(d.sistemas.flatMap((s) => s.porNatureza.map(nomeNatureza)))
  const presentes = NATUREZAS.filter((n) => vindas.has(n.chave))
  return presentes.length > 0 ? presentes : NATUREZAS_T3
}

/** Participação do sistema: a publicada (20 ou mais) ou a de 1 a 19 entregas (K-658 L7b); o front não calcula. */
const participacaoDe = (s: ResultadoE7['sistemas'][number]) =>
  s.participacao ?? s.participacaoAmostraPequena?.valor ?? null

function leituraE7(d: ResultadoE7): string | undefined {
  const s = d.sistemas[0]
  if (!s) return undefined
  const p = participacaoDe(s)
  if (!p)
    return `${fmtInteiro(d.total)} ${plural(d.total, 'entrega', 'entregas')} no período, mas nenhum percentual por sistema foi publicado: só a contagem por sistema.`
  const nova = s.porNatureza.find((x) => nomeNatureza(x) === 'Correção em produção')
  const achada = nova ?? s.porNatureza.find((x) => nomeNatureza(x) === 'Sustentação')
  const sust = achada?.taxa
  const nome = nova ? 'correção em produção' : 'sustentação'
  return `O sistema ${s.sistema} ficou com ${textoTaxa(p)} das entregas do período${sust?.status === 'ok' ? `, ${textoTaxa(sust)} delas de ${nome}` : ''}.`
}

/**
 * E7: participação de cada sistema nas entregas do período (decisão D2 = A: sem valores monetários, mesmo que a
 * API ainda devolva os campos de custo; eles nunca são lidos aqui).
 */
export function CartaoE7({ filtros }: P) {
  const q = useMetrica('E7', filtros)
  const d = q.dados
  return (
    <CartaoComplementar
      id="E7"
      q={q}
      semTabela
      baseVariante="ok"
      aplicaveis={['sistema', 'periodo']}
      leitura={d ? leituraE7(d) : undefined}
    >
      {(r) => {
        const rotulo = (s: ResultadoE7['sistemas'][number]) => {
          const p = participacaoDe(s)
          if (p?.status === 'ok')
            return `${s.sistema} · ${textoTaxa(p)} (${fmtInteiro(s.entregas)})`
          return p
            ? `${s.sistema} · ${textoTaxa(p)}`
            : `${s.sistema} · ${fmtInteiro(s.entregas)} de ${fmtInteiro(r.total)}`
        }
        const naturezas = naturezasDoE7(r)
        return (
          <div className="flex flex-col gap-3">
            {r.sistemas.length > 0 && r.sistemas.every((x) => !participacaoDe(x)) && (
              <AmostraInsuficiente
                n={r.total}
                unidade={r.base.unidade}
                codigo="E7"
                oQue="A participação percentual"
              />
            )}
            {r.sistemas.length > 0 && (
              <Barras
                descricao="Participação de cada sistema nas entregas do período, dividida por natureza"
                orientacao="horizontal"
                modo="percentual"
                unidade="% das entregas do sistema"
                larguraRotulos={190}
                agrupar={{ substantivo: 'sistemas', unidade: 'entregas' }}
                categorias={r.sistemas.map((s) => ({
                  rotulo: rotulo(s),
                  total: s.entregas,
                  contagens: Object.fromEntries(
                    naturezas.map((n) => {
                      const t = s.porNatureza.find((x) => nomeNatureza(x) === n.chave)?.taxa
                      return [n.chave, t?.k ?? 0]
                    }),
                  ),
                  valores: Object.fromEntries(
                    naturezas.map((n) => {
                      const t = s.porNatureza.find((x) => nomeNatureza(x) === n.chave)?.taxa
                      return [n.chave, t?.status === 'ok' ? t.pct : null]
                    }),
                  ),
                }))}
                series={naturezas.map((n) => ({
                  chave: n.chave,
                  rotulo: n.chave,
                  cor: n.cor,
                  padrao: n.padrao,
                }))}
              />
            )}
            <TabelaDados
              busca
              codigo="E7"
              ordemPadrao="Ordem inicial: do sistema com mais entregas para o com menos"
              legenda="Entregas e participação por sistema; Ordem inicial: do sistema com mais entregas para o com menos; sistemas com menos de 20 entregas trazem o aviso de amostra pequena"
              colunas={[
                { chave: 's', titulo: 'Sistema', ordenar: 'texto' },
                {
                  chave: 'p',
                  titulo: 'Participação nas entregas',
                  alinhar: 'direita',
                  ordenar: 'numero',
                },
                {
                  chave: 'e',
                  titulo: 'Entregas',
                  alinhar: 'direita',
                  ordenar: 'numero',
                  barra: true,
                },
              ]}
              amostraInsuficiente={(i) => r.sistemas[i]?.participacao?.status !== 'ok'}
              linhas={r.sistemas.map((s) => ({
                s: s.sistema,
                p: (() => {
                  const p = participacaoDe(s)
                  return p
                    ? celula(textoTaxa(p), p.pct ?? null)
                    : celula(
                        `${fmtInteiro(s.entregas)} de ${fmtInteiro(r.total)} (percentual não publicado)`,
                        null,
                      )
                })(),
                e: celula(fmtInteiro(s.entregas), s.entregas),
              }))}
            />
            <Leia>
              Participação por contagem de demandas entregues, sem subtarefa. Nunca horas apontadas.
              Não inclui os chamados da sustentação (Acelerato), que estão no S12. Leia junto com a
              alocação da capacidade (T3) e a capacidade por objetivo (E2).
            </Leia>
          </div>
        )
      }}
    </CartaoComplementar>
  )
}

function leituraE8(d: ResultadoE8): string | undefined {
  if (d.recortePequeno || !d.faixas) return undefined
  const u = d.faixas.uma
  return `${fmtInteiro(u)} dos ${fmtInteiro(d.sistemasComEntrega)} sistemas com entregas nos últimos ${fmtInteiro(d.janelaMeses)} meses ${plural(u, 'teve', 'tiveram')} todas as entregas feitas por uma única pessoa.`
}

/** E8: só a contagem de sistemas por faixa de pessoas (R-1 = B): nenhum sistema nem pessoa é nomeado. */
export function CartaoE8({ filtros }: P) {
  const q = useMetrica('E8', filtros)
  const d = q.dados
  return (
    <CartaoComplementar
      id="E8"
      q={q}
      semTabela
      baseVariante="censo"
      aplicaveis={[]}
      leitura={d ? leituraE8(d) : undefined}
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <p
            className="inline-flex items-center gap-1 text-sm font-semibold text-texto"
            data-testid="e8-selo"
          >
            <Icone nome="info" className="size-4" />
            Mede risco de continuidade do parque. Não mostra nem avalia pessoas.
          </p>
          {r.recortePequeno || !r.faixas ? (
            <div
              className="rounded-md border border-borda bg-superficie-2 p-3 text-sm text-texto"
              data-testid="e8-recorte-pequeno"
            >
              <p className="font-semibold">
                Recorte pequeno demais para mostrar a concentração sem identificar pessoas.
              </p>
              <p className="mt-1 text-texto-2">
                Há {fmtInteiro(r.sistemasComEntrega)}{' '}
                {plural(r.sistemasComEntrega, 'sistema com entregas', 'sistemas com entregas')}; as
                faixas ficam ocultas.
              </p>
            </div>
          ) : (
            <>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3" data-testid="e8-faixas">
                {[
                  ['Sistemas com entregas de 1 pessoa', r.faixas.uma],
                  ['de 2 pessoas', r.faixas.duas],
                  ['de 3 ou mais', r.faixas.tresOuMais],
                ].map(([titulo, n]) => (
                  <div key={titulo as string}>
                    <dt className="text-sm text-texto-2">{titulo}</dt>
                    <dd className="m-0 text-3xl font-bold">{fmtInteiro(n as number)}</dd>
                  </div>
                ))}
              </dl>
              <Barras
                descricao={`${fmtInteiro(r.sistemasComEntrega)} sistemas com entregas, por faixa de pessoas que entregaram`}
                orientacao="horizontal"
                modo="percentual"
                unidade="sistemas"
                altura={110}
                categorias={[
                  {
                    rotulo: 'Sistemas',
                    valores: {
                      uma: r.faixas.uma,
                      duas: r.faixas.duas,
                      tres: r.faixas.tresOuMais,
                    },
                  },
                ]}
                series={[
                  { chave: 'uma', rotulo: '1 pessoa', cor: 2, padrao: 'hachura' },
                  { chave: 'duas', rotulo: '2 pessoas', cor: 5, padrao: 'pontos' },
                  { chave: 'tres', rotulo: '3 ou mais', cor: 1, padrao: 'liso' },
                ]}
              />
            </>
          )}
          <Leia>
            Janela de {fmtInteiro(r.janelaMeses)} meses, fixa. O número de pessoas por sistema chega
            já contado: nenhum nome de pessoa nem de sistema aparece aqui. Leia junto com as
            entregas por sistema (E7).
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}
