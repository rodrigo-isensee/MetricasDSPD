import { LINHA_DO_INDICADOR_CRUZAMENTO, type RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { EstadoVazio, Secao } from '@/components/ui'
import { formatarValor } from './formatarUnidade'
import { Esforco } from './Placar'
import { PLACAR, ROTULO_CATEGORIA, SITUACAO, VAZIO_ABA } from './textos'
import {
  CRUZAMENTOS as T,
  INDICADOR_SEM_FONTE,
  PASSOS,
  SELO_CRUZAMENTO,
  TEXTO_CRUZAMENTO,
} from './textosCruzamentos'

type Cruzamento = NonNullable<RespostaCapacidadeV2['cruzamentos']>[number]
type Linha = RespostaCapacidadeV2['businessmap']['placar']['linhas'][number]
type Indicador =
  Linha['indicadores'][number] | RespostaCapacidadeV2['acelerato']['indicadores'][number]

/** Destaque do padrão presente: amarelo do protótipo (var da casca), nunca o vermelho do alerta; o selo em texto leva o significado. */
const ESTILO_DESTAQUE = {
  background: 'color-mix(in srgb, var(--cap-amarelo) 22%, var(--cap-painel))',
  // Borda mais escura que o amarelo de preenchimento: o amarelo puro some sobre fundo claro (contraste abaixo de 3:1).
  borderColor: 'color-mix(in srgb, var(--cap-amarelo) 60%, #000)',
} as const

const NUMERO_GRANDE = 'block text-[22px] font-bold leading-tight text-texto'

/** Segundo número grande do cartão: o indicador com valor e base. Sem fonte ou sem dado: o nome e "sem dado ainda", nunca número. */
function IndicadorGrande({
  indicador,
  sem,
}: {
  indicador?: Indicador | undefined
  sem?: string | undefined
}) {
  if (!indicador)
    return (
      <>
        <span className="text-xs text-texto-2">{sem ?? T.semIndicador}</span>
        {sem && <span className="block text-sm text-texto-2">{PLACAR.semDado}</span>}
      </>
    )
  if (indicador.semDado)
    return (
      <>
        <span className="text-xs text-texto-2">{indicador.rotulo}</span>
        <span className="block text-sm text-texto-2">{PLACAR.semDado}</span>
      </>
    )
  const situacao = SITUACAO[indicador.situacao]
  return (
    <>
      <span className="text-xs text-texto-2">{indicador.rotulo}</span>
      <strong className={NUMERO_GRANDE}>
        {indicador.atual === null
          ? PLACAR.semDado
          : formatarValor(indicador.unidade, indicador.atual)}
      </strong>
      <span className="block text-xs text-texto-2">
        {T.base}:{' '}
        {indicador.base === null
          ? PLACAR.semBase
          : formatarValor(indicador.unidade, indicador.base)}
        {indicador.origem === 'acelerato' && (
          <span className="ml-2" data-testid="fonte-indicador">
            {PLACAR.fonteAcelerato}
          </span>
        )}
        {situacao && (
          <span className="ml-2 font-semibold" data-testid="situacao-indicador">
            <span aria-hidden="true">{situacao.simbolo} </span>
            {situacao.texto}
          </span>
        )}
      </span>
      {indicador.aviso && <span className="block text-xs text-alerta">{indicador.aviso}</span>}
    </>
  )
}

/** A linha do placar onde o indicador BusinessMap do cruzamento mora (C4 e C5; o C6 só testa horas). */
const linhaDoIndicador = (id: string): string | undefined =>
  (LINHA_DO_INDICADOR_CRUZAMENTO as Record<string, string>)[id]

/**
 * Cartão de um cruzamento: o estado vem do servidor (os limiares são dele); o front só escolhe o texto do selo. A Sustentação (C1 e C2) tem
 * horas como as demais categorias, vindas do DTO; `Esforco` mostra % ou traço.
 */
function Cartao({ c, dados }: { c: Cruzamento; dados: RespostaCapacidadeV2 }) {
  const texto = TEXTO_CRUZAMENTO[c.id]
  const selo = SELO_CRUZAMENTO[c.estado]
  const presente = c.estado === 'presente'
  const linha = dados.businessmap.placar.linhas.find((l) => l.categoria === c.categoria)
  const indicador =
    c.indicador === null
      ? undefined
      : c.indicador.bloco === 'acelerato'
        ? dados.acelerato.indicadores.find((i) => i.id === c.indicador?.id)
        : dados.businessmap.placar.linhas
            .find((l) => l.categoria === linhaDoIndicador(c.id))
            ?.indicadores.find((i) => i.id === c.indicador?.id)
  return (
    <li
      data-testid="cruzamento"
      data-id={c.id}
      data-estado={c.estado}
      data-destaque={presente ? 'sim' : 'nao'}
      className="cap-cartao flex flex-col gap-2 text-sm"
      style={presente ? ESTILO_DESTAQUE : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-texto">{texto.titulo}</h3>
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-bold text-texto"
          style={
            presente
              ? { background: 'var(--cap-amarelo)', color: '#1a1f2b' }
              : { background: 'var(--cap-linha)' }
          }
          data-testid="selo-cruzamento"
        >
          <span aria-hidden="true">{selo.simbolo} </span>
          {selo.texto}
        </span>
      </div>
      <p
        className="text-xs font-bold uppercase tracking-wide text-texto-2"
        data-testid="rotulo-fato"
      >
        {T.fato}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className="text-xs text-texto-2">
            {T.horas}: {ROTULO_CATEGORIA[c.categoria]}
          </p>
          <div className="text-[22px] font-bold leading-tight" data-testid="horas-cruzamento">
            {linha ? <Esforco linha={linha} /> : <span>—</span>}
          </div>
        </div>
        <div data-testid="indicador-cruzamento">
          <IndicadorGrande
            indicador={indicador}
            sem={c.indicador === null ? INDICADOR_SEM_FONTE[c.id] : undefined}
          />
        </div>
      </div>
      {c.estado === 'sem-dado' && (
        <p className="text-xs text-texto-2" data-testid="sem-dado-cruzamento">
          {T.semDado}
        </p>
      )}
      <dl
        className="flex flex-col gap-1 border-t border-dashed border-[color:var(--cap-linha)] pt-2.5"
        data-testid="bloco-hipotese"
      >
        <dt className="text-xs font-bold uppercase tracking-wide text-[color:var(--cap-indigo)]">
          {T.hipotese}
        </dt>
        <dd className="text-xs text-texto-2">{T.hipoteseAviso}</dd>
        <dd className="italic text-texto">{texto.hipotese}</dd>
        <dt className="text-xs font-bold uppercase tracking-wide text-[color:var(--cap-indigo)]">
          {T.comoInvestigar}
        </dt>
        <dd className="text-texto">{texto.comoInvestigar}</dd>
      </dl>
    </li>
  )
}

function Passos() {
  return (
    <div className="cap-secao-cartao">
      <Secao id="passos-analise" titulo={PASSOS.titulo}>
        <ol
          className="col-span-full grid grid-cols-1 gap-3 text-sm min-[441px]:grid-cols-2 min-[851px]:grid-cols-3"
          data-testid="passos-analise"
        >
          {PASSOS.itens.map((p, i) => (
            <li key={p.titulo} className="flex gap-2.5">
              <strong
                aria-hidden="true"
                className="grid size-[26px] flex-none place-items-center rounded-full"
                style={{ background: 'var(--cap-amarelo)', color: 'var(--cap-faixa)' }}
              >
                {i + 1}
              </strong>
              <span>
                <strong className="text-texto">{p.titulo}</strong>
                <span className="block text-texto-2">{p.texto}</span>
              </span>
            </li>
          ))}
        </ol>
      </Secao>
    </div>
  )
}

/**
 * Aba Cruzamentos e análise: os sete cartões na ordem do DTO e os seis passos. Sem `cruzamentos` no DTO, "sem dado ainda".
 * Os seis passos ficam só nesta aba, longe da tabela por pessoa (G8). O front não soma nem calcula: só mostra o que o DTO traz.
 */
export function Cruzamentos({ dados }: { dados: RespostaCapacidadeV2 }) {
  const lista = dados.cruzamentos
  return (
    <div className="flex flex-col gap-6" data-testid="cruzamentos-capacidade">
      {lista ? (
        <Secao id="cruzamentos" titulo={T.titulo}>
          <div className="col-span-full flex flex-col gap-3">
            <p className="text-sm text-texto-2">{T.legenda}</p>
            <p className="text-xs text-texto-2" data-testid="legenda-selos">
              {T.legendaSelos}
            </p>
            <ul className="cap-par" aria-label={T.lista}>
              {lista.map((c) => (
                <Cartao key={c.id} c={c} dados={dados} />
              ))}
            </ul>
          </div>
        </Secao>
      ) : (
        <EstadoVazio
          codigo="CAP-cruzamentos"
          titulo={VAZIO_ABA.cruzamentos.titulo}
          texto={VAZIO_ABA.cruzamentos.texto}
        />
      )}
      <Passos />
    </div>
  )
}
