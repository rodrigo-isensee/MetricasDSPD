import { AguardandoColeta } from '@/components/ui/AguardandoColeta'
import { Link } from 'react-router'
import {
  Botao,
  CabecalhoPainel,
  EsqueletoCartao,
  ErroPagina,
  FaixaAtencao,
  SeloCalibracao,
  EstadoSemDadoReal,
  Icone,
  SeloOrigem,
  StatusMeta,
  TermoDica,
  useCalibracaoPronta,
  useEmCalibracao,
  useOrigemCartao,
  type EstadoFaixa,
  type ItemAtencao,
  contagemDaAmostra,
} from '@/components/ui'
import type { ResultadoVisaoGeral } from '@metricas-dspd/contratos'
import { AvisosDeContextoFontes } from '@/features/coleta/CalibracaoDasFontes'
import { FrescorFonte } from '@/features/coleta/FrescorFonte'
import { BotaoExportar } from '@/features/exportar'
import {
  motivoSemDadoReal,
  useDataReferencia,
  useErroDePainelSimulado,
  useMetrica,
  useModoMock,
} from '@/data'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fraseDoMotivo } from '@/lib/fraseDoMotivo'
import { fmtHU } from '@/features/sustentacao/formatar'
import { fmtData, fmtInteiro, fmtNumero, fmtPct } from '@/lib/formatar'
import {
  NOME_DO_NIVEL,
  ROTA_DO_NIVEL,
  resumirEspera,
  textoAlerta,
  termoAlerta,
  termoIndicador,
  ROTULO_LINK_NIVEL,
  textoIndicador,
  type Indicador,
} from './textos'

type Nivel = ResultadoVisaoGeral['niveis'][number]
type StatusNivel = Nivel['status']
type NivelId = Nivel['nivel']
type NivelEI = ResultadoVisaoGeral['esperaInvisivel'][number]['nivel']
type SemDado = NonNullable<ResultadoVisaoGeral['semDadoReal']>

/** Nome do S1 no catálogo: o cartão sem dado real fala do indicador, não do código. */
const NOME_S1 = entradaDoCatalogo('S1').nome

const ORDEM_NIVEIS: NivelId[] = ['operacional', 'tatico', 'estrategico', 'sustentacao']
const ORDEM_EI_FLUXO: NivelEI[] = ['FL1', 'FL2', 'FL3']

/** Motivo por parte sem dado real (110 E2.321): a parte aparece com o aviso, nunca some nem traz número. */
const motivoDaParte = (lista: SemDado | undefined, parte: string): string | undefined => {
  const motivo = lista?.find((x) => x.parte === parte)?.motivo
  return motivo === undefined ? undefined : fraseDoMotivo(motivo)
}

const intervalo = (j: { inicio: string; fim: string }) => `${fmtData(j.inicio)} a ${fmtData(j.fim)}`

/** O10 e O12 só existem na cadência semanal do Operacional: o link já a seleciona (VG-03). */
const CADENCIA_SEMANAL = new Set(['O10', 'O12'])
const destinoAlerta = (a: {
  nivel: keyof typeof ROTA_DO_NIVEL
  metrica: string
  ancora: string
}) =>
  a.nivel === 'operacional' && CADENCIA_SEMANAL.has(a.metrica)
    ? `/operacional?cadencia=semanal#${a.ancora}`
    : `${ROTA_DO_NIVEL[a.nivel]}#${a.ancora}`

function StatusIndicador({ i }: { i: Indicador }) {
  // Em calibração a meta não é avaliada: nada de Dentro/Fora (CA-05).
  if (useEmCalibracao()(i.codigo)) return <SeloCalibracao testid={`calibracao-${i.codigo}`} />
  if (i.status === 'insuficiente')
    return <StatusMeta status="sem-referencia" texto="Amostra pequena" />
  return <StatusMeta status={i.status === 'sem-meta' ? 'sem-meta' : i.status} />
}

const informativo = (i: Indicador) => i.informativo === true

