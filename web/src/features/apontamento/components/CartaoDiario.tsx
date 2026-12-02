import {
  memo,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type UIEvent,
} from 'react'
import clsx from 'clsx'
import { celula, Icone, RegiaoRolavel, TabelaDados, useModoTabela } from '@/components/ui'
import { fmtData, fmtDataCurta, fmtNumero } from '@/lib/formatar'
import { useDadosAba, useRotulos } from '../dados'
import { diaMes, fmtHoras } from '../formatar'
import { ordenarPorTotal } from '../ordem'
import { rolarCelulaParaVista } from '../rolagem'
import {
  ANOMALIA,
  CARTOES,
  DIARIO_VAZIO,
  FAIXAS,
  AVISO_FINALIDADE_DIARIO,
  NOTA_FAIXA_JORNADA,
  NOTA_MAPA_EQUIPE,
  NOTA_MAPA_ROLAGEM,
  NOTA_MAPA_PROJETO,
} from '../textos'
import {
  PESSOA_OUTRA_AREA,
  type DiarioApontamento,
  type FaixaDiario,
  type RespostaApontamento,
} from '../types'
import { CartaoApontamento } from './CartaoApontamento'
import { AvisoOrdemEscolhida } from './AvisoOrdemEscolhida'
import { NotaNaoIdentificada } from './NotaNaoIdentificada'
import { NotaNomesOcultos } from './NotaNomesOcultos'

/** Faixas fixas (M-6): a mesma cor significa sempre a mesma faixa; o valor em horas está em cada célula. */
const ESTILO_FAIXA: Record<FaixaDiario, React.CSSProperties | undefined> = {
  zero: undefined,
  'ate-4h': { background: 'var(--rampa-2)', color: 'var(--rampa-2-fg)' },
  '4h-a-8h': { background: 'var(--rampa-3)', color: 'var(--rampa-3-fg)' },
  'mais-de-8h': { background: 'var(--rampa-5)', color: 'var(--rampa-5-fg)' },
}
/** Sinal que não depende de cor nem de borda: o dia não útil sem apontamento leva um traço (K-672). */
const MARCA_NAO_UTIL = '–'
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const diaDaSemana = (iso: string) => SEMANA[new Date(`${iso}T00:00:00Z`).getUTCDay()]

function LegendaMapa({ limite }: { limite: number }) {
  return (
    <ul
      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-texto-2"
      aria-label="Legenda do mapa"
      data-testid="legenda-diario"
    >
      {(['ate-4h', '4h-a-8h', 'mais-de-8h'] as const).map((f) => (
        <li key={f} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block size-4 rounded-sm border border-borda"
            style={ESTILO_FAIXA[f]}
          />
          {FAIXAS[f]}
        </li>
      ))}
      <li className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="inline-block size-4 rounded-sm border border-borda-controle bg-superficie"
        />
        Dia útil sem apontamento ({FAIXAS.zero})
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="inline-flex size-4 items-center justify-center rounded-sm border border-borda bg-superficie-2 leading-none text-texto-2"
        >
          {MARCA_NAO_UTIL}
        </span>
        Fim de semana ou feriado
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="inline-block size-4 rounded-sm border border-dashed border-texto-2"
          style={ESTILO_FAIXA['4h-a-8h']}
        />
        Apontamento em fim de semana ou feriado
      </li>
      <li className="inline-flex items-center gap-1.5">
        <Icone nome="alerta" className="size-4 text-texto-2" />
        {ANOMALIA.marca} (mais de {fmtNumero(limite / 3600, 0)} h no dia)
      </li>
    </ul>
  )
}

interface Celula {
  segundos: number
  faixa: FaixaDiario
  atipico: boolean
}

/** ", do setor X, da equipe Y" quando há recorte; só nomes de setor e de equipe, nunca de pessoa. */
const doRecorte = (setores: string[], equipes: string[]) =>
  (setores.length === 0
    ? ''
    : `, ${setores.length === 1 ? 'do setor' : 'dos setores'} ${setores.join(', ')}`) +
  (equipes.length === 0
    ? ''
    : `, ${equipes.length === 1 ? 'da equipe' : 'das equipes'} ${equipes.join(', ')}`)

