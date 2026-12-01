import {
  CATEGORIAS_SEM_HORAS_BUSINESSMAP,
  LINHA_DO_INDICADOR_CRUZAMENTO,
  type RespostaCapacidade,
} from '@metricas-dspd/contratos'
import { EstadoVazio, Secao } from '@/components/ui'
import { IndicadorPlacar } from './IndicadorPlacar'
import { Esforco } from './Placar'
import { ROTULO_CATEGORIA, VAZIO_ABA } from './textos'
import { CRUZAMENTOS as T, PASSOS, SELO_CRUZAMENTO, TEXTO_CRUZAMENTO } from './textosCruzamentos'

type Cruzamento = NonNullable<RespostaCapacidade['cruzamentos']>[number]

const semHoras = (id: string) =>
  (CATEGORIAS_SEM_HORAS_BUSINESSMAP as readonly string[]).includes(id)

/** A linha do placar onde o indicador BusinessMap do cruzamento mora (C4 e C5; o C6 só testa horas). */
const linhaDoIndicador = (id: string): string | undefined =>
  (LINHA_DO_INDICADOR_CRUZAMENTO as Record<string, string>)[id]

/**
 * Cartão de um cruzamento: o estado vem do servidor (os limiares são dele); o front só escolhe o texto do selo. Em categoria sem horas
 * do BusinessMap (Sustentação: C1 e C2), a frase da fonte sai de `Esforco`, que escreve "Sem horas: Sustentação vem do Acelerato".
 */
function Cartao({ c, dados }: { c: Cruzamento; dados: RespostaCapacidade }) {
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
      className={`flex flex-col gap-2 rounded-md border p-4 text-sm ${
        presente ? 'border-alerta bg-alerta-fundo' : 'border-borda-controle'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-texto">{texto.titulo}</h3>
        <span className="font-semibold text-texto" data-testid="selo-cruzamento">
          <span aria-hidden="true">{selo.simbolo} </span>
          {selo.texto}
        </span>
      </div>
      <div>
        <p className="text-xs text-texto-2">
          {T.horas}: {ROTULO_CATEGORIA[c.categoria]}
        </p>
        <div data-testid="horas-cruzamento">
          {linha ? <Esforco linha={linha} /> : <span>—</span>}
        </div>
      </div>
      <div data-testid="indicador-cruzamento">
        {indicador ? (
          <ul>
            <IndicadorPlacar indicador={indicador} />
          </ul>
        ) : (
          <p className="text-xs text-texto-2">{T.semIndicador}</p>
        )}
      </div>
      {c.estado === 'sem-dado' && !semHoras(c.categoria) && (
        <p className="text-xs text-texto-2" data-testid="sem-dado-cruzamento">
          {T.semDado}
        </p>
      )}
      <dl className="flex flex-col gap-1">
        <dt className="font-semibold text-texto">{T.hipotese}</dt>
        <dd className="text-texto-2">{texto.hipotese}</dd>
        <dt className="font-semibold text-texto">{T.comoInvestigar}</dt>
        <dd className="text-texto-2">{texto.comoInvestigar}</dd>
      </dl>
    </li>
  )
}

function Passos() {
  return (
    <div className="cap-secao-cartao">
      <Secao id="passos-analise" titulo={PASSOS.titulo}>
        <ol className="col-span-full flex flex-col gap-2 text-sm" data-testid="passos-analise">
          {PASSOS.itens.map((p, i) => (
            <li key={p.titulo} className="flex gap-3">
              <strong aria-hidden="true">{i + 1}</strong>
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
export function Cruzamentos({ dados }: { dados: RespostaCapacidade }) {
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
            <ul className="grid gap-3 md:grid-cols-2" aria-label={T.lista}>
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
