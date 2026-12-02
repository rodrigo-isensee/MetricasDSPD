import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { RegiaoRolavel, Secao } from '@/components/ui'
import { fmtNumero, fmtPct } from '@/lib/formatar'
import { BuscaNaTabela } from '@/components/ui/BuscaNaTabela'
import { LinhaSemAcerto, useBuscaLista } from './buscaLista'
import { formatarValor } from './formatarUnidade'
import { IndicadorPlacar } from './IndicadorPlacar'
import { COR_CATEGORIA, MOVIMENTO_ESFORCO, PLACAR as T, ROTULO_CATEGORIA } from './textos'

type Aceleratos = RespostaCapacidadeV2['acelerato']['indicadores']
type Linha = RespostaCapacidadeV2['businessmap']['placar']['linhas'][number]

const CABECALHO =
  'border-b border-borda p-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-texto-2'
const CELULA = 'p-2.5'

/** Esforço: % das horas e variação em p.p. como vêm do DTO. Sem % (pct nulo): traço, nunca 0% nem barra. */
export function Esforco({ linha }: { linha: Linha }) {
  if (linha.pct === null) return <span>—</span>
  const mov = MOVIMENTO_ESFORCO[linha.movimento]
  return (
    <>
      <strong>{fmtPct(linha.pct, 1)}</strong>
      <span className="block text-xs text-texto-2">
        {linha.variacaoPp === null || !mov ? (
          T.semBase
        ) : (
          <>
            <span aria-hidden="true">{mov.simbolo} </span>
            <span className="sr-only">{mov.texto} </span>
            {linha.variacaoPp > 0 ? '+' : ''}
            {fmtNumero(linha.variacaoPp, 1)} p.p.
          </>
        )}
      </span>
    </>
  )
}

/** Aba Placar: uma linha por categoria na ordem do DTO, com a frase da Leitura vinda do DTO (o front não calcula nada). */
export function Placar({ dados }: { dados: RespostaCapacidadeV2 }) {
  const frases = new Map(dados.leitura.linhas.map((l) => [l.categoria, l.frase]))
  // Os indicadores do Acelerato vêm do bloco `acelerato` e caem na linha indicada por `linhaPlacar`; nada é somado com o BusinessMap.
  const doAcelerato = new Map<string, Aceleratos>()
  for (const i of dados.acelerato.indicadores)
    doAcelerato.set(i.linhaPlacar, [...(doAcelerato.get(i.linhaPlacar) ?? []), i])
  const textoDaLinha = (l: Linha) =>
    [
      ROTULO_CATEGORIA[l.categoria],
      l.pct === null ? '' : fmtPct(l.pct, 1),
      l.variacaoPp === null ? '' : `${fmtNumero(l.variacaoPp, 1)} p.p.`,
      frases.get(l.categoria) ?? T.semLeitura,
      ...[...l.indicadores, ...(doAcelerato.get(l.categoria) ?? [])].flatMap((i) => [
        i.rotulo,
        !i.semDado && i.atual !== null ? formatarValor(i.unidade, i.atual) : '',
      ]),
    ].join(' ')
  const todas = dados.businessmap.placar.linhas
  const { idTabela, termo, setTermo, comBusca, filtrados, buscando } = useBuscaLista(
    todas,
    textoDaLinha,
  )
  return (
    <Secao id="placar" titulo={T.titulo}>
      <div className="col-span-full flex flex-col gap-3" data-testid="placar-capacidade">
        <p className="text-sm text-texto-2">{T.legenda}</p>
        <div
          className="[&>[data-testid=regiao-placar]]:rounded-none [&>[data-testid=regiao-placar]]:border-0"
          data-testid="cartao-placar"
        >
          {comBusca && (
            <BuscaNaTabela
              valor={termo}
              aoMudar={setTermo}
              idTabela={idTabela}
              legenda={T.titulo}
              encontradas={filtrados.length}
              total={todas.length}
            />
          )}
          <RegiaoRolavel rotulo={T.tabela} testid="regiao-placar">
            <table
              id={idTabela}
              className="w-full border-collapse text-[13px]"
              aria-label={T.tabela}
            >
              <thead>
                <tr>
                  {T.colunas.map((h) => (
                    <th key={h} scope="col" className={CABECALHO}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {buscando && filtrados.length === 0 && (
                  <LinhaSemAcerto colSpan={T.colunas.length} termo={termo} total={todas.length} />
                )}
                {filtrados.map((l) => {
                  const acelerato = doAcelerato.get(l.categoria) ?? []
                  return (
                    <tr
                      key={l.categoria}
                      data-testid="linha-placar"
                      className="border-b border-borda align-top last:border-b-0 even:bg-superficie-2"
                    >
                      <th scope="row" className={`${CELULA} text-left font-semibold`}>
                        <span
                          aria-hidden="true"
                          className="mr-2 inline-block h-7 w-1.5 rounded-[3px] align-middle"
                          style={{ background: COR_CATEGORIA[l.categoria] }}
                        />
                        {ROTULO_CATEGORIA[l.categoria]}
                      </th>
                      <td data-testid="esforco-placar" className={CELULA}>
                        <Esforco linha={l} />
                      </td>
                      <td className={CELULA}>
                        {l.indicadores.length > 0 && (
                          <ul className="flex flex-col gap-1">
                            {l.indicadores.map((i) => (
                              <IndicadorPlacar key={i.id} indicador={i} />
                            ))}
                          </ul>
                        )}
                        {acelerato.length > 0 && (
                          <ul
                            className="mt-1 flex flex-col gap-1"
                            aria-label={T.listaAcelerato}
                            data-testid="indicadores-acelerato"
                          >
                            {acelerato.map((i) => (
                              <IndicadorPlacar key={i.id} indicador={i} />
                            ))}
                          </ul>
                        )}
                      </td>
                      <td data-testid="leitura-placar" className={`${CELULA} font-semibold`}>
                        {frases.get(l.categoria) ?? T.semLeitura}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </RegiaoRolavel>
        </div>
        <ul className="text-xs text-texto-2" data-testid="notas-placar">
          {T.notas.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </Secao>
  )
}