/**
 * K-722: com muitas pessoas o mapa só desenha as linhas perto do que se vê. Abaixo desse número todas existem, como antes.
 * A linha tem altura fixa (célula `h-8` mais a borda) para os espaçadores ocuparem o lugar das que não foram desenhadas.
 */
export const LIMITE_LINHAS_SEM_JANELA = 20
const ALTURA_LINHA_PX = 33
const LINHAS_VISIVEIS_MAPA = 10
/** Cabeçalho do mapa: duas linhas de `text-xs` (2 x 16 px) mais `py-2` (16 px). Ele rola junto e fica fixo no topo (`sticky`). */
const ALTURA_CABECALHO_PX = 48
/** Altura da região para mostrar exatamente `LINHAS_VISIVEIS_MAPA` linhas (UX A2 do K-722). */
const ALTURA_REGIAO_MAPA = `${ALTURA_CABECALHO_PX + LINHAS_VISIVEIS_MAPA * ALTURA_LINHA_PX}px`
/** Linhas desenhadas além das que cabem na região, para a rolagem não mostrar vazio; e o passo, em linhas, da janela. */
const LINHAS_DE_SOBRA = 4
const PASSO_DA_JANELA = 2
const LINHAS_QUE_CABEM = 13

/** A célula ativa não é estado: uma única parada do Tab, movida pelo DOM, sem refazer o mapa a cada seta. */
function fixarParada(grade: HTMLElement, [l, c]: readonly [number, number]) {
  const alvo =
    grade.querySelector<HTMLElement>(`td[data-lin="${l}"][data-col="${c}"]`) ??
    grade.querySelector<HTMLElement>('td[data-lin]')
  for (const t of grade.querySelectorAll<HTMLElement>('td[data-lin][tabindex="0"]')) {
    if (t !== alvo) t.tabIndex = -1
  }
  if (alvo) alvo.tabIndex = 0
}

const LinhaMapa = memo(function LinhaMapa({
  lin,
  i,
  nome,
  dias,
  janela,
  total,
}: {
  lin: DiarioApontamento['linhas'][number]
  i: number
  nome: string
  dias: DiarioApontamento['dias']
  /** Há janela de linhas: a posição da linha é dita ao leitor de tela e a célula rola para fora do cabeçalho fixo. */
  janela: boolean
  total: number
}) {
  const porData = new Map<string, Celula>(lin.celulas.map((c) => [c.data, c]))
  return (
    <tr
      className="border-t border-borda"
      style={janela ? { height: ALTURA_LINHA_PX } : undefined}
      aria-rowindex={janela ? i + 2 : undefined}
      data-total={janela ? total : undefined}
    >
      <th
        scope="row"
        className="sticky left-0 z-10 border-r border-borda bg-superficie px-2 py-1 text-left font-medium"
      >
        {nome}
      </th>
      {dias.map((d, j) => {
        // A biblioteca manda uma célula por dia; a faixa `zero` (0 s) vale como dia sem apontamento.
        const bruta = porData.get(d.data)
        const c = bruta && bruta.faixa !== 'zero' ? bruta : undefined
        const faixa: FaixaDiario = c?.faixa ?? 'zero'
        const naoUtil = !d.util
        const motivo = naoUtil ? (d.feriado ? 'feriado' : 'fim de semana') : null
        // Dia não útil sem apontamento é neutro; com apontamento, mostra a faixa e diz o motivo (A-5).
        const neutro = naoUtil && !c
        // Dia sem apontamento é dito assim ao leitor de tela, não como "0,0 horas".
        const horas = c
          ? `${fmtNumero(c.segundos / 3600, 1)} horas, faixa ${FAIXAS[faixa]}`
          : 'sem apontamento'
        const rotulo = `${nome}, ${diaMes(d.data)}, ${neutro ? motivo : `${motivo ? `${motivo}, ` : ''}${horas}`}${c?.atipico ? `, ${ANOMALIA.marca}` : ''}`
        return (
          <td
            key={d.data}
            role="gridcell"
            tabIndex={-1}
            data-lin={i}
            data-col={j}
            data-faixa={neutro ? 'neutro' : faixa}
            data-nao-util={naoUtil ? 'true' : undefined}
            data-atipico={c?.atipico ? 'true' : undefined}
            aria-label={rotulo}
            style={neutro ? undefined : ESTILO_FAIXA[faixa]}
            className={clsx(
              'relative h-8 min-w-10 border border-borda px-1 text-center tabular-nums outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-acento',
              janela && 'scroll-mt-12',
              neutro && 'bg-superficie-2',
              !neutro && naoUtil && 'border-dashed border-texto-2',
              !neutro && !naoUtil && faixa === 'zero' && 'border-borda-controle bg-superficie',
            )}
          >
            {c ? fmtNumero(c.segundos / 3600, 1) : ''}
            {neutro && (
              <span aria-hidden="true" data-marca="nao-util" className="text-texto-2">
                {MARCA_NAO_UTIL}
              </span>
            )}
            {c?.atipico && (
              <>
                <Icone nome="alerta" className="absolute right-0 top-0 size-3" />
                <span className="sr-only">{ANOMALIA.marca}</span>
              </>
            )}
          </td>
        )
      })}
      <td className="sticky right-0 z-10 bg-superficie px-2 py-1 text-right font-semibold tabular-nums">
        {fmtHoras(lin.segundos)}
      </td>
    </tr>
  )
})