/** K-734: marcador neutro (ícone + texto) e o período; em calibração o selo de calibração tem precedência. */
function MarcadorInformativo({ i }: { i: Indicador }) {
  if (useEmCalibracao()(i.codigo)) return <SeloCalibracao testid={`calibracao-${i.codigo}`} />
  return (
    <>
      <span
        data-testid={`informativo-${i.codigo}`}
        className="inline-flex items-center gap-1 rounded bg-superficie-2 px-2 py-0.5 font-semibold text-texto-2"
      >
        <Icone nome="info" className="size-3.5" />
        Informativo
      </span>
      {i.periodo && <span>{intervalo(i.periodo)}</span>}
    </>
  )
}

const ROTULO_STATUS: Record<
  StatusNivel,
  { status: 'dentro' | 'fora' | 'sem-referencia' | 'sem-meta'; texto: string }
> = {
  atencao: { status: 'fora', texto: 'Atenção' },
  dentro: { status: 'dentro', texto: 'Dentro da meta' },
  insuficiente: { status: 'sem-referencia', texto: 'Amostra pequena' },
  'sem-meta': { status: 'sem-meta', texto: 'Sem meta numérica' },
}

function CartaoNivelSemDado({ nivel, motivo }: { nivel: NivelId; motivo: string }) {
  const nome = NOME_DO_NIVEL[nivel]
  return (
    <section
      aria-labelledby={`nivel-${nivel}-titulo`}
      data-testid={`nivel-${nivel}`}
      id={`nivel-${nivel}`}
      className="flex flex-col gap-2 rounded-lg border border-borda bg-superficie p-4 lg:col-span-3"
    >
      <h3 id={`nivel-${nivel}-titulo`} className="text-base font-semibold">
        {nome}
      </h3>
      <EstadoSemDadoReal codigo={`VG-${nivel}`} motivo={motivo} />
      <Link
        to={ROTA_DO_NIVEL[nivel]}
        className="alvo w-fit rounded text-sm font-medium text-acento underline"
      >
        {ROTULO_LINK_NIVEL[nivel]}
      </Link>
    </section>
  )
}

