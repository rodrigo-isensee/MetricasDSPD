import { useDeferredValue, useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { ContextoNota, NotaAmostraTabela, useNotaDaTabela } from './NotaAmostraTabela'
import { RodapeExpandir, useCorteDeLinhas } from './ExpandirLinhas'
import { LINHAS_TABELA_LONGA, useMarcarCartaoLargo } from './CartaoLargo'
import { RegiaoRolavel } from './RegiaoRolavel'
import { TermoDica } from './TermoDica'
import { LINHAS_MINIMO_SELETOR, LINHAS_PADRAO, SeletorLinhas, TODAS } from './SeletorLinhas'
import { CabecalhoOrdenavel } from './CabecalhoOrdenavel'
import { BarraCelula } from './BarraCelula'
import { BuscaNaTabela } from './BuscaNaTabela'
import { palavrasDaBusca, textoDaLinha, textoRenderizadoDaLinha } from './buscaTexto'
import {
  exibirCelula,
  ordenarIndices,
  valorDaCelula,
  type CelulaOrdenavel,
  type SentidoOrdem,
  type TipoOrdem,
} from './ordenacao'

export interface ColunaTabela {
  chave: string
  titulo: string
  alinhar?: 'esquerda' | 'direita'
  /** Id do termo em `content/termos.ts`: mostra a dica "O que é P85?" ao lado do título (CA-1, CA-9). */
  termo?: string
  /** L2: a coluna ordena por este tipo (clique no título). Sem ele não ordena (texto livre, observações). */
  ordenar?: TipoOrdem
  /** L3: barra fina na célula numérica, proporcional ao maior valor da coluna. Ignorada com `comPessoa` (CA-15). */
  barra?: boolean
}

export { LINHAS_TABELA_LONGA }

const VAZIO_TITULO = 'Sem dados neste recorte.'
const VAZIO_ORIENTACAO = 'Amplie o período ou retire um filtro.'
export const AVISO_ORDEM_PESSOA = 'Ordem escolhida por você; ela não mede desempenho.'

/** Valor da barra: só número finito e não negativo; o resto não tem barra. */
const numeroDaBarra = (v: ReturnType<typeof valorDaCelula>) =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0

/** A célula é o conteúdo ou `celula(exibir, valor)`, que separa o exibido do valor de ordenação. */
export type LinhaTabela = Record<string, ReactNode | CelulaOrdenavel>

export interface TabelaDadosProps {
  /** Vira o `caption` e o rótulo da região rolável. */
  legenda: string
  colunas: readonly ColunaTabela[]
  linhas: readonly LinhaTabela[]
  codigo?: string
  /** Texto exibido quando não há linhas. Sem ele, duas linhas: "Sem dados neste recorte." e a orientação de período e filtro; onde não há período nem filtro, passe o texto próprio. */
  vazio?: string
  /** Id do texto de apoio visível, ligado à tabela por `aria-describedby`. */
  descritoPor?: string | undefined
  /** Corta a exibição neste número de linhas, com "Expandir"; sem ele, mostra todas (séries e matrizes). */
  limite?: number
  /** K-651: número de linhas visíveis; havendo mais, a região rola por dentro (cabeçalho fixo). Sem ele vale a altura padrão. */
  linhasVisiveis?: number
  /** K-783: trecho da `legenda` que diz a ordem de abertura (ex.: "abre do mais antigo ao mais novo"); com uma coluna ordenada pelo usuário, o `caption` troca o trecho por "ordenada por X, crescente" e deixa de afirmar uma ordem que já não vale. */
  ordemPadrao?: string
  /** Ordem que é a informação (série, matriz): sem seletor de linhas e sem ordenação. */
  ordemFixa?: boolean
  /** Tira só o seletor de linhas (a ordenação fica): onde um corte próprio já anuncia quantas linhas aparecem (AP-PROJETO, 097). */
  semSeletorLinhas?: boolean
  /** Tabela com coluna de pessoa (decisão 1b): mostra o aviso da ordem por valor (CA-16); nunca barra, posição nem destaque. */
  comPessoa?: boolean
  /** O cartão já mostra o aviso da ordem (filtro Ordem por total): a tabela não repete a frase ao ordenar por coluna. */
  avisoOrdemFora?: boolean
  /** Linhas de amostra insuficiente (menos de 20 itens), pelo índice original: vão ao fim em qualquer ordem (CA-8). */
  amostraInsuficiente?: (indiceOriginal: number) => boolean
  /** Unidade no plural do texto "Mostrando 5 de 24 <unidade>"; padrão "itens". */
  unidade?: string
  /** Sufixo do testid do botão quando o cartão tem mais de uma região cortável. */
  regiao?: string
  /** E1.733 (P0): campo "Buscar nesta tabela" acima da tabela. Desligado por padrão: nenhuma tabela atual muda. */
  busca?: boolean
  /** Decisão do dono P2: a busca só aparece com pelo menos este número de linhas de origem (padrão 6: até 5 linhas, sem campo). */
  buscaMinimoLinhas?: number
  /** Decisão do dono P2: série e matriz (`ordemFixa`) ficam sem o campo; `true` só para quem decidir o contrário. */
  buscaEmOrdemFixa?: boolean
  /** Texto de apoio ao lado da contagem da busca (ex.: "buscando nas 50 linhas carregadas de 312", decisão P3). */
  avisoBusca?: string
}

/**
 * Tabela de dados equivalente a um gráfico. A região rola na horizontal, tem rótulo e
 * `tabindex="0"` (critério 101). Primeira coluna como `th scope="row"`, fixa à esquerda (cabeçalho e linhas) quando a tabela rola.
 */
export function TabelaDados({
  legenda,
  ordemPadrao,
  colunas,
  linhas,
  codigo,
  vazio,
  descritoPor,
  limite,
  linhasVisiveis,
  ordemFixa,
  semSeletorLinhas,
  comPessoa,
  avisoOrdemFora,
  amostraInsuficiente,
  unidade,
  regiao,
  busca,
  buscaMinimoLinhas = 6,
  buscaEmOrdemFixa = false,
  avisoBusca,
}: TabelaDadosProps) {
  const idTabela = useId()
  const idTexto = useId()
  const idNota = useId()
  const { registro, temNota } = useNotaDaTabela()
  // L2: ordem escolhida (estado local, sem guardar entre visitas, CA-9): nula é a ordem padrão, a de chegada.
  const [ordem, setOrdem] = useState<{ chave: string; sentido: SentidoOrdem } | null>(null)
  const [anuncio, setAnuncio] = useState('')
  const colunaOrdem = ordem ? colunas.find((c) => c.chave === ordem.chave) : undefined
  // A coluna ordenada saiu (ou a tabela virou `ordemFixa`): volta à ordem padrão, sem "Voltar" solto.
  if (ordem && (!colunaOrdem?.ordenar || ordemFixa)) setOrdem(null)
  // CA-15: com pessoa, nada de barra (nem posição nem destaque, que o componente não tem).
  const maximos = useMemo(
    () =>
      colunas.map((c) => {
        if (!c.barra || comPessoa) return 0
        let maior = 0
        // Linha de amostra insuficiente não ganha barra e, por isso, não entra na escala das outras.
        linhas.forEach((l, i) => {
          if (amostraInsuficiente?.(i) === true) return
          maior = Math.max(maior, numeroDaBarra(valorDaCelula(l[c.chave])))
        })
        return maior
      }),
    [colunas, linhas, comPessoa, amostraInsuficiente],
  )
  const indices = useMemo(() => {
    const todos = linhas.map((_, i) => i)
    if (!ordem || !colunaOrdem?.ordenar || ordemFixa) return todos
    const valores = linhas.map((l) => valorDaCelula(l[ordem.chave]))
    return ordenarIndices(valores, colunaOrdem.ordenar, ordem.sentido, amostraInsuficiente)
  }, [linhas, ordem, colunaOrdem, ordemFixa, amostraInsuficiente])
  // E1.733: a busca filtra primeiro e a ordem escolhida segue valendo sobre o resultado (CA-7).
  const [termo, setTermo] = useState('')
  const termoAplicado = useDeferredValue(termo)
  const comBusca =
    busca === true &&
    linhas.length > 0 &&
    linhas.length >= buscaMinimoLinhas &&
    (!ordemFixa || buscaEmOrdemFixa)
  const palavras = useMemo(
    () => (comBusca ? palavrasDaBusca(termoAplicado) : []),
    [comBusca, termoAplicado],
  )
  const textosEstaticos = useMemo(
    () =>
      comBusca
        ? linhas.map((l) =>
            textoDaLinha(
              l,
              colunas.map((c) => c.chave),
            ),
          )
        : [],
    [comBusca, linhas, colunas],
  )
  // Célula montada como componente só mostra o texto depois de renderizada: o leitor carrega sob demanda
  // (chunk próprio, só quando há termo digitado) e troca o texto estático pelo da tela; até lá vale o estático.
  const [renderizados, setRenderizados] = useState<{
    origem: readonly string[]
    textos: string[]
  }>()
  useEffect(() => {
    if (!comBusca || palavras.length === 0) return
    let ativo = true
    void import('react-dom/server').then(({ renderToStaticMarkup }) => {
      if (!ativo) return
      const chaves = colunas.map((c) => c.chave)
      setRenderizados({
        origem: textosEstaticos,
        textos: linhas.map((l) => textoRenderizadoDaLinha(l, chaves, renderToStaticMarkup)),
      })
    })
    return () => {
      ativo = false
    }
  }, [comBusca, palavras.length, linhas, colunas, textosEstaticos])
  const textos = renderizados?.origem === textosEstaticos ? renderizados.textos : textosEstaticos
  const filtrados = useMemo(
    () =>
      palavras.length === 0
        ? indices
        : indices.filter((i) => palavras.every((p) => (textos[i] as string).includes(p))),
    [indices, palavras, textos],
  )
  const buscando = palavras.length > 0
  const corte = useCorteDeLinhas(filtrados.length, limite)
  const ordenadas = buscando || ordem ? filtrados.map((i) => linhas[i] as LinhaTabela) : linhas
  const visiveis = limite === undefined ? ordenadas : ordenadas.slice(0, corte.quantas)
  const acionar = (c: ColunaTabela) => {
    const proximo: SentidoOrdem | null =
      ordem?.chave !== c.chave ? 'asc' : ordem.sentido === 'asc' ? 'desc' : null
    setOrdem(proximo ? { chave: c.chave, sentido: proximo } : null)
    setAnuncio(
      proximo
        ? `Ordenado por ${c.titulo}, ${proximo === 'asc' ? 'crescente' : 'decrescente'}` +
            (comPessoa && c.ordenar === 'numero' ? `. ${AVISO_ORDEM_PESSOA}` : '')
        : 'Ordem padrão restaurada',
    )
  }
  const voltarAoPadrao = () => {
    const chave = ordem?.chave
    setOrdem(null)
    setAnuncio('Ordem padrão restaurada')
    const j = colunas.findIndex((c) => c.chave === chave)
    document.getElementById(`${idTabela}-ord-${j}`)?.focus()
  }
  const celulaComBarra = (
    c: ColunaTabela,
    conteudo: LinhaTabela[string],
    indiceOriginal: number,
  ) => {
    const v = valorDaCelula(conteudo)
    const max = maximos[colunas.indexOf(c)] as number
    if (!c.barra || comPessoa || max <= 0 || typeof v !== 'number' || v <= 0) {
      return exibirCelula(conteudo)
    }
    if (amostraInsuficiente?.(indiceOriginal) === true) return exibirCelula(conteudo)
    return (
      <BarraCelula valor={v} maximo={max}>
        {exibirCelula(conteudo)}
      </BarraCelula>
    )
  }
  // K-783 A1: a legenda não pode dizer "abre do mais antigo" com a tabela ordenada por outra coluna.
  const textoOrdem = ordem
    ? `ordenada por ${colunaOrdem?.titulo ?? ''}, ${ordem.sentido === 'asc' ? 'crescente' : 'decrescente'}`
    : ''
  const legendaAtiva =
    ordem && ordemPadrao && legenda.includes(ordemPadrao)
      ? legenda.replace(ordemPadrao, textoOrdem)
      : legenda
  const cortada = limite !== undefined && corte.cortavel
  // A rolagem interna vale para as linhas desenhadas; a largura do cartão, para o total (igual ao expandir e nos dois modos).
  // Seletor "Linhas visíveis": só onde nada fixa o número (sem `limite`, `linhasVisiveis` nem `ordemFixa`) e com mais de 5 linhas.
  const [escolha, setEscolha] = useState(LINHAS_PADRAO)
  const comSeletor =
    limite === undefined &&
    linhasVisiveis === undefined &&
    !ordemFixa &&
    !semSeletorLinhas &&
    linhas.length > LINHAS_MINIMO_SELETOR
  // Sem resultado na busca o seletor só repetiria "Mostrando 0 de 0".
  const mostraSeletor = comSeletor && !(buscando && filtrados.length === 0)
  const efetivas =
    comSeletor && escolha !== LINHAS_PADRAO
      ? escolha === TODAS
        ? filtrados.length
        : escolha
      : linhasVisiveis
  const longa = visiveis.length > (efetivas ?? LINHAS_TABELA_LONGA)
  useMarcarCartaoLargo(linhas.length)
  const descrito = [
    descritoPor,
    cortada || mostraSeletor ? idTexto : undefined,
    temNota ? idNota : undefined,
  ]
    .filter(Boolean)
    .join(' ')
  const avisoDeOrdem = comPessoa && !avisoOrdemFora && colunaOrdem?.ordenar === 'numero'
  return (
    <ContextoNota.Provider value={registro}>
      {/* K-854: o aviso fica acima da tabela, junto da legenda; em tabela longa não some abaixo da rolagem. */}
      {ordem && avisoDeOrdem && <p className="mb-1 text-sm text-texto-2">{AVISO_ORDEM_PESSOA}</p>}
      {comBusca && (
        <BuscaNaTabela
          valor={termo}
          aoMudar={setTermo}
          idTabela={idTabela}
          legenda={legenda}
          encontradas={filtrados.length}
          total={linhas.length}
          {...(avisoBusca ? { aviso: avisoBusca } : {})}
        />
      )}
      <RegiaoRolavel
        rotulo={`Tabela de ${legenda}`}
        testid={codigo ? `tabela-${codigo}` : undefined}
        vertical={longa}
        linhasVisiveis={efetivas}
      >
        <table
          id={idTabela}
          className="w-full border-collapse text-sm"
          aria-describedby={descrito || undefined}
        >
          <caption className="px-3 py-2 text-left text-xs text-texto-2">{legendaAtiva}</caption>
          <thead>
            <tr>
              {colunas.map((c, j) => (
                <th
                  key={c.chave}
                  scope="col"
                  {...(c.ordenar && !ordemFixa
                    ? {
                        // O botão tem o rótulo "Ordenar por X"; o cabeçalho segue chamando-se X ao ler uma célula.
                        'aria-label': c.titulo,
                        'aria-sort':
                          ordem?.chave !== c.chave
                            ? 'none'
                            : ordem.sentido === 'asc'
                              ? 'ascending'
                              : 'descending',
                      }
                    : {})}
                  className={`bg-superficie-2 px-3 py-2 font-semibold ${c.alinhar === 'direita' ? 'text-right' : 'text-left'}${j === 0 ? ' sticky left-0 top-0 z-20 border-r border-borda' : ' sticky top-0 z-10'}`}
                >
                  {c.ordenar && !ordemFixa ? (
                    <CabecalhoOrdenavel
                      id={`${idTabela}-ord-${j}`}
                      titulo={c.titulo}
                      sentido={ordem?.chave === c.chave ? ordem.sentido : null}
                      controla={idTabela}
                      aoAcionar={() => acionar(c)}
                    />
                  ) : (
                    c.titulo
                  )}
                  {c.termo && (
                    <span className="ml-1 inline-block align-middle font-normal">
                      <TermoDica id={c.termo} />
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {buscando && filtrados.length === 0 && (
              <tr>
                <td colSpan={colunas.length} className="px-3 py-2 text-texto-2">
                  <span className="block max-w-full truncate font-medium text-texto">
                    Nenhuma linha encontrada para '{termoAplicado.trim()}'.
                  </span>
                  <span className="block">
                    Revise o texto ou use Limpar busca para ver as {linhas.length} linhas.
                  </span>
                </td>
              </tr>
            )}
            {linhas.length === 0 && (
              <tr>
                <td colSpan={colunas.length} className="px-3 py-2 text-texto-2">
                  {vazio === undefined ? (
                    <>
                      <span className="block font-medium text-texto">{VAZIO_TITULO}</span>
                      <span className="block">{VAZIO_ORIENTACAO}</span>
                    </>
                  ) : (
                    vazio
                  )}
                </td>
              </tr>
            )}
            {visiveis.map((l, i) => (
              <tr
                key={filtrados[i] as number}
                className="border-t border-borda bg-superficie even:bg-[color-mix(in_srgb,var(--superficie-2)_45%,var(--superficie))] hover:bg-acento-fundo"
              >
                {colunas.map((c, j) =>
                  j === 0 ? (
                    <th
                      key={c.chave}
                      scope="row"
                      className="sticky left-0 min-w-32 border-r border-borda bg-inherit px-3 py-2 text-left font-medium"
                    >
                      {exibirCelula(l[c.chave])}
                    </th>
                  ) : (
                    <td
                      key={c.chave}
                      className={`min-w-28 px-3 py-2 tabular-nums ${c.alinhar === 'direita' ? 'text-right' : ''}`}
                    >
                      {celulaComBarra(c, l[c.chave], filtrados[i] as number)}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </RegiaoRolavel>
      <p role="status" className="sr-only">
        {anuncio}
      </p>
      {ordem && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-texto-2">
          <button type="button" onClick={voltarAoPadrao} className="alvo rounded-md underline">
            Voltar à ordem padrão
          </button>
        </div>
      )}
      {temNota && <NotaAmostraTabela id={idNota} />}
      {mostraSeletor && (
        <SeletorLinhas
          escolha={escolha}
          total={filtrados.length}
          aoEscolher={setEscolha}
          idTexto={idTexto}
          idTabela={idTabela}
          ordem={colunaOrdem ? `ordenada por ${colunaOrdem.titulo}` : 'ordem padrão'}
          codigo={codigo}
          {...(unidade ? { unidade } : {})}
        />
      )}
      {cortada && (
        <RodapeExpandir
          total={filtrados.length}
          limite={limite}
          expandido={corte.expandido}
          aoAlternar={corte.alternar}
          idRegiao={idTabela}
          idTexto={idTexto}
          legenda={legenda}
          {...(codigo ? { codigo } : {})}
          {...(unidade ? { unidade } : {})}
          {...(regiao ? { regiao } : {})}
        />
      )}
    </ContextoNota.Provider>
  )
}