function Mapa({
  diario,
  linhas,
  r,
}: {
  diario: DiarioApontamento
  linhas: DiarioApontamento['linhas']
  r: RespostaApontamento
}) {
  const { equipes, setores } = useDadosAba()
  const rotulos = useRotulos(r)
  const grade = useRef<HTMLTableElement>(null)
  const ativa = useRef<[number, number]>([0, 0])
  const focoPendente = useRef(false)
  const nLinhas = linhas.length
  const nDias = diario.dias.length
  const janela = nLinhas > LIMITE_LINHAS_SEM_JANELA
  // Primeira linha da janela (em passos) e a linha da célula ativa; esta fica desenhada mesmo fora da janela, para o foco não sumir.
  const [primeiraBruta, setPrimeira] = useState(0)
  const [linhaAtivaBruta, setLinhaAtiva] = useState(0)
  const ultima = Math.max(0, nLinhas - 1)
  const primeira = Math.min(primeiraBruta, ultima)
  const linhaAtiva = Math.min(linhaAtivaBruta, ultima)
  const limiteH = diario.limiteAtipicoSegundos / 3600

  const desenhar: number[] = []
  if (janela) {
    const de = Math.max(0, primeira - LINHAS_DE_SOBRA)
    const ate = Math.min(nLinhas, primeira + LINHAS_QUE_CABEM + LINHAS_DE_SOBRA)
    for (let k = de; k < ate; k++) desenhar.push(k)
    if (linhaAtiva < de) desenhar.unshift(linhaAtiva)
    else if (linhaAtiva >= ate) desenhar.push(linhaAtiva)
  } else {
    for (let k = 0; k < nLinhas; k++) desenhar.push(k)
  }

  // Sem janela o onScroll está desligado e o navegador encurta a rolagem; ao voltar a ter mais de 20 pessoas a janela recomeça no topo (QA A3).
  if (!janela && primeiraBruta !== 0) setPrimeira(0)

  // Depois de filtrar pessoa, encurtar a janela de dias ou rolar, a célula ativa não pode ficar fora da grade (Tab sem parada).
  useLayoutEffect(() => {
    const g = grade.current
    if (!g) return
    ativa.current = [
      Math.min(ativa.current[0], ultima),
      Math.min(ativa.current[1], Math.max(0, nDias - 1)),
    ]
    fixarParada(g, ativa.current)
    if (focoPendente.current) {
      focoPendente.current = false
      g.querySelector<HTMLElement>(
        `td[data-lin="${ativa.current[0]}"][data-col="${ativa.current[1]}"]`,
      )?.focus()
    }
  })

  const aoFocar = (e: FocusEvent<HTMLTableElement>) => {
    const td = (e.target as HTMLElement).closest<HTMLElement>('td[data-lin]')
    if (!td || !grade.current) return
    ativa.current = [Number(td.dataset['lin']), Number(td.dataset['col'])]
    fixarParada(grade.current, ativa.current)
    if (janela) setLinhaAtiva(ativa.current[0])
    rolarCelulaParaVista(td)
  }
  const mover = (e: KeyboardEvent<HTMLTableElement>) => {
    const [l, c] = ativa.current
    const passos: Record<string, [number, number]> = {
      ArrowRight: [0, 1],
      ArrowLeft: [0, -1],
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
    }
    const p = passos[e.key]
    if (!p || !grade.current) return
    e.preventDefault()
    const nl = Math.min(ultima, Math.max(0, l + p[0]))
    const nc = Math.min(nDias - 1, Math.max(0, c + p[1]))
    ativa.current = [nl, nc]
    const alvo = grade.current.querySelector<HTMLElement>(`td[data-lin="${nl}"][data-col="${nc}"]`)
    if (alvo) {
      alvo.focus()
      return
    }
    // A linha ainda não foi desenhada: leva a janela até ela e o foco vai depois do desenho.
    const regiao = grade.current.closest<HTMLElement>('[role="region"]')
    if (regiao) regiao.scrollTop = nl * ALTURA_LINHA_PX
    focoPendente.current = true
    setPrimeira(nl)
    setLinhaAtiva(nl)
  }
  const aoRolar = (e: UIEvent<HTMLDivElement>) =>
    setPrimeira(
      Math.floor(e.currentTarget.scrollTop / (ALTURA_LINHA_PX * PASSO_DA_JANELA)) * PASSO_DA_JANELA,
    )

  // Com janela a região rola na vertical: o cabeçalho fica fixo no topo, acima das colunas fixas dos lados.
  const topo = janela ? 'top-0 z-20' : 'z-10'
  const corpo: ReactNode[] = []
  let anterior = -1
  for (const i of desenhar) {
    const lin = linhas[i]
    if (!lin) continue
    if (janela && i > anterior + 1) {
      corpo.push(
        <tr
          key={`espaco-${anterior + 1}`}
          aria-hidden="true"
          data-espaco
          style={{ height: (i - anterior - 1) * ALTURA_LINHA_PX }}
        />,
      )
    }
    corpo.push(
      <LinhaMapa
        key={lin.pessoaRef}
        lin={lin}
        i={i}
        nome={rotulos.de(lin.pessoaRef)}
        dias={diario.dias}
        janela={janela}
        total={nLinhas}
      />,
    )
    anterior = i
  }
  if (janela && anterior < nLinhas - 1) {
    corpo.push(
      <tr
        key="espaco-fim"
        aria-hidden="true"
        data-espaco
        style={{ height: (nLinhas - 1 - anterior) * ALTURA_LINHA_PX }}
      />,
    )
  }
  return (
    <RegiaoRolavel
      rotulo="Mapa de calor pessoa por dia"
      testid="mapa-diario"
      vertical={janela}
      linhasVisiveis={janela ? LINHAS_VISIVEIS_MAPA : undefined}
      alturaMaxima={janela ? ALTURA_REGIAO_MAPA : undefined}
      onScroll={janela ? aoRolar : undefined}
    >
      <table
        ref={grade}
        role="grid"
        aria-label={`Horas apontadas por pessoa e dia${doRecorte(setores, equipes)}, de ${fmtData(diario.de)} a ${fmtData(diario.ate)}`}
        aria-rowcount={janela ? nLinhas + 1 : undefined}
        onKeyDown={mover}
        onFocus={aoFocar}
        className="w-full min-w-max border-collapse text-xs"
      >
        <thead className="bg-superficie-2">
          <tr aria-rowindex={janela ? 1 : undefined}>
            <th
              scope="col"
              className={`sticky ${topo} left-0 min-w-32 border-r border-borda bg-superficie-2 px-2 py-2 text-left font-semibold`}
            >
              Pessoa
            </th>
            {diario.dias.map((d) => (
              <th
                key={d.data}
                scope="col"
                className={`${janela ? 'sticky top-0 z-10 bg-superficie-2 ' : ''}min-w-10 px-1 py-2 text-center font-semibold`}
              >
                <span className="block">{fmtDataCurta(d.data).slice(0, 2)}</span>
                <span className="block font-normal text-texto-2">{diaDaSemana(d.data)}</span>
              </th>
            ))}
            <th
              scope="col"
              className={`sticky ${topo} right-0 min-w-16 bg-superficie-2 px-2 py-2 text-right font-semibold`}
            >
              Total
            </th>
          </tr>
        </thead>
        <tbody>{corpo}</tbody>
      </table>
      <p className="sr-only">
        Limite de {fmtNumero(limiteH, 0)} horas por pessoa e dia para marcar possível erro de
        apontamento.
      </p>
    </RegiaoRolavel>
  )
}