function CartaoNivel({ n, motivoS1 }: { n: Nivel; motivoS1?: string | undefined }) {
  const nome = NOME_DO_NIVEL[n.nivel]
  const st =
    n.status === 'dentro' && motivoS1 !== undefined
      ? { ...ROTULO_STATUS.dentro, texto: `Dentro da meta, sem ${NOME_S1}` }
      : ROTULO_STATUS[n.status]
  const emCalibracao = useEmCalibracao()
  const calibrando = n.indicadores.some((i) => emCalibracao(i.codigo))
  // K-734: indicador só informativo não entra no corte de 3 nem no status do nível; a regra é por campo, não por nível.
  const mostrados = [
    ...n.indicadores.filter((i) => !informativo(i)).slice(0, 3),
    ...n.indicadores.filter(informativo),
  ]
  const soInformativo = mostrados.length > 0 && mostrados.every(informativo)
  const semDadoEstrategico = n.nivel === 'estrategico' && n.indicadores.length === 0
  return (
    <section
      aria-labelledby={`nivel-${n.nivel}-titulo`}
      data-testid={`nivel-${n.nivel}`}
      id={`nivel-${n.nivel}`}
      className="flex flex-col gap-2 rounded-lg border border-borda bg-superficie p-4 lg:col-span-3"
    >
      <h3 id={`nivel-${n.nivel}-titulo`} className="text-base font-semibold">
        {nome}
      </h3>
      {calibrando ? (
        <span className="w-fit">
          <SeloCalibracao testid={`calibracao-nivel-${n.nivel}`} />
        </span>
      ) : semDadoEstrategico ? null : soInformativo ? (
        <StatusMeta status="sem-meta" texto="Só informação, sem meta" className="w-fit" />
      ) : (
        <StatusMeta status={st.status} texto={st.texto} className="w-fit" />
      )}
      {semDadoEstrategico && (
        <p className="text-sm" data-testid="estrategico-sem-dado">
          Ainda não há dado do Estratégico para mostrar aqui.
        </p>
      )}
      <ul className="flex flex-1 flex-col gap-2 text-sm">
        {mostrados.map((i) => (
          <li
            key={i.codigo}
            data-testid={`indicador-${i.codigo}`}
            className="flex flex-col gap-0.5"
          >
            <span className="flex items-center gap-1">
              {textoIndicador(i)}
              {termoIndicador(i) && <TermoDica id={termoIndicador(i) as string} />}
            </span>
            {!(informativo(i) && i.valor === null) && i.semLimite !== true && (
              <span className="flex flex-wrap items-center gap-x-2 text-xs text-texto-2">
                {informativo(i) && i.status !== 'insuficiente' ? (
                  <MarcadorInformativo i={i} />
                ) : (
                  <StatusIndicador i={i} />
                )}
                {i.status !== 'insuficiente' && `em ${contagemDaAmostra(i.base.n, i.base.unidade)}`}
              </span>
            )}
          </li>
        ))}
        {motivoS1 !== undefined && (
          <li data-testid="s1-sem-dado" className="flex flex-col gap-1">
            <span className="flex flex-wrap items-center gap-1">
              {NOME_S1}
              <TermoDica id="mtta" />
              <TermoDica id="mttr" />
            </span>
            <EstadoSemDadoReal codigo="VG-S1" motivo={motivoS1} />
          </li>
        )}
      </ul>
      {soInformativo && (
        <p className="text-xs text-texto-2" data-testid="nota-informativo">
          Estes números são só informação: ainda não há meta combinada para eles. Não comparam
          equipes nem pessoas.
        </p>
      )}
      <p className="text-xs text-texto-2">Fonte: {n.fonte}</p>
      <Link
        to={ROTA_DO_NIVEL[n.nivel]}
        className="alvo w-fit rounded text-sm font-medium text-acento underline"
      >
        {ROTULO_LINK_NIVEL[n.nivel]}
      </Link>
    </section>
  )
}

const EI_NIVEIS = {
  FL1: {
    rotulo: 'Operacional',
    rota: '/operacional?cadencia=semanal#ei-fl1',
    link: 'Ver todos os tipos',
    entidade: 'demandas',
  },
  FL2: {
    rotulo: 'Tático',
    rota: '/tatico#ei-fl2',
    link: 'Detalhar',
    entidade: 'frentes',
  },
  FL3: {
    rotulo: 'Estratégico',
    rota: '/estrategico#ei-fl3',
    link: 'Ver todos os tipos',
    entidade: 'projetos',
  },
  SUST: {
    rotulo: 'Sustentação',
    rota: '/operacional?cadencia=sustentacao#ei-sust',
    link: 'Ver todas as prioridades',
    entidade: 'chamados',
  },
} as const

function LinhaEsperaSemDado({ nivel, motivo }: { nivel: NivelEI; motivo: string }) {
  return (
    <li className="flex flex-col gap-1" data-testid={`ei-resumo-${nivel.toLowerCase()}`}>
      <span className="font-semibold">{EI_NIVEIS[nivel].rotulo}:</span>
      <EstadoSemDadoReal codigo={`VG-EI-${nivel}`} motivo={motivo} />
    </li>
  )
}

/** Endereço com o parâmetro da aba do cartão, antes do hash (a rota pode ou não ter busca; o tipo exige o hash). */
function comAba(rota: `${string}#${string}`, param: string, aba: string): string {
  const corte = rota.indexOf('#')
  const caminho = rota.slice(0, corte)
  const hash = rota.slice(corte + 1)
  const sep = caminho.includes('?') ? '&' : '?'
  return `${caminho}${sep}${param}=${encodeURIComponent(aba)}#${hash}`
}

