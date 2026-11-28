import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, marcaDoTipo, marcasDosTipos } from '@/components/charts'
import { CartaoMetrica, Icone, TabelaDados, celula } from '@/components/ui'
import { diffDias, fmtInteiro, fmtMes } from '@/lib/formatar'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { NOTAS_OPERACIONAL } from '../notas'
import { OUTROS_TIPOS, agruparTipos, notaOutrosTipos } from '../tiposOutros'
import { propsCartao } from '@/features/painel/propsCartao'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const SITUACAO = { cresce: 'A fila cresce', estavel: 'Estável', diminui: 'A fila diminui' } as const

/** O7: entrada x saída por tipo, um gráfico só, entrada e saída por mês lado a lado, empilhadas por tipo. Saldo acumulado conforme a decisão F4 (calculado na biblioteca). */
export function CartaoO7({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('O7', filtros)
  const d = q.dados
  const p = filtros.periodo
  // O cartão mostra no mínimo 6 meses; avisa quando o período escolhido é menor.
  const curto =
    p.tipo === '4s' || p.tipo === '12s' || (p.tipo === 'custom' && diffDias(p.de, p.ate) < 180)
  // A ordem (saldo acumulado decrescente, F4) vem da biblioteca.
  const ordenado = d?.porTipo ?? []
  // Mais de 6 tipos: os 5 maiores (entrada mais saída) e "Outros tipos"; a tabela traz todos.
  const { destino, reunidos } = agruparTipos(
    new Map(ordenado.map((t) => [t.tipo, t.entrou + t.saiu])),
  )
  // Um gráfico só: por mês, a barra de entrada e a de saída lado a lado, cada uma empilhada por tipo,
  // com a mesma cor e o mesmo padrão do tipo nas duas (uma série por tipo, uma legenda).
  const valoresDoMes = (mes: string, lado: 'entrada' | 'saida') => {
    const soma: Record<string, number | null> = {}
    for (const t of ordenado) {
      const v = t.meses.find((m) => m.mes === mes)?.[lado] ?? null
      const g = destino(t.tipo)
      soma[g] = v === null ? (soma[g] ?? null) : (soma[g] ?? 0) + v
    }
    return soma
  }
  const meses = [...new Set(ordenado.flatMap((t) => t.meses.map((m) => m.mes)))].sort()
  const categorias = meses.flatMap((mes) =>
    (['entrada', 'saida'] as const).map((lado) => ({
      rotulo: `${fmtMes(mes)} - ${lado === 'entrada' ? 'Entrada' : 'Saída'}`,
      // Eixo curto (UX O7-1, critério 7): "entrou" e "saiu" em cada barra e o mês uma vez, sob a barra de entrada.
      eixo: lado === 'entrada' ? { curto: 'entrou', mes: fmtMes(mes) } : { curto: 'saiu' },
      emAndamento: ordenado.some((t) => t.meses.some((m) => m.mes === mes && m.emAndamento)),
      valores: valoresDoMes(mes, lado),
    })),
  )
  const grupos = [...new Set(ordenado.map((t) => destino(t.tipo)))]
  const nomes = grupos.filter((g) => g !== OUTROS_TIPOS)
  const marcas = marcasDosTipos(nomes)
  const series = [
    ...nomes.map((nome) => {
      const { cor, padrao } = marcas.find((m) => m.tipo === nome) ?? marcaDoTipo(nome)
      return { chave: nome, rotulo: nome, cor, padrao }
    }),
    ...(reunidos.length > 0
      ? [{ chave: OUTROS_TIPOS, rotulo: OUTROS_TIPOS, papel: 'neutra' as const }]
      : []),
  ]
  const nota = notaOutrosTipos(reunidos)
  // K-797: a meta é mensal. Em cada mês fechado, cumprida = saída >= entrada em todos os tipos; nada é somado sobre o período.
  const statusMeses = meses.map((mes) => {
    const dosTipos = ordenado.map((t) => ({ tipo: t.tipo, m: t.meses.find((x) => x.mes === mes) }))
    const andamento = dosTipos.some((x) => x.m?.emAndamento)
    const falham = dosTipos.filter((x) => x.m && x.m.entrada > x.m.saida).map((x) => x.tipo)
    return { mes, andamento, falham }
  })
  const fechados = statusMeses.filter((s) => !s.andamento)
  const cumpridos = fechados.filter((s) => s.falham.length === 0).length
  // K-871 (A1): a frase dos tipos nasce dos mesmos meses fechados da contagem; nunca contradiz "Meta cumprida em X de Y".
  // K-879 (A1): tipo reunido em "Outros tipos" mantém o nome real, mas a frase diz onde ele está no gráfico (a legenda não tem o nome).
  const nomeNoGrafico = (tipo: string) =>
    reunidos.includes(tipo) ? `${tipo} (em ${OUTROS_TIPOS})` : tipo
  const tiposAcima = [...new Set(fechados.flatMap((s) => s.falham))].map(nomeNoGrafico)
  const fraseTipos = !fechados.length
    ? ''
    : tiposAcima.length
      ? `Em algum mês fechado a entrada ficou acima da saída em: ${tiposAcima.join(', ')}.`
      : 'Em nenhum mês fechado algum tipo teve entrada acima da saída.'
  const fraseMeta = fechados.length
    ? `Meta cumprida em ${fmtInteiro(cumpridos)} de ${fmtInteiro(fechados.length)} meses fechados.`
    : 'Ainda não há mês fechado para avaliar a meta.'
  const leitura = d
    ? `A meta é por mês: em cada mês, a saída deve ser maior ou igual à entrada em cada tipo. ${fraseMeta} Entraram ${fmtInteiro(d.totais.entrou)} e saíram ${fmtInteiro(d.totais.saiu)} cards em ${fmtInteiro(d.mesesExibidos)} meses.${fraseTipos ? ` ${fraseTipos}` : ''}`
    : undefined
  return (
    <CartaoMetrica
      {...propsCartao('O7', q, NOTAS_OPERACIONAL.O7)}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-12 xl:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-4">
          {curto && (
            <p className="flex items-center gap-2 text-sm" data-testid="o7-aviso-6-meses">
              <Icone nome="info" className="size-4" /> Este gráfico mostra no mínimo 6 meses.
            </p>
          )}
          <p className="text-sm">
            Em cada mês, a primeira barra é o que entrou e a segunda, o que saiu. Cada cor é um
            tipo.
          </p>
          <Barras
            descricao="Entrada e saída por mês, empilhadas por tipo"
            unidade="cards"
            modo="empilhado"
            somaTotal
            altura={300}
            categorias={categorias}
            series={series}
            {...(nota ? { notaDaCategoria: () => nota } : {})}
          />
          <TabelaDados
            codigo="O7-resumo"
            legenda="Entrada e saída por tipo no período"
            colunas={[
              { chave: 'tipo', titulo: 'Tipo', ordenar: 'texto' },
              {
                chave: 'entrou',
                titulo: 'Entrou',
                alinhar: 'direita',
                ordenar: 'numero',
                barra: true,
              },
              { chave: 'saiu', titulo: 'Saiu', alinhar: 'direita', ordenar: 'numero', barra: true },
              { chave: 'saldo', titulo: 'Saldo do período', alinhar: 'direita', ordenar: 'numero' },
              {
                chave: 'acumulado',
                titulo: 'Saldo acumulado',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              { chave: 'situacao', titulo: 'Situação' },
            ]}
            linhas={ordenado.map((t) => ({
              tipo: t.tipo,
              entrou: celula(fmtInteiro(t.entrou), t.entrou),
              saiu: celula(fmtInteiro(t.saiu), t.saiu),
              saldo: celula(
                `${t.saldoPeriodo > 0 ? '+' : ''}${fmtInteiro(t.saldoPeriodo)}`,
                t.saldoPeriodo,
              ),
              acumulado: celula(
                `${t.saldoAcumulado > 0 ? '+' : ''}${fmtInteiro(t.saldoAcumulado)}`,
                t.saldoAcumulado,
              ),
              situacao: (
                <span className="inline-flex flex-wrap items-center gap-2">
                  {SITUACAO[t.situacao]}
                  {t.entradaAcimaDaSaidaNosMeses === true && (
                    <span className="inline-flex items-center gap-1 rounded bg-alerta-fundo px-2 py-0.5 text-sm font-semibold text-alerta">
                      <Icone nome="alerta" className="size-3.5" /> Entrada acima da saída nos meses
                      mostrados
                    </span>
                  )}
                </span>
              ),
            }))}
          />
          <p className="text-sm" data-testid="o7-leitura-meta">
            {fraseMeta}
            {fraseTipos ? ` ${fraseTipos}` : ''}
          </p>
          <TabelaDados
            codigo="O7-meta-mes"
            legenda="Meta do O7 em cada mês mostrado (saída maior ou igual à entrada em cada tipo)"
            colunas={[
              { chave: 'mes', titulo: 'Mês' },
              { chave: 'meta', titulo: 'Meta do mês' },
              { chave: 'tipos', titulo: 'Tipos com entrada acima da saída' },
            ]}
            linhas={statusMeses.map((s) => ({
              mes: fmtMes(s.mes),
              meta: s.andamento
                ? 'Mês em andamento, ainda não avaliado'
                : s.falham.length === 0
                  ? 'Meta cumprida'
                  : 'Meta não cumprida',
              tipos: s.andamento
                ? 'Não avaliado'
                : s.falham.length
                  ? s.falham.map(nomeNoGrafico).join(', ')
                  : 'Nenhum',
            }))}
          />
        </div>
      )}
      <LeiaJunto id="o7" />
    </CartaoMetrica>
  )
}