/** Ordem ordinal das faixas de horas (de menos a mais horas); o texto ordenaria "4 a 8 h" antes de "até 4 h". */
const ORDEM_FAIXA: Record<FaixaDiario, number> = {
  zero: 0,
  'ate-4h': 1,
  '4h-a-8h': 2,
  'mais-de-8h': 3,
}

/** K-651: a tabela do dia a dia mostra 10 linhas e rola o resto por dentro. */
const LINHAS_VISIVEIS_DIARIO = 10

function TabelaDoMapa({
  diario,
  linhas,
  r,
}: {
  diario: DiarioApontamento
  linhas: DiarioApontamento['linhas']
  r: RespostaApontamento
}) {
  const rotulos = useRotulos(r)
  const { equipes, setores, ordem } = useDadosAba()
  return (
    <TabelaDados
      codigo="AP-DIARIO"
      linhasVisiveis={LINHAS_VISIVEIS_DIARIO}
      comPessoa
      avisoOrdemFora={ordem === 'total'}
      legenda={`Horas apontadas por pessoa e dia${doRecorte(setores, equipes)}, de ${fmtData(diario.de)} a ${fmtData(diario.ate)}`}
      colunas={[
        { chave: 'p', titulo: 'Pessoa', ordenar: 'texto' },
        { chave: 'd', titulo: 'Dia', ordenar: 'data' },
        { chave: 'h', titulo: 'Horas', alinhar: 'direita', ordenar: 'numero' },
        // K-855: a Faixa ordena pela ordem das faixas de horas (não pelo texto) e, por agrupar pessoas por horas, leva o aviso da decisão 1b.
        { chave: 'f', titulo: 'Faixa', ordenar: 'numero' },
        { chave: 'o', titulo: 'Observação' },
      ]}
      linhas={linhas.flatMap((l) =>
        l.celulas
          .filter((c) => c.faixa !== 'zero')
          .map((c) => ({
            p: rotulos.de(l.pessoaRef),
            d: celula(fmtData(c.data), c.data),
            h: celula(fmtHoras(c.segundos), c.segundos),
            f: celula(FAIXAS[c.faixa], ORDEM_FAIXA[c.faixa]),
            o: c.atipico ? ANOMALIA.marca : '',
          })),
      )}
    />
  )
}

