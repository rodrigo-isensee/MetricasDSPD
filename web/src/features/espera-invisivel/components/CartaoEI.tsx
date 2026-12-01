import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ParEspera, SerieLinhas } from '@/components/charts'
import {
  AmostraInsuficiente,
  contagemDaAmostra,
  CartaoMetrica,
  ModoTabelaContext,
  useModoTabela,
  NumeroGrande,
  SeletorLocal,
  SeloAmostraPequena,
  TermoDica,
  type TextoNota,
} from '@/components/ui'
import type { FiltrosFluxo, FiltrosSustentacao, ResultadoEI } from '@metricas-dspd/contratos'
import type { FiltroCartaoChave, LeituraParte } from '@/components/ui/CartaoMetrica'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { type MetricaQuery } from '@/data'
import { useParametroLocal } from '@/features/filtros'
import { aplicaveisDe } from '@/features/painel/propsCartao'
import { fmtDiasUteis, fmtInteiro, fmtMes, fmtNumero, fmtPct } from '@/lib/formatar'
import { NOTAS_EI } from '../notas'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

/** A evolução tem a própria tabela equivalente: testid `tabela-EI-FL1-evolucao`, sem repetir o do par. */
function ComTabelaPropria({ codigo, children }: { codigo: string; children: ReactNode }) {
  const ctx = useModoTabela()
  return (
    <ModoTabelaContext.Provider value={{ ...ctx, codigo }}>{children}</ModoTabelaContext.Provider>
  )
}

type Nivel = ResultadoEI['nivel']

interface Config {
  id: 'EI_FL1' | 'EI_FL2' | 'EI_FL3' | 'EI_SUST'
  rotulo: string
  /** Unidade escrita na interface. */
  unidade: string
  entidade: 'demandas' | 'frentes' | 'projetos' | 'chamados'
  /** Visual neutro (ícone "i") para o estado esperado de poucos itens (6.3.1). */
  lenta: boolean
}

const CFG: Record<Nivel, Config> = {
  FL1: {
    id: 'EI_FL1',
    rotulo: 'Operacional',
    unidade: 'dias úteis',
    entidade: 'demandas',
    lenta: false,
  },
  FL2: { id: 'EI_FL2', rotulo: 'Tático', unidade: 'dias úteis', entidade: 'frentes', lenta: true },
  FL3: {
    id: 'EI_FL3',
    rotulo: 'Estratégico',
    unidade: 'dias úteis',
    entidade: 'projetos',
    lenta: true,
  },
  SUST: {
    id: 'EI_SUST',
    rotulo: 'Sustentação',
    unidade: 'h úteis',
    entidade: 'chamados',
    lenta: false,
  },
}

interface Props {
  nivel: Nivel
  q: MetricaQuery<ResultadoEI>
  aplicaveis?: readonly FiltroCartaoChave[]
  periodo: FiltrosFluxo['periodo']
  className?: string
}

type Composicao = NonNullable<ResultadoEI['composicao']>

