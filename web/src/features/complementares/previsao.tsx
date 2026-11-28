import { useState } from 'react'
import { type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import {
  AmostraInsuficiente,
  SemPrioridade,
  SeletorLocal,
  SeloAmostraPequena,
  TabelaDados,
} from '@/components/ui'
import { LegendaPrevisao } from '@/components/ui/LegendaPrevisao'
import { useMetrica } from '@/data'
import {
  fmtData,
  fmtDiasUteis,
  fmtInteiro,
  fmtPct,
  fmtTrimestre,
  fmtUmaCasa,
  plural,
  textoJanela,
} from '@/lib/formatar'
import { textoTaxa } from '@/features/painel/propsCartao'
import { CartaoComplementar } from './CartaoComplementar'
import { Leia } from './comuns'

interface P {
  filtros: FiltrosFluxo
}

const periodos = (n: number, g: 'dia' | 'semana') =>
  `${fmtInteiro(n)} ${g === 'semana' ? plural(n, 'semana', 'semanas') : plural(n, 'dia', 'dias')}`

type Pct = { p50: number; p85: number; p95: number }

/** Previsão do servidor: `ok` (20 ou mais) ou `insuficiente`, com `valor` quando o servidor o manda (decisão 11a). */
type PrevisaoServidor<V> =
  { status: 'ok'; valor: V } | { status: 'insuficiente'; valor?: V | undefined }

/** Tem número para mostrar (ok, ou amostra pequena com valor). */
const temValor = (p: PrevisaoServidor<unknown>) => p.status === 'ok' || p.valor !== undefined
/** Amostra pequena: o valor existe, mas vem de menos itens do que o servidor publica sem ressalva. */
const ePequena = (p: PrevisaoServidor<unknown>) =>
  p.status === 'insuficiente' && p.valor !== undefined
/** Texto da célula: o valor (com "amostra pequena" quando for o caso) ou o aviso sem valor. */
const celulaPrevisao = <V,>(
  p: PrevisaoServidor<V>,
  texto: (v: V) => string,
  base: { n: number; unidade: 'item' | 'frente' },
) => {
  const aviso = `amostra pequena: ${fmtInteiro(base.n)} ${plural(base.n, base.unidade, base.unidade === 'item' ? 'itens' : 'frentes')}`
  return p.valor === undefined
    ? `${aviso}, sem valor calculado`
    : ePequena(p)
      ? `${texto(p.valor)} (${aviso})`
      : texto(p.valor)
}

/** T6: previsão probabilística por prioridade (Monte Carlo sobre a vazão semanal). */
export function CartaoT6({ filtros }: P) {
  const q = useMetrica('T6', filtros)
  const [classe, setClasse] = useState<string | null>(null)
  const d = q.dados
  const atual = d?.classes.find((c) => c.classe === classe) ?? d?.classes[0]
  const previsoesDe = (c: {
    termino: { previsao: PrevisaoServidor<unknown> }[]
    itens: { previsao: PrevisaoServidor<unknown> }[]
  }) => [...c.termino.map((t) => t.previsao), ...c.itens.map((t) => t.previsao)]
  const algumaOk = !!d?.classes.some((c) => previsoesDe(c).some(temValor))
  return (
    <CartaoComplementar
      id="T6"
      q={q}
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={algumaOk ? 'ok' : 'insuficiente'}
      className="lg:col-span-12"
      leitura={
        d
          ? `Previsão pela vazão semanal das últimas ${textoJanela(d.janelaPercentis)}. Para compromisso externo use o P85.`
          : undefined
      }
    >
      {(r) =>
        atual && (
          <SeletorLocal
            codigo="T6"
            rotulo="Prioridade"
            valor={atual.classe}
            onChange={setClasse}
            itens={r.classes.map((c) => ({
              valor: c.classe,
              rotulo: c.classe,
              contagem: c.n,
              insuficiente: previsoesDe(c).some(ePequena) || !previsoesDe(c).some(temValor),
            }))}
          >
            <div className="mt-3 flex flex-col gap-3">
              {!previsoesDe(atual).some(temValor) ? (
                <AmostraInsuficiente
                  n={atual.n}
                  unidade={r.base.unidade}
                  codigo="T6"
                  oQue="A previsão"
                />
              ) : (
                <>
                  {previsoesDe(atual).some(ePequena) && <SeloAmostraPequena n={atual.n} />}
                  <LegendaPrevisao />
                  <TabelaDados
                    codigo="T6-termino"
                    legenda={`Quando terminam N itens de prioridade ${atual.classe} (P50, P85 e P95)`}
                    colunas={[
                      { chave: 'n', titulo: 'Itens a terminar' },
                      { chave: 'p50', titulo: 'P50', termo: 'prev-p50', alinhar: 'direita' },
                      { chave: 'p85', titulo: 'P85', termo: 'prev-p85', alinhar: 'direita' },
                      { chave: 'p95', titulo: 'P95', termo: 'prev-p95', alinhar: 'direita' },
                    ]}
                    linhas={atual.termino.map((t) => {
                      const c = (k: keyof Pct) =>
                        celulaPrevisao(
                          t.previsao,
                          (v) => periodos(v.periodos[k], v.granularidade),
                          {
                            n: atual.n,
                            unidade: 'item',
                          },
                        )
                      return { n: fmtInteiro(t.itens), p50: c('p50'), p85: c('p85'), p95: c('p95') }
                    })}
                  />
                  <TabelaDados
                    codigo="T6-itens"
                    legenda={`Quantos itens de prioridade ${atual.classe} cabem em N semanas (P50, P85 e P95)`}
                    colunas={[
                      { chave: 's', titulo: 'Semanas disponíveis' },
                      { chave: 'p50', titulo: 'P50', termo: 'prev-itens-p50', alinhar: 'direita' },
                      { chave: 'p85', titulo: 'P85', termo: 'prev-itens-p85', alinhar: 'direita' },
                      { chave: 'p95', titulo: 'P95', termo: 'prev-itens-p95', alinhar: 'direita' },
                    ]}
                    linhas={atual.itens.map((t) => {
                      const c = (k: keyof Pct) =>
                        celulaPrevisao(t.previsao, (v) => fmtInteiro(v.itens[k]) + ' itens', {
                          n: atual.n,
                          unidade: 'item',
                        })
                      return {
                        s: fmtInteiro(t.semanas),
                        p50: c('p50'),
                        p85: c('p85'),
                        p95: c('p95'),
                      }
                    })}
                  />
                </>
              )}
              <SemPrioridade {...r.semPrioridade} universo="itens entregues" codigo="T6" />
              <Leia>
                Em 50 de cada 100 simulações, o prazo sai no P50 ou antes e a quantidade fica no P50
                ou mais. A previsão vale se o escopo não crescer; uma prioridade por vez.
              </Leia>
            </div>
          </SeletorLocal>
        )
      }
    </CartaoComplementar>
  )
}

/**
 * T8 com dado real (E7.499): sprint sem as duas datas de execução ou com mais de 30 dias úteis fica fora da conta e é contada aqui, só entre as sprints concluídas no período (E7.536). No corpo e no estado vazio (K-373).
 * Sem a contagem (dado fictício) nada aparece.
 */
function notaForaDaContaT8(
  f: { semDatas: number; acimaDoTeto: number; tetoDiasUteis: number } | undefined,
  vazio = false,
) {
  if (!f || f.semDatas + f.acimaDoTeto <= 0) return null
  const partes = [
    ...(f.semDatas > 0
      ? [
          `${fmtInteiro(f.semDatas)} ${plural(f.semDatas, 'sprint sem as duas datas de execução', 'sprints sem as duas datas de execução')}`,
        ]
      : []),
    ...(f.acimaDoTeto > 0
      ? [
          `${fmtInteiro(f.acimaDoTeto)} ${plural(f.acimaDoTeto, 'sprint', 'sprints')} com mais de ${fmtInteiro(f.tetoDiasUteis)} dias úteis`,
        ]
      : []),
  ]
  return (
    <Leia>
      {vazio ? 'Fora da conta: ' : 'Ficaram fora desta conta: '}
      {partes.join(' e ')}.
    </Leia>
  )
}

/** T8: sprint, sempre com a entrada não planejada ao lado e sem alvo de 100%. */
export function CartaoT8({ filtros }: P) {
  const q = useMetrica('T8', filtros)
  const d = q.dados
  const ag = d?.agregado
  const pct = (t: { status: string; pct?: number }) => t.pct ?? null
  // dado real: o "k de n" do agregado conta sprints, não itens. De 1 a 19 sprints o servidor pode mandar o percentual (11a):
  // ele aparece com "amostra pequena" e o número de sprints; sem percentual, só o aviso.
  const nSprints = d?.sprintsNoRecorte
  const poucas = ag?.entreguePct.status === 'insuficiente' && nSprints !== undefined
  const comValor = ag?.entreguePct.pct !== undefined
  return (
    <CartaoComplementar
      id="T8"
      q={q}
      baseVariante={comValor ? 'ok' : 'insuficiente'}
      complementoVazio={(r) => notaForaDaContaT8(r.foraDaConta, true)}
      leitura={
        poucas && !comValor
          ? `Só ${fmtInteiro(nSprints)} ${plural(nSprints, 'sprint', 'sprints')} no recorte: amostra pequena, sem taxa calculada; amplie o período para ver a taxa.`
          : ag
            ? `No conjunto das sprints, ${textoTaxa(ag.entreguePct)} do comprometido foi entregue e ${textoTaxa(ag.naoPlanejadoPct)} da entrada não foi planejada.`
            : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          {notaForaDaContaT8(r.foraDaConta)}
          {poucas && comValor && <SeloAmostraPequena n={nSprints} unidade="sprint" />}
          <Barras
            descricao="Por sprint: % do comprometido entregue e % de entrada não planejada"
            unidade="%"
            formatar={(v) => fmtPct(v, 0)}
            categorias={r.sprints.map((s) => {
              const fim = fmtData(s.fim).slice(0, 5)
              const pequena = s.entreguePct.status === 'insuficiente'
              const n = s.entreguePct.n
              return {
                // Tooltip e leitor de tela: a sprint com poucos itens diz "amostra pequena" junto do número.
                rotulo: pequena
                  ? `${fim} (amostra pequena: ${fmtInteiro(n)} ${plural(n, 'item', 'itens')})`
                  : fim,
                ...(pequena ? { eixo: { curto: fim } } : {}),
                emAndamento: s.emAndamento,
                valores: { entregue: pct(s.entreguePct), naoPlanejado: pct(s.naoPlanejadoPct) },
              }
            })}
            series={[
              { chave: 'entregue', rotulo: 'Entregue do comprometido', cor: 1, padrao: 'liso' },
              { chave: 'naoPlanejado', rotulo: 'Entrada não planejada', cor: 2, padrao: 'hachura' },
            ]}
          />
          <TabelaDados
            codigo="T8-detalhe"
            legenda="Sprints: comprometido, entregue, carry-over e entrada não planejada, por sprint; com poucas sprints no recorte a taxa leva o aviso de amostra pequena"
            colunas={[
              { chave: 'n', titulo: 'Sprint' },
              { chave: 's', titulo: 'Fim' },
              { chave: 'c', titulo: 'Comprometidos', alinhar: 'direita' },
              { chave: 'e', titulo: 'Entregues', alinhar: 'direita' },
              { chave: 'co', titulo: 'Carry-over', alinhar: 'direita' },
              { chave: 'a', titulo: 'Entrada não planejada', alinhar: 'direita' },
              { chave: 'pe', titulo: 'Entregue', alinhar: 'direita' },
              { chave: 'np', titulo: 'Não planejada', alinhar: 'direita' },
            ]}
            linhas={r.sprints.map((s) => ({
              n: s.nome,
              s: fmtData(s.fim),
              c: fmtInteiro(s.comprometidos),
              e: fmtInteiro(s.entreguesDoComprometido),
              co: fmtInteiro(s.carryOver),
              a: fmtInteiro(s.entradaNaoPlanejada),
              pe: textoTaxa(s.entreguePct),
              np: textoTaxa(s.naoPlanejadoPct),
            }))}
          />
          <Leia>
            Sem alvo de 100%: leia sempre junto com a entrada não planejada. Agregado das sprints,
            sem comparar times.
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

/**
 * T15 (E7.504): tamanho das sprints em dias úteis. P50, P85 e a média sempre juntos (nunca a média sozinha), das sprints do recorte do filtro de time (com mais de um time ou nenhum, as sprints se somam); abaixo de 20 sprints
 * só a contagem. Reusa a nota "fora da conta" do T8 (mesma janela).
 */
export function CartaoT15({ filtros }: P) {
  const q = useMetrica('T15', filtros)
  const d = q.dados
  const est = d?.estatistica
  // Decisão 11a: de 1 a 19 sprints o servidor pode mandar o valor; entra com o selo e o n.
  const ok = est?.valor ?? null
  const pequena = est?.status === 'insuficiente' && ok !== null
  return (
    <CartaoComplementar
      id="T15"
      q={q}
      semTabela
      baseVariante={ok ? 'ok' : 'insuficiente'}
      complementoVazio={(r) => notaForaDaContaT8(r.foraDaConta, true)}
      leitura={
        d
          ? ok
            ? `50 de cada 100 sprints duram até ${fmtDiasUteis(ok.p50)} e 85 de cada 100 duram até ${fmtDiasUteis(ok.p85)}; a média é ${fmtDiasUteis(ok.media)}${pequena ? ` (amostra pequena: ${fmtInteiro(d.sprintsNoRecorte)} ${plural(d.sprintsNoRecorte, 'sprint', 'sprints')})` : ''}.`
            : `Só ${fmtInteiro(d.sprintsNoRecorte)} ${plural(d.sprintsNoRecorte, 'sprint', 'sprints')} no recorte: amostra pequena, sem valor calculado.`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          {notaForaDaContaT8(r.foraDaConta)}
          {ok && pequena && <SeloAmostraPequena n={r.sprintsNoRecorte} unidade="sprint" />}
          {ok ? (
            <TabelaDados
              codigo="T15"
              legenda="Duração das sprints em dias úteis no recorte do filtro de time: P50, P85 e média juntos"
              colunas={[
                { chave: 'n', titulo: 'Sprints', alinhar: 'direita' },
                { chave: 'p50', titulo: 'P50 (mediana)', termo: 'p50', alinhar: 'direita' },
                { chave: 'p85', titulo: 'P85', termo: 'p85', alinhar: 'direita' },
                { chave: 'media', titulo: 'Média', alinhar: 'direita' },
              ]}
              linhas={[
                {
                  n: fmtInteiro(r.sprintsNoRecorte),
                  p50: fmtDiasUteis(ok.p50),
                  p85: fmtDiasUteis(ok.p85),
                  media: fmtDiasUteis(ok.media),
                },
              ]}
            />
          ) : (
            <AmostraInsuficiente
              n={r.sprintsNoRecorte}
              unidade={r.base.unidade}
              codigo="T15"
              oQue="P50, P85 e média do tamanho das sprints"
            />
          )}
          <Leia>
            Com mais de um time no filtro (ou nenhum), as sprints dos times se somam; para ver um
            time, filtre por ele. Sem meta e sem comparar times.
            {ok ? ' A média só vale lida com o P50 e o P85.' : null}
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

/** E4: projetos iniciados e concluídos por trimestre. */
export function CartaoE4({ filtros }: P) {
  const q = useMetrica('E4', filtros)
  const d = q.dados
  const ultimo = d?.trimestres.at(-1)
  return (
    <CartaoComplementar
      id="E4"
      q={q}
      leitura={
        ultimo
          ? `Em ${fmtTrimestre(ultimo.trimestre)}: ${fmtInteiro(ultimo.iniciados)} projetos iniciados, ${fmtInteiro(ultimo.concluidos)} concluídos e ${fmtInteiro(ultimo.emAbertoAcumulado)} iniciados e ainda não concluídos (acumulado).`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <Barras
            descricao="Projetos iniciados e concluídos por trimestre, com o acumulado de iniciados e ainda não concluídos"
            unidade="projetos"
            categorias={r.trimestres.map((t) => ({
              rotulo: fmtTrimestre(t.trimestre),
              emAndamento: t.emAndamento,
              valores: {
                iniciados: t.iniciados,
                concluidos: t.concluidos,
                aberto: t.emAbertoAcumulado,
              },
            }))}
            series={[
              { chave: 'iniciados', rotulo: 'Iniciados', cor: 2, padrao: 'hachura' },
              { chave: 'concluidos', rotulo: 'Concluídos', cor: 1, padrao: 'liso' },
            ]}
            linha={{
              chave: 'aberto',
              rotulo: 'Iniciados e não concluídos (acumulado)',
              unidade: 'projetos iniciados e não concluídos',
            }}
          />
          <p className="text-sm" data-testid="natureza-E4">
            Iniciados no período (soma{' '}
            {plural(r.trimestres.length, 'do trimestre', 'dos trimestres')} do gráfico,{' '}
            {fmtInteiro(r.trimestres.length)}): {fmtUmaCasa(porNatureza(r.trimestres, 'Manter'))}{' '}
            projetos para manter e {fmtUmaCasa(porNatureza(r.trimestres, 'Evoluir'))} para evoluir.
            Cada projeto conta nas duas naturezas, na proporção das entregas concluídas de cada uma;
            por isso o número pode ter casa decimal.
          </p>
          <p className="text-sm" data-testid="sem-entrega-E4">
            {semEntrega(r.trimestres) === 0
              ? 'Nenhum projeto iniciado está sem entrega concluída.'
              : `${fmtInteiro(semEntrega(r.trimestres))} ${plural(
                  semEntrega(r.trimestres),
                  'projeto iniciado sem nenhuma entrega concluída: fica',
                  'projetos iniciados sem nenhuma entrega concluída: ficam',
                )} fora da conta de manter e evoluir, porque ainda não há entrega para classificar.`}
          </p>
        </div>
      )}
    </CartaoComplementar>
  )
}

/**
 * K-741 (P-118-D, 4a): previsão do portfólio do E5. Tipo LOCAL e mínimo, porque o contrato instalado (sem `portfolio`) ainda não o traz.
 * REMOVER quando o front subir para o contrato 0.9.0: o tipo vem de `ResultadoDe<'E5'>` e o `portfolioDe` some.
 */
type PortfolioE5 = {
  projetosEmAndamento: number
  frentesRestantes: number
  frentesAdicionadasAposInicio: number
  /** null = nenhuma frente restante. */
  previsao: PrevisaoServidor<{
    periodos: Pct
    granularidade: 'dia' | 'semana'
    itens: number
    simulacoes: number
  }> | null
}

/** Lê o `portfolio` da resposta; ausente (back antigo) devolve undefined. REMOVER com o contrato 0.9.0. */
const portfolioDe = (d: unknown): PortfolioE5 | undefined =>
  (d as { portfolio?: PortfolioE5 } | undefined)?.portfolio

/** E5 (K-741): previsão do portfólio, SEMPRE com as frentes adicionadas após o início ao lado; sem data por projeto. */
function CorpoPortfolioE5({
  portfolio,
  n,
  unidade,
  janela,
}: {
  portfolio: PortfolioE5
  n: number
  unidade: string
  janela: { unidade: 'semanas' | 'meses'; quantidade: number }
}) {
  const prev = portfolio.previsao
  const comValor = !!prev && temValor(prev)
  return (
    <div className="flex flex-col gap-3">
      {prev && ePequena(prev) && <SeloAmostraPequena n={n} unidade="frente" />}
      {comValor && <LegendaPrevisao />}
      {prev && !comValor && (
        <AmostraInsuficiente
          n={n}
          unidade={unidade}
          codigo="E5"
          oQue="A previsão de término"
          variante="lenta"
          entidade="frentes"
          janela={janela}
        />
      )}
      {!prev && (
        <p className="text-sm" data-testid="sem-frente-restante-E5">
          Nenhuma frente restante nos projetos em andamento: não há o que prever.
        </p>
      )}
      <TabelaDados
        codigo="E5"
        legenda="Previsão de término do portfólio, com os projetos em andamento, as frentes restantes e as adicionadas após o início"
        colunas={[
          { chave: 'pa', titulo: 'Projetos em andamento', alinhar: 'direita' },
          { chave: 'fr', titulo: 'Frentes restantes', alinhar: 'direita' },
          { chave: 'fa', titulo: 'Adicionadas após o início', alinhar: 'direita' },
          { chave: 'p50', titulo: 'P50', termo: 'prev-p50', alinhar: 'direita' },
          { chave: 'p85', titulo: 'P85', termo: 'prev-p85', alinhar: 'direita' },
          { chave: 'p95', titulo: 'P95', termo: 'prev-p95', alinhar: 'direita' },
        ]}
        linhas={[
          (() => {
            const c = (k: keyof Pct) =>
              prev
                ? celulaPrevisao(prev, (v) => periodos(v.periodos[k], v.granularidade), {
                    n,
                    unidade: 'frente',
                  })
                : '—'
            return {
              pa: fmtInteiro(portfolio.projetosEmAndamento),
              fr: fmtInteiro(portfolio.frentesRestantes),
              fa: fmtInteiro(portfolio.frentesAdicionadasAposInicio),
              p50: c('p50'),
              p85: c('p85'),
              p95: c('p95'),
            }
          })(),
        ]}
      />
      <Leia>
        A previsão vale para o conjunto dos projetos em andamento, não para cada projeto. Nunca a
        leia sem o crescimento de escopo ao lado (frentes adicionadas após o início).
      </Leia>
    </div>
  )
}

/** E5: previsão de término; com `portfolio` na resposta mostra o portfólio, sem data por projeto; sem ele (back antigo) mostra como antes. */
export function CartaoE5({ filtros }: P) {
  const q = useMetrica('E5', filtros)
  const d = q.dados
  const portfolio = portfolioDe(d)
  const algumaOk = portfolio
    ? !!portfolio.previsao && temValor(portfolio.previsao)
    : !!d?.projetos.some((p) => temValor(p.previsao))
  // Back novo (projetos vazio) com o front no contrato antigo: o `portfolio` foi descartado na validação.
  // REMOVER na subida do front para o contrato 0.9.0: com ele o `portfolio` chega e este caso vazio some
  // (junto com o tipo local PortfolioE5 e o portfolioDe); "ainda não disponível" não pode virar texto permanente.
  const aindaSemPortfolio = !portfolio && !!d && d.projetos.length === 0
  return (
    <CartaoComplementar
      id="E5"
      q={q}
      semTabela
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={
        algumaOk || (portfolio && !portfolio.previsao) || aindaSemPortfolio ? 'ok' : 'insuficiente'
      }
      className="lg:col-span-12"
      leitura={
        d && !aindaSemPortfolio
          ? `${fmtInteiro(d.projetos.length)} ${plural(d.projetos.length, 'projeto com frentes no escopo', 'projetos com frentes no escopo')}. Previsão pela vazão de frentes das últimas ${textoJanela(d.janelaPercentis)}. Para compromisso externo use o P85.`
          : undefined
      }
    >
      {(r) =>
        portfolio ? (
          <CorpoPortfolioE5
            portfolio={portfolio}
            n={r.vazaoSemanal.n}
            unidade={r.base.unidade}
            janela={r.janelaPercentis}
          />
        ) : aindaSemPortfolio ? (
          <p className="text-sm" data-testid="previsao-portfolio-indisponivel-E5">
            A previsão do conjunto de projetos em andamento ainda não está disponível neste painel.
            Ela aparece aqui assim que for liberada.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {d?.projetos.some((p) => ePequena(p.previsao)) && (
              <SeloAmostraPequena n={r.vazaoSemanal.n} unidade="frente" />
            )}
            {algumaOk && <LegendaPrevisao />}
            {!algumaOk && (
              <AmostraInsuficiente
                n={r.vazaoSemanal.n}
                unidade={r.base.unidade}
                codigo="E5"
                oQue="A previsão de término"
                variante="lenta"
                entidade="frentes"
                janela={r.janelaPercentis}
              />
            )}
            <TabelaDados
              codigo="E5"
              legenda="Previsão de término por projeto, com as frentes restantes e as adicionadas após o início"
              colunas={[
                { chave: 'p', titulo: 'Projeto' },
                { chave: 'fr', titulo: 'Frentes restantes', alinhar: 'direita' },
                { chave: 'fa', titulo: 'Adicionadas após o início', alinhar: 'direita' },
                { chave: 'p50', titulo: 'P50', termo: 'prev-p50', alinhar: 'direita' },
                { chave: 'p85', titulo: 'P85', termo: 'prev-p85', alinhar: 'direita' },
                { chave: 'p95', titulo: 'P95', termo: 'prev-p95', alinhar: 'direita' },
              ]}
              linhas={r.projetos.map((p) => {
                const c = (k: keyof Pct) =>
                  celulaPrevisao(p.previsao, (v) => periodos(v.periodos[k], v.granularidade), {
                    n: r.vazaoSemanal.n,
                    unidade: 'frente',
                  })
                return {
                  p: p.projeto,
                  fr: fmtInteiro(p.frentesRestantes),
                  fa: fmtInteiro(p.frentesAdicionadasAposInicio),
                  p50: c('p50'),
                  p85: c('p85'),
                  p95: c('p95'),
                }
              })}
            />
            <Leia>
              A previsão nunca é lida sem o crescimento de escopo ao lado (frentes adicionadas após
              o início). Granularidade: frentes, por projeto.
            </Leia>
          </div>
        )
      }
    </CartaoComplementar>
  )
}

type Trimestres = { iniciadosPorNatureza: { natureza: string; n: number }[] }[]

function porNatureza(trimestres: Trimestres, n: 'Manter' | 'Evoluir'): number {
  let soma = 0
  for (const t of trimestres) soma += t.iniciadosPorNatureza.find((x) => x.natureza === n)?.n ?? 0
  return soma
}

function semEntrega(trimestres: { iniciadosSemEntregaConcluida?: number | undefined }[]): number {
  let soma = 0
  for (const t of trimestres) soma += t.iniciadosSemEntregaConcluida ?? 0
  return soma
}