/** "Outra área" soma várias pessoas: faixas e limite de possível erro valem por pessoa e dia, então ela fica fora do mapa (A-4). */
const soPessoas = (d: DiarioApontamento) =>
  d.linhas.filter((l) => l.pessoaRef !== PESSOA_OUTRA_AREA)

function Diario({ r }: { r: RespostaApontamento }) {
  const { ordem, equipes, removerEquipe, setores, removerSetor } = useDadosAba()
  const { modo } = useModoTabela()
  const diario = r.diario
  const pessoas = soPessoas(diario)
  const linhas = ordenarPorTotal(pessoas, ordem, (l) => l.segundos)
  const temAtipico = pessoas.some((l) => l.celulas.some((c) => c.atipico))
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium" data-testid="intervalo-diario">
        Período do mapa: {fmtData(diario.de)} a {fmtData(diario.ate)}
      </p>
      {linhas.length > 0 && <NotaNomesOcultos r={r} />}
      {linhas.length > 0 && <AvisoOrdemEscolhida />}
      {linhas.length > 0 && (
        <>
          <p className="text-sm" data-testid="aviso-finalidade-diario">
            {AVISO_FINALIDADE_DIARIO}
          </p>
          <p className="text-xs text-texto-2" data-testid="nota-faixa-jornada">
            {NOTA_FAIXA_JORNADA}
          </p>
        </>
      )}
      {linhas.length === 0 ? (
        <div className="flex flex-col items-start gap-2 text-sm" data-testid="diario-sem-pessoas">
          <p>
            {setores.length > 0
              ? equipes.length > 0
                ? DIARIO_VAZIO.comSetorEEquipe
                : DIARIO_VAZIO.comSetor
              : equipes.length > 0
                ? DIARIO_VAZIO.comEquipe
                : DIARIO_VAZIO.semRecorte}
          </p>
          {setores.length > 0 && (
            <button
              type="button"
              onClick={removerSetor}
              className="alvo rounded border border-borda-controle bg-superficie px-3 text-sm"
            >
              Remover filtro Setor
            </button>
          )}
          {equipes.length > 0 && (
            <button
              type="button"
              onClick={removerEquipe}
              className="alvo rounded border border-borda-controle bg-superficie px-3 text-sm"
            >
              Remover filtro Equipe
            </button>
          )}
        </div>
      ) : modo === 'tabela' ? (
        <TabelaDoMapa diario={diario} linhas={linhas} r={r} />
      ) : (
        <>
          <LegendaMapa limite={diario.limiteAtipicoSegundos} />
          {linhas.length > LIMITE_LINHAS_SEM_JANELA && (
            <p className="text-xs text-texto-2" data-testid="nota-mapa-rolagem">
              {NOTA_MAPA_ROLAGEM(linhas.length)}
            </p>
          )}
          <Mapa diario={diario} linhas={linhas} r={r} />
        </>
      )}
      {temAtipico && (
        <p className="flex items-start gap-1 text-xs text-texto-2" data-testid="dica-anomalia">
          <Icone nome="alerta" className="mt-0.5 size-3.5 shrink-0" />
          {ANOMALIA.marca}: {ANOMALIA.dica(diario.limiteAtipicoSegundos / 3600)}
          {(equipes.length > 0 || setores.length > 0) && ` ${ANOMALIA.dicaRecorte}`}
        </p>
      )}
      <NotaNaoIdentificada r={r} />
    </div>
  )
}