/** Soma e contagem, sem estatística: o que a EI_SUST deixou de fora ou classificou por suposição (pedido 105, E7.243). */
export function ComposicaoSust({ c }: { c: Composicao }) {
  const linhas: { chave: string; rotulo: string; chamados: number; horas?: number }[] = [
    { chave: 'chamados', rotulo: 'Chamados na janela', chamados: c.chamados },
    {
      chave: 'sem-etapas',
      rotulo: 'Sem tempo por etapa (fora das três partes)',
      chamados: c.semEtapas,
    },
    {
      chave: 'fila-inicial',
      rotulo: 'Fila inicial (do time, antes do atendimento)',
      chamados: c.filaInicial.chamados,
      horas: c.filaInicial.horasUteis,
    },
    ...(c.time
      ? [
          {
            chave: 'time',
            rotulo: 'Tempo do time',
            chamados: c.time.chamados,
            horas: c.time.horasUteis,
          },
        ]
      : []),
    ...(c.espera
      ? [
          {
            chave: 'espera',
            rotulo: 'Espera fora do time',
            chamados: c.espera.chamados,
            horas: c.espera.horasUteis,
          },
        ]
      : []),
    ...(c.semTempoDoTime === undefined
      ? []
      : [
          {
            chave: 'sem-tempo-do-time',
            rotulo: 'Chamados sem tempo do time',
            chamados: c.semTempoDoTime,
          },
        ]),
    {
      chave: 'finais',
      rotulo: 'Etapas finais (fora das três partes)',
      chamados: c.finais.chamados,
      horas: c.finais.horasUteis,
    },
    {
      chave: 'nao-decididas',
      rotulo: 'Etapas ainda não decididas (contam como tempo do time)',
      chamados: c.naoDecididas.chamados,
      horas: c.naoDecididas.horasUteis,
    },
    ...c.naoDecididas.etapas.map((e) => ({
      chave: `etapa-${e.etapa}`,
      rotulo: `Não decidida: ${e.etapa}`,
      chamados: e.chamados,
      horas: e.horasUteis,
    })),
  ]
  return (
    <details data-testid="ei-composicao-sust" className="text-sm">
      <summary className="alvo cursor-pointer text-acento underline">
        Composição dos chamados da janela
      </summary>
      <p className="mt-2 text-texto-2">
        Somas e contagens de todas as prioridades do filtro, sem estatística. Horas em h úteis. As
        somas por parte valem para os chamados da janela, não são as medianas do cartão.
      </p>
      <table className="mt-2 w-full text-left">
        <caption className="sr-only">Composição da espera invisível da Sustentação</caption>
        <thead>
          <tr>
            <th scope="col">Grupo</th>
            <th scope="col" className="text-right">
              Chamados
            </th>
            <th scope="col" className="text-right">
              Horas úteis
            </th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.chave}>
              <th scope="row" className="font-normal">
                {l.rotulo}
              </th>
              <td className="text-right tabular-nums">{fmtInteiro(l.chamados)}</td>
              <td className="text-right tabular-nums">
                {l.horas === undefined ? '—' : fmtNumero(l.horas, 2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

/** Frase-resumo do FL1 (spec 113, 1.2): só formatação dos valores da API. */
function leituraFL1(
  nome: string,
  v: { cliente: number; time: number; indicePct: number; acimaDe50?: boolean },
  pequena = false,
): LeituraParte[] {
  const z = Math.round(v.indicePct)
  const cada100 = z === 0 ? 'menos de 1' : fmtInteiro(z)
  const foram = z > 1 ? 'foram' : 'foi'
  // D com os números já arredondados que aparecem na tela (uma casa).
  const r1 = (n: number) => Math.round(n * 10) / 10
  const d = r1(r1(v.cliente) - r1(v.time))
  return [
    { texto: `${nome}Uma demanda típica (P50)` },
    {
      controle: (
        <span className="ml-1">
          <TermoDica id="p50" />
        </span>
      ),
    },
    {
      texto: ` leva ${fmtDiasUteis(v.cliente, 1)} da criação até a entrega. Depois de o time assumi-la (entrar na coluna de compromisso, aquela em que o time se compromete a fazer a demanda), leva ${fmtDiasUteis(v.time, 1)}. A diferença, cerca de ${fmtDiasUteis(d, 1)}, é espera antes de o time assumir: de cada 100 dias úteis da demanda, cerca de ${cada100} ${foram} de espera.${pequena ? ' Com poucas demandas, leia como indício.' : v.acimaDe50 ? ' Acima de 50%, a conversa é sobre fila, não sobre produtividade da equipe.' : ''}`,
    },
  ]
}

/** Frase das três partes da SUST (118 K-705 L3): medianas por chamado de cada parte, que não somam; sem índice único. */
function leituraPartesSust(
  v: { filaInicial?: number | undefined; espera?: number | undefined },
  fmt: (n: number) => string,
): string {
  if (v.filaInicial === undefined || v.espera === undefined) return ''
  return `A fila inicial tem mediana de ${fmt(v.filaInicial)} e a espera fora do time, de ${fmt(v.espera)}. Cada número é a mediana da parte; os três não somam o tempo do cliente.`
}

type ValorEI = NonNullable<ResultadoEI['segmentos'][number]['estatistica']['valor']>

/** Ressalva ao fim da frase de FL2 e FL3: amostra pequena vira indício e dispensa o aviso de fila. */
function ressalvaFila(pequena: boolean, unico: boolean, acimaDe50: boolean): string {
  if (pequena) return ` Com poucos ${unico ? 'projetos' : 'itens'}, leia como indício.`
  return acimaDe50 ? ' Acima de 50% a discussão é de fila, não de produtividade da equipe.' : ''
}

/** Frase da SUST: as três partes e, com amostra pequena, a ressalva de indício. */
function fraseDasPartesSust(valor: ValorEI, fmt: (n: number) => string, pequena: boolean): string {
  return [leituraPartesSust(valor, fmt), pequena ? 'Com poucos chamados, leia como indício.' : '']
    .filter(Boolean)
    .join(' ')
}

/** Frase de leitura do cartão nos níveis sem partes em destaque (FL2, FL3 e SUST); o FL1 usa `leituraFL1`. */
function fraseDoNivel(a: {
  nivel: Nivel
  nome: string
  valor: ValorEI
  fmt: (n: number) => string
  pequena: boolean
  unico: boolean
}): string {
  const { nivel, nome, valor, fmt, pequena, unico } = a
  const abertura = `${nome}${nome ? 'o' : 'O'} cliente espera ${fmt(valor.cliente)} (mediana); o time tem o pedido por ${fmt(valor.time)}. `
  const corpo =
    nivel === 'SUST'
      ? fraseDasPartesSust(valor, fmt, pequena)
      : `${fmtPct(valor.indicePct, 0)} do tempo do solicitante acontece fora da nossa gestão.${ressalvaFila(pequena, unico, valor.acimaDe50)}`
  return `${abertura}${corpo}${unico ? ' Todos os tipos de projeto estão juntos.' : ''}`
}

const maiusculo = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Cartão de Espera invisível de UM nível: abas por segmento nos níveis que separam por classe (FL1, FL2, SUST); o FL3 tem segmento único, sem aba. Sempre as duas visões juntas. */
export function CartaoEI({ nivel, q, aplicaveis, periodo, className }: Props) {
  const cfg = CFG[nivel]
  const sufixo = nivel.toLowerCase()
  const m = entradaDoCatalogo(cfg.id)
  const d = q.dados
  const chaves = (d?.segmentos ?? []).map((s) => s.chave ?? '')
  const [aba, setAba] = useParametroLocal(`ei_${sufixo}`, chaves, chaves[0] ?? '')
  const seg = d && (d.segmentos.find((s) => (s.chave ?? '') === aba) ?? d.segmentos[0])
  const unico = d?.segmentoPor === 'todos'
  const segmentado = !!d?.segmentoPor && !unico
  const rotuloSeg = seg?.rotulo && !unico ? maiusculo(seg.rotulo) : null
  const idSeg = seg?.chave ? `${sufixo}-${seg.chave}` : sufixo
  const est = seg?.estatistica
  // Envelope (regra 4a): com 1 a 19 itens o valor pode vir em `insuficiente`; ausente = só o aviso.
  const valor = est?.valor
  const fmt = (v: number) =>
    nivel === 'SUST' ? `${fmtNumero(v, 2)} h úteis` : `${fmtNumero(v, 1)} dias úteis`
  const nome = rotuloSeg ? `${rotuloSeg}: ` : ''
  let leitura: ReactNode
  let partes: LeituraParte[] | undefined
  if (d && seg && est) {
    if (valor && nivel === 'FL1') partes = leituraFL1(nome, valor, est.status === 'insuficiente')
    leitura = valor
      ? nivel === 'FL1'
        ? undefined
        : fraseDoNivel({
            nivel,
            nome,
            valor,
            fmt,
            pequena: est.status === 'insuficiente',
            unico,
          })
      : `${nome}${contagemDaAmostra(est.n, d.base.unidade)}: o valor desta amostra ainda não está disponível.`
  }
  const valorDoMes = (p: NonNullable<typeof seg>['serie'][number]) =>
    p.cliente === null ? p.medianasAmostraPequena?.valor : undefined
  const mesesPequenos = (seg?.serie ?? []).filter((p) => valorDoMes(p))
  const temSerie = !!seg && seg.serie.some((p) => p.cliente !== null || valorDoMes(p))
  const idEvolucao = `evolucao-${useId()}`
  const [aberta, setAberta] = useState(false)
  const botaoRef = useRef<HTMLButtonElement>(null)
  // Esc fecha o gráfico aberto quando o foco está neste cartão e devolve o foco ao botão.
  useEffect(() => {
    if (!aberta) return undefined
    const fechar = (e: KeyboardEvent) => {
      const cartao = document.getElementById(`ei-${sufixo}`)
      if (e.key !== 'Escape' || !cartao?.contains(document.activeElement)) return
      setAberta(false)
      botaoRef.current?.focus()
    }
    document.addEventListener('keydown', fechar)
    return () => document.removeEventListener('keydown', fechar)
  }, [aberta, sufixo])

  const corpo =
    seg && est ? (
      <div className="flex flex-col gap-3" data-testid={`ei-segmento-${idSeg}`}>
        {valor ? (
          <>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(6rem,1fr))] gap-2">
              <NumeroGrande
                data-testid={`ei-cliente-${idSeg}`}
                valor={fmtNumero(valor.cliente, nivel === 'SUST' ? 2 : 1)}
                rotulo={
                  nivel === 'FL1'
                    ? `Visão do cliente: criação até a entrega (${cfg.unidade})`
                    : `Visão do cliente (${cfg.unidade})`
                }
                textoCompleto={
                  nivel === 'FL1'
                    ? `Visão do cliente, da criação até a entrega: ${fmt(valor.cliente)}`
                    : `Visão do cliente: ${fmt(valor.cliente)}`
                }
              />
              {nivel === 'SUST' && valor.filaInicial !== undefined && (
                <NumeroGrande
                  data-testid={`ei-fila-inicial-${idSeg}`}
                  valor={fmtNumero(valor.filaInicial, 2)}
                  rotulo={`Fila inicial, do time (${cfg.unidade})`}
                  textoCompleto={`Fila inicial, do time, antes do atendimento: ${fmt(valor.filaInicial)}`}
                />
              )}
              <NumeroGrande
                data-testid={`ei-time-${idSeg}`}
                valor={fmtNumero(valor.time, nivel === 'SUST' ? 2 : 1)}
                rotulo={
                  nivel === 'FL1'
                    ? `Visão do time: compromisso até a entrega (${cfg.unidade})`
                    : nivel === 'SUST'
                      ? `Tempo do time (${cfg.unidade})`
                      : `Visão do time (${cfg.unidade})`
                }
                textoCompleto={
                  nivel === 'FL1'
                    ? `Visão do time, do compromisso até a entrega: ${fmt(valor.time)}`
                    : nivel === 'SUST'
                      ? `Tempo do time: ${fmt(valor.time)}`
                      : `Visão do time: ${fmt(valor.time)}`
                }
              />
              {nivel === 'SUST' && valor.espera !== undefined && (
                <NumeroGrande
                  data-testid={`ei-espera-${idSeg}`}
                  valor={fmtNumero(valor.espera, 2)}
                  rotulo={`Espera fora do time (${cfg.unidade})`}
                  textoCompleto={`Espera fora do time: ${fmt(valor.espera)}`}
                />
              )}
              {nivel !== 'SUST' && (
                <NumeroGrande
                  data-testid={`ei-indice-${idSeg}`}
                  valor={fmtPct(valor.indicePct, 0)}
                  rotulo={
                    nivel === 'FL1'
                      ? 'Espera invisível: parte do tempo total da demanda'
                      : 'Espera invisível'
                  }
                  textoCompleto={
                    nivel === 'FL1'
                      ? `Espera invisível, parte do tempo total que foi espera antes do compromisso: ${fmtPct(valor.indicePct, 0)}`
                      : `Espera invisível: ${fmtPct(valor.indicePct, 0)}`
                  }
                />
              )}
            </div>
            {nivel === 'SUST' ? (
              <p className="text-sm text-texto-2" data-testid={`ei-aviso-partes-${idSeg}`}>
                Cada número é a mediana da parte; os três não somam o tempo do cliente.
              </p>
            ) : (
              <ParEspera
                cliente={valor.cliente}
                time={valor.time}
                indicePct={valor.indicePct}
                unidade={cfg.unidade}
                descricao={`Espera invisível, ${cfg.rotulo}`}
                segmento={rotuloSeg}
              />
            )}
            {est.status === 'insuficiente' && (
              <SeloAmostraPequena n={est.n} unidade={d.base.unidade} />
            )}
          </>
        ) : (
          <AmostraInsuficiente
            n={est.n}
            unidade={d.base.unidade}
            codigo={`EI-${nivel}`}
            oQue="As duas visões"
            variante={cfg.lenta ? 'lenta' : 'padrao'}
            {...(cfg.entidade === 'frentes' || cfg.entidade === 'projetos'
              ? { entidade: cfg.entidade }
              : {})}
            janela={d.janelaPercentis}
          />
        )}
        {temSerie && aberta && (
          <div
            id={idEvolucao}
            data-testid={`ei-evolucao-${idSeg}`}
            className="max-w-full overflow-x-auto"
          >
            <ComTabelaPropria codigo={`EI-${nivel}-evolucao`}>
              <SerieLinhas
                descricao={`Evolução mensal da espera invisível, ${cfg.rotulo}${rotuloSeg ? `, ${rotuloSeg}` : ''}`}
                unidade={cfg.unidade}
                formatarX={fmtMes}
                formatar={fmt}
                marcacoes={d.criterios.serie}
                pontos={seg.serie.map((p) => ({
                  x: p.mes,
                  ...(valorDoMes(p)
                    ? {
                        amostraPequena: contagemDaAmostra(
                          p.medianasAmostraPequena?.n ?? 0,
                          d.base.unidade,
                        ),
                      }
                    : {}),
                  valores: {
                    cliente: p.cliente ?? valorDoMes(p)?.cliente ?? null,
                    time: p.time ?? valorDoMes(p)?.time ?? null,
                    ...(nivel === 'SUST'
                      ? {
                          filaInicial: p.filaInicial ?? valorDoMes(p)?.filaInicial ?? null,
                          espera: p.espera ?? valorDoMes(p)?.espera ?? null,
                        }
                      : {}),
                  },
                }))}
                series={[
                  {
                    chave: 'cliente',
                    rotulo:
                      nivel === 'FL1' ? 'Visão do cliente (criação → entrega)' : 'Visão do cliente',
                    cor: 1,
                    traco: 'solido',
                  },
                  ...(nivel === 'SUST'
                    ? [
                        {
                          chave: 'filaInicial',
                          rotulo: 'Fila inicial (do time)',
                          cor: 3 as const,
                          traco: 'pontilhado' as const,
                        },
                      ]
                    : []),
                  {
                    chave: 'time',
                    rotulo:
                      nivel === 'FL1'
                        ? 'Visão do time (compromisso → entrega)'
                        : nivel === 'SUST'
                          ? 'Tempo do time'
                          : 'Visão do time',
                    cor: 2,
                    traco: 'tracejado',
                  },
                  ...(nivel === 'SUST'
                    ? [
                        {
                          chave: 'espera',
                          rotulo: 'Espera fora do time',
                          cor: 4 as const,
                          traco: 'solido' as const,
                        },
                      ]
                    : []),
                ]}
                faixas={
                  nivel === 'SUST'
                    ? []
                    : [{ de: 'cliente', ate: 'time', rotulo: 'Espera invisível' }]
                }
              />
            </ComTabelaPropria>
            {mesesPequenos.length > 0 && (
              <SeloAmostraPequena
                texto={`Amostra pequena na série mensal: ${mesesPequenos.map((p) => `${fmtMes(p.mes)} (${contagemDaAmostra(p.medianasAmostraPequena?.n ?? 0, d.base.unidade)})`).join(', ')}. Esses meses aparecem com losango no gráfico e identificados na tabela.`}
              />
            )}
          </div>
        )}
        {temSerie && (
          <button
            type="button"
            ref={botaoRef}
            aria-expanded={aberta}
            aria-controls={aberta ? idEvolucao : undefined}
            aria-label={`${aberta ? 'Esconder' : 'Ver'} evolução mensal, ${cfg.rotulo}`}
            onClick={() => setAberta((v) => !v)}
            className="alvo w-fit text-sm text-acento underline"
          >
            {aberta ? 'Esconder evolução mensal' : 'Ver evolução mensal'}
          </button>
        )}
        {nivel === 'SUST' && d.composicao && <ComposicaoSust c={d.composicao} />}
        {nivel === 'SUST' && (
          <p className="text-sm text-texto-2" data-testid="ei-fonte-sust">
            Fonte diferente (Acelerato), em horas úteis. Não comparável com os níveis do BusinessMap
            (FL1 a FL3).
          </p>
        )}
      </div>
    ) : null

  return (
    <CartaoMetrica
      codigo={`EI-${nivel}`}
      titulo={`${m.nome}${rotuloSeg ? ` · ${rotuloSeg}` : ''}`}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      variante="compacto"
      {...(d
        ? {
            base: d.base,
            criterios: d.criterios,
            janelaPercentis: d.janelaPercentis,
            periodo,
            baseVariante: d.segmentos.every((s) => s.estatistica.status === 'insuficiente')
              ? ('insuficiente' as const)
              : ('ok' as const),
          }
        : {})}
      {...(leitura ? { leitura } : {})}
      {...(partes ? { leituraPartes: partes } : {})}
      nota={NOTAS_EI[nivel] satisfies TextoNota}
      meta={m.meta}
      fonte={m.fonte}
      granularidade={m.granularidade}
      {...(aplicaveis ? { aplicaveis } : {})}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className={className ?? 'lg:col-span-12'}
      alturaEsqueleto={300}
    >
      {d && seg && corpo && segmentado ? (
        <SeletorLocal
          codigo={`EI-${nivel}`}
          rotulo={d.segmentoPor === 'prioridade' ? 'Prioridade' : 'Tipo'}
          valor={seg.chave as string}
          onChange={setAba}
          itens={d.segmentos.map((s) => ({
            valor: s.chave as string,
            rotulo: s.rotulo as string,
            contagem: s.n,
            insuficiente: s.estatistica.status === 'insuficiente',
          }))}
        >
          {corpo}
        </SeletorLocal>
      ) : (
        corpo
      )}
    </CartaoMetrica>
  )
}

export function CartaoEIFL1({
  filtros,
  ...p
}: { filtros: FiltrosFluxo } & Omit<Props, 'nivel' | 'q' | 'periodo' | 'aplicaveis'>) {
  return (
    <CartaoEI
      nivel="FL1"
      q={useMetricaDoCartao('EI_FL1', filtros)}
      aplicaveis={aplicaveisDe('EI_FL1')}
      periodo={filtros.periodo}
      {...p}
    />
  )
}
export function CartaoEIFL2({
  filtros,
  ...p
}: { filtros: FiltrosFluxo } & Omit<Props, 'nivel' | 'q' | 'periodo' | 'aplicaveis'>) {
  return (
    <CartaoEI
      nivel="FL2"
      q={useMetricaDoCartao('EI_FL2', filtros)}
      aplicaveis={aplicaveisDe('EI_FL2')}
      periodo={filtros.periodo}
      {...p}
    />
  )
}
export function CartaoEIFL3({
  filtros,
  ...p
}: { filtros: FiltrosFluxo } & Omit<Props, 'nivel' | 'q' | 'periodo' | 'aplicaveis'>) {
  return (
    <CartaoEI
      nivel="FL3"
      q={useMetricaDoCartao('EI_FL3', filtros)}
      aplicaveis={aplicaveisDe('EI_FL3')}
      periodo={filtros.periodo}
      {...p}
    />
  )
}
/** Sustentação (Acelerato): filtros próprios; nunca recebe filtros do fluxo. */
export function CartaoEISust({
  filtros,
  ...p
}: { filtros: FiltrosSustentacao } & Omit<Props, 'nivel' | 'q' | 'periodo' | 'aplicaveis'>) {
  return (
    <CartaoEI
      nivel="SUST"
      q={useMetricaDoCartao('EI_SUST', filtros)}
      periodo={filtros.periodo}
      {...p}
    />
  )
}