function LinhaEspera({ e }: { e: ResultadoVisaoGeral['esperaInvisivel'][number] }) {
  const cfg = EI_NIVEIS[e.nivel]
  const r = resumirEspera(e.segmentos)
  const horas = e.unidade === 'horas-uteis'
  const un = 'dias úteis'
  const casas = e.unidade === 'horas-uteis' ? 2 : 1
  const ok = r.escolhido
  // K-687 (S1-24): o link abre o cartão na aba do segmento que o resumo citou, não na primeira.
  const aba = (ok ?? r.maiorInsuficiente)?.chave
  const destino = aba ? comAba(cfg.rota, `ei_${e.nivel.toLowerCase()}`, aba) : cfg.rota
  return (
    <li
      className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
      data-testid={`ei-resumo-${e.nivel.toLowerCase()}`}
    >
      <span className="font-semibold">{cfg.rotulo}:</span>
      {ok ? (
        <span>
          {ok.rotulo ? `${ok.rotulo}: ` : ''}cliente{' '}
          {horas ? fmtHU(ok.est.valor.cliente) : `${fmtNumero(ok.est.valor.cliente, casas)} ${un}`},
          time {horas ? fmtHU(ok.est.valor.time) : `${fmtNumero(ok.est.valor.time, casas)} ${un}`}
          {e.nivel === 'SUST' ? (
            <>
              {ok.est.valor.filaInicial !== undefined && (
                <>, fila inicial {fmtHU(ok.est.valor.filaInicial)}</>
              )}
              {ok.est.valor.espera !== undefined && (
                <>, espera fora do time {fmtHU(ok.est.valor.espera)}</>
              )}{' '}
              ({fmtInteiro(ok.est.n)} {cfg.entidade}; cada número é a mediana da parte, os três não
              somam o tempo do cliente)
            </>
          ) : (
            <>
              , espera invisível <strong>{fmtPct(ok.est.valor.indicePct, 0)}</strong> (
              {fmtInteiro(ok.est.n)} {cfg.entidade})
            </>
          )}
        </span>
      ) : (
        <span>
          Amostra pequena
          {r.maiorInsuficiente
            ? `: ${contagemDaAmostra(r.maiorInsuficiente.n, cfg.entidade)}${r.maiorInsuficiente.rotulo ? ` (no maior segmento: ${r.maiorInsuficiente.rotulo})` : ''}`
            : ''}
        </span>
      )}
      <Link to={destino} className="alvo text-sm text-acento underline">
        {cfg.link}
      </Link>
    </li>
  )
}

const REUNIOES = [
  ['Daily de fluxo', 'Qual item mais velho não andou desde ontem?', '/operacional?cadencia=diaria'],
  [
    'Revisão de fluxo semanal',
    'O que mudou na nossa distribuição de tempo?',
    '/operacional?cadencia=semanal',
  ],
  [
    'Revisão da sustentação · semanal',
    'Estamos atendendo e restaurando dentro do combinado?',
    '/operacional?cadencia=sustentacao',
  ],
  ['Reunião de serviço', 'Estamos cumprindo o que publicamos?', '/tatico#t2'],
  ['Reposição e priorização', 'O que entra, e o que sai da fila para isso caber?', '/tatico#t4'],
  ['Revisão de portfólio', 'Estamos terminando ou só começando?', '/estrategico#e1'],
  ['Revisão estratégica', 'O que entregamos mudou algum número do negócio?', '/estrategico#e3'],
] as const