function SeletorJanela() {
  const d = useDadosAba()
  const idDe = useId()
  const idAte = useId()
  const de = d.diarioDe ?? d.resposta?.diario.de ?? ''
  const ate = d.diarioAte ?? d.resposta?.diario.ate ?? ''
  const mudar = (novoDe: string, novoAte: string) =>
    novoDe && novoAte ? d.definirDiario(novoDe, novoAte) : d.definirDiario(null, null)
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <label htmlFor={idDe} className="text-texto-2">
        Mapa de
      </label>
      <input
        id={idDe}
        type="date"
        value={de}
        onChange={(e) => mudar(e.target.value, ate)}
        className="alvo rounded border border-borda-controle bg-superficie px-1"
      />
      <label htmlFor={idAte} className="text-texto-2">
        até
      </label>
      <input
        id={idAte}
        type="date"
        value={ate}
        onChange={(e) => mudar(de, e.target.value)}
        className="alvo rounded border border-borda-controle bg-superficie px-1"
      />
    </div>
  )
}

export function CartaoDiario() {
  const { resposta, modo } = useDadosAba()
  const dia = resposta?.diario
  const nPessoas = dia ? soPessoas(dia).length : 0
  const leitura = dia
    ? `${nPessoas} ${nPessoas === 1 ? 'pessoa' : 'pessoas'} no mapa de ${fmtData(dia.de)} a ${fmtData(dia.ate)}, em faixas fixas de horas.`
    : undefined
  return (
    <CartaoApontamento
      codigo="AP-DIARIO"
      titulo="Mapa de calor pessoa × dia"
      texto={CARTOES.diario}
      leitura={leitura}
      aplicaveis={['setor', 'equipe']} // o servidor recorta o mapa pelo Setor (K-337) e pela Equipe (K-286); os demais filtros não o afetam e a janela é a própria
      familiaCriterio="calendario"
      acoes={<SeletorJanela />}
      className="lg:col-span-12"
    >
      {(r) => (
        <>
          <p className="text-xs text-texto-2" data-testid="nota-mapa-modo">
            {modo === 'projeto' ? NOTA_MAPA_PROJETO : NOTA_MAPA_EQUIPE}
          </p>
          <Diario r={r} />
        </>
      )}
    </CartaoApontamento>
  )
}