export default function VisaoGeralPage() {
  const data = useDataReferencia()
  const q = useMetrica('VISAO_GERAL', {})
  const pronta = useCalibracaoPronta()
  // A Visão geral tem uma origem só (a de VISAO_GERAL), não a das métricas que resume.
  const origemVisaoGeral = useOrigemCartao()('VISAO_GERAL')
  const carregandoSimulado = useModoMock() === 'carregando'
  const aguardando = !pronta && !carregandoSimulado
  if (useErroDePainelSimulado())
    return <ErroPagina erro="Erro simulado (mock=erro)" onTentarDeNovo={() => undefined} />
  // Antes de saber o que está em calibração, nenhum status é mostrado (some depois = pior que esperar).
  const d = pronta ? q.dados : undefined
  // K-734: indicador só informativo nunca gera alerta na faixa, mesmo que o contrato traga um.
  const infoDoNivel = new Set(
    d?.niveis.flatMap((n) =>
      n.indicadores.filter(informativo).map((i) => `${n.nivel}:${i.metrica}`),
    ),
  )
  const itens: ItemAtencao[] =
    d?.alertas
      .filter((a) => !infoDoNivel.has(`${a.nivel}:${a.metrica}`))
      .map((a) => ({
        id: `${a.nivel}-${a.codigo}`,
        texto: `${NOME_DO_NIVEL[a.nivel]}: ${textoAlerta(a)}`,
        para: destinoAlerta(a),
        codigo: a.metrica,
        // K-663: o marcador vem do servidor; o front só o mostra (sem recontar a classe).
        ...(a.amostraPequena === true ? { amostraPequena: true } : {}),
        ...(termoAlerta(a) ? { termo: termoAlerta(a) as string } : {}),
      })) ?? []
  const semDado = d?.semDadoReal
  // Parte sem dado real: a faixa nunca afirma "Nada pede atenção"; com todos os níveis sem dado, vira sem-dado-real.
  const estadoDaFaixa: EstadoFaixa = !semDado?.length
    ? 'ok'
    : ORDEM_NIVEIS.every((id) => motivoDaParte(semDado, id) !== undefined)
      ? 'sem-dado-real'
      : 'parcial'
  const eiDe = (n: NivelEI) => d?.esperaInvisivel.find((e) => e.nivel === n)
  const linhaEI = (n: NivelEI) => {
    const motivo = motivoDaParte(semDado, n)
    if (motivo !== undefined) return <LinhaEsperaSemDado key={n} nivel={n} motivo={motivo} />
    const e = eiDe(n)
    return e ? <LinhaEspera key={n} e={e} /> : null
  }
  return (
    <div className="flex flex-col gap-4">
      <CabecalhoPainel
        titulo="Visão geral"
        pergunta="O que pede atenção agora?"
        dataCorte={data}
        fonte="BusinessMap e Acelerato (blocos separados)"
        slug="visao-geral"
        frescor={
          <div className="flex flex-col gap-1" data-testid="frescor-fontes">
            <FrescorFonte dominio="businessmap" comNome />
            <FrescorFonte dominio="acelerato" comNome />
          </div>
        }
        publico="Consolidado de todas as equipes (o sistema não compara equipes), sem filtros nesta tela."
      />
      <div className="flex flex-wrap items-center gap-2" data-testid="barra-exportar">
        <BotaoExportar base="visao-geral" />
      </div>
      {pronta && <AvisosDeContextoFontes dominios={['businessmap', 'acelerato']} />}
      {d && (
        <div className="flex flex-wrap items-center gap-2" data-testid="origem-visao-geral">
          <SeloOrigem origem={origemVisaoGeral} />
        </div>
      )}
      {aguardando && <AguardandoColeta />}
      {!aguardando && (q.estado === 'carregando' || (q.estado === 'ok' && !pronta)) && (
        // Em tela larga reserva uma tela inteira: o conteúdo real é mais alto e o rodapé, ao descer, não gera CLS.
        <div className="lg:min-h-screen">
          <EsqueletoCartao codigo="VISAO_GERAL" titulo="Visão geral" altura={320} />
        </div>
      )}
      {q.estado === 'sem-dado-real' && (
        <div data-testid="sem-dado-real-VISAO_GERAL">
          <EstadoSemDadoReal
            codigo="VISAO_GERAL"
            motivo={fraseDoMotivo(motivoSemDadoReal(q.erro))}
          />
        </div>
      )}
      {q.estado === 'erro' && (
        <div
          role="alert"
          className="rounded-lg border border-alerta bg-alerta-fundo p-4"
          data-testid="estado-erro-VISAO_GERAL"
        >
          <p>Não foi possível carregar a visão geral.</p>
          <Botao onClick={q.recarregar} className="mt-2">
            Tentar de novo
          </Botao>
        </div>
      )}
      {d && (
        <>
          <FaixaAtencao
            momento="hoje"
            titulo="O que pede atenção agora"
            itens={itens}
            maximo={6}
            estado={estadoDaFaixa}
          />
          <section aria-labelledby="vg-reuniao" className="flex flex-col gap-2">
            <h2 id="vg-reuniao" className="text-lg font-bold">
              Por reunião
            </h2>
            <ul className="grid gap-2 lg:grid-cols-3">
              {REUNIOES.map(([nome, pergunta, para]) => (
                <li key={nome} className="rounded-md border border-borda bg-superficie p-3 text-sm">
                  <Link
                    to={para}
                    className="alvo inline-flex items-center font-semibold text-acento underline"
                  >
                    {nome}
                  </Link>
                  <p className="text-texto-2">{pergunta}</p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="vg-niveis" className="flex flex-col gap-2">
            <h2 id="vg-niveis" className="text-lg font-bold">
              Por nível
            </h2>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {ORDEM_NIVEIS.map((id) => {
                const motivo = motivoDaParte(semDado, id)
                if (motivo !== undefined)
                  return <CartaoNivelSemDado key={id} nivel={id} motivo={motivo} />
                const n = d.niveis.find((x) => x.nivel === id)
                return n ? (
                  <CartaoNivel
                    key={id}
                    n={n}
                    motivoS1={id === 'sustentacao' ? motivoDaParte(semDado, 'S1') : undefined}
                  />
                ) : null
              })}
            </div>
          </section>
          <section
            aria-labelledby="vg-ei"
            className="flex flex-col gap-2 rounded-lg border border-borda bg-superficie p-4"
            data-testid="ei-resumo"
          >
            <h2 id="vg-ei" className="text-lg font-bold">
              Espera invisível
            </h2>
            <p className="text-sm text-texto-2">
              Sempre as duas visões, de um segmento nomeado por nível: o de maior índice entre os
              que não têm amostra pequena.
            </p>
            <ul className="flex flex-col gap-2 text-sm">{ORDEM_EI_FLUXO.map(linhaEI)}</ul>
            <hr className="border-borda" />
            <p className="text-xs text-texto-2" data-testid="ei-fonte-sust">
              Fonte diferente (Acelerato). Não comparável com os níveis acima.
            </p>
            <ul className="flex flex-col gap-2 text-sm">{linhaEI('SUST')}</ul>
          </section>
        </>
      )}
      <details
        className="rounded-md border border-borda bg-superficie p-3"
        data-testid="sobre-estes-dados"
      >
        <summary className="alvo cursor-pointer text-sm font-semibold">Sobre estes dados</summary>
        <div className="mt-2 flex flex-col gap-2">
          <p className="text-sm text-texto-2" data-testid="preferencias-valem">
            As preferências de métricas valem para os painéis. Esta tela mostra tudo.{' '}
            <Link
              to="/preferencias"
              className="alvo inline-flex items-center text-acento underline"
            >
              Preferências
            </Link>
          </p>
          {d && (
            <p
              className="rounded-md border border-borda bg-superficie p-3 text-sm"
              data-testid="recorte-visao-geral"
            >
              Consolidado de todas as equipes. Recorte fixo, igual ao dos painéis, com a janela de
              cada nível. Operacional e Tático (últimas 12 semanas): {intervalo(d.recortes.fluxo)}.
              Estratégico (últimos 12 meses): {intervalo(d.recortes.estrategico)}. Sustentação, com
              janela própria (não são as 12 semanas do fluxo): {intervalo(d.recortes.sustentacao)}.
            </p>
          )}
        </div>
      </details>
    </div>
  )
}

export const handle = { titulo: 'Visão geral' }
