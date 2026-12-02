import { MINIMO_AMOSTRA, TAMANHOS_REGUA, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, corTamanho, marcasDosTipos, type DegrauTamanho } from '@/components/charts'
import {
  AmostraInsuficiente,
  contagemDaAmostra,
  EstadoSemDadoReal,
  maioriaSemPrioridade,
  SemPrioridade,
  SeloAmostraPequena,
  TabelaDados,
} from '@/components/ui'
import { useMetrica } from '@/data'
import { fraseDoMotivo } from '@/lib/fraseDoMotivo'
import {
  fmtDiasUteis,
  fmtInteiro,
  fmtMes,
  fmtNumero,
  fmtPct,
  plural,
  textoJanela,
} from '@/lib/formatar'
import { textoTaxa } from '@/features/painel/propsCartao'
import { CartaoComplementar } from './CartaoComplementar'
import { Leia, LinkO15, ListaInsuficientes } from './comuns'
import { useLarguraRotuloO14 } from './rotulos-o14'

interface P {
  filtros: FiltrosFluxo
}

/** O5: eficiência de fluxo por tipo (mediana das razões e razão agregada). */
export function CartaoO5({ filtros }: P) {
  const q = useMetrica('O5', filtros)
  const d = q.dados
  const ok = (d?.tipos ?? []).flatMap((t) =>
    t.estatistica.status === 'ok' ? [{ tipo: t.tipo, ...t.estatistica.valor }] : [],
  )
  const faltam = (d?.tipos ?? []).filter((t) => t.estatistica.status === 'insuficiente')
  const pequenas = faltam.flatMap((t) =>
    t.estatistica.status === 'insuficiente' && t.estatistica.valor
      ? [{ rotulo: t.tipo, n: t.n, valor: t.estatistica.valor }]
      : [],
  )
  const primeiro = ok[0]
  return (
    <CartaoComplementar
      id="O5"
      q={q}
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={ok.length === 0 && pequenas.length === 0 ? 'insuficiente' : 'ok'}
      leitura={
        d
          ? primeiro
            ? `Em ${primeiro.tipo}, o item típico passa ${fmtPct(primeiro.medianaPct, 0)} do tempo sendo trabalhado; o resto é fila e bloqueio.`
            : pequenas[0]
              ? `Em ${pequenas[0].rotulo}, o item típico passa ${fmtPct(pequenas[0].valor.medianaPct, 0)} do tempo sendo trabalhado (amostra pequena: ${contagemDaAmostra(pequenas[0].n, d.base.unidade)}).`
              : 'Eficiência ainda sem valor calculado: poucos itens em todos os tipos.'
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          {ok.length > 0 && (
            <Barras
              descricao={`Eficiência de fluxo por tipo, nas últimas ${textoJanela(r.janelaPercentis)}`}
              orientacao="horizontal"
              unidade="% do tempo em execução"
              formatar={(v) => fmtPct(v, 0)}
              semLegenda
              categorias={ok.map((t) => ({ rotulo: t.tipo, valores: { mediana: t.medianaPct } }))}
              series={[{ chave: 'mediana', rotulo: 'Mediana por item' }]}
            />
          )}
          {ok.length > 0 && (
            <TabelaDados
              codigo="O5"
              busca
              legenda="Eficiência de fluxo por tipo: mediana por item e razão agregada"
              colunas={[
                { chave: 'tipo', titulo: 'Tipo' },
                {
                  chave: 'mediana',
                  titulo: 'Mediana por item (% do tempo em execução)',
                  alinhar: 'direita',
                },
                {
                  chave: 'agregada',
                  titulo: 'Razão agregada (% do tempo em execução)',
                  alinhar: 'direita',
                },
              ]}
              linhas={ok.map((t) => ({
                tipo: t.tipo,
                mediana: fmtPct(t.medianaPct, 0),
                agregada: fmtPct(t.agregadaPct, 0),
              }))}
            />
          )}
          {ok.length === 0 && pequenas.length === 0 && (
            <AmostraInsuficiente
              n={maiorN(faltam)}
              unidade={r.base.unidade}
              codigo="O5"
              oQue="Eficiência de fluxo"
            />
          )}
          <ListaInsuficientes
            unidade={r.base.unidade}
            itens={faltam.map((t) => {
              const v = t.estatistica.valor
              return {
                rotulo: t.tipo,
                n: t.n,
                ...(v
                  ? {
                      valor: `mediana por item ${fmtPct(v.medianaPct, 0)}, razão agregada ${fmtPct(v.agregadaPct, 0)}`,
                    }
                  : {}),
              }
            })}
          />
          <Leia>
            Leia ao lado do tempo de ciclo (O3). Fila e bloqueio contam como não-execução. A barra
            mostra o item típico (a mediana); a razão agregada, na tabela, vê o conjunto: quanto do
            tempo de todos os itens do tipo, somados, foi de execução.
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

/** O6: previsibilidade (P85 ÷ P50) por prioridade, com a referência do briefing. */
export function CartaoO6({ filtros }: P) {
  const q = useMetrica('O6', filtros)
  const d = q.dados
  const ok = (d?.classes ?? []).flatMap((c) =>
    c.estatistica.status === 'ok' ? [{ classe: c.classe, ...c.estatistica.valor }] : [],
  )
  const faltam = (d?.classes ?? []).filter((c) => c.estatistica.status === 'insuficiente')
  const pequenas = faltam.flatMap((c) =>
    c.estatistica.status === 'insuficiente' && c.estatistica.valor
      ? [{ classe: c.classe, n: c.n, ...c.estatistica.valor }]
      : [],
  )
  const primeiro = ok[0]
  return (
    <CartaoComplementar
      id="O6"
      q={q}
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={ok.length === 0 && pequenas.length === 0 ? 'insuficiente' : 'ok'}
      leitura={
        d
          ? primeiro
            ? `Em ${primeiro.classe}, o prazo seguro é ${fmtNumero(primeiro.razao, 1)} vezes o tempo típico (${fmtDiasUteis(primeiro.p85)} contra ${fmtDiasUteis(primeiro.p50)}).`
            : pequenas[0]
              ? `Em ${pequenas[0].classe}, o prazo seguro é ${fmtNumero(pequenas[0].razao, 1)} vezes o tempo típico (${fmtDiasUteis(pequenas[0].p85)} contra ${fmtDiasUteis(pequenas[0].p50)}); amostra pequena: ${contagemDaAmostra(pequenas[0].n, d.base.unidade)}.`
              : maioriaSemPrioridade(d.semPrioridade)
                ? 'A maior parte dos cartões deste recorte está sem prioridade; nenhuma prioridade tem valor calculado para a razão.'
                : 'Nenhuma prioridade tem valor calculado para a razão: poucos itens.'
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          {ok.length > 0 && (
            <Barras
              descricao="Quanto o prazo seguro é maior que o tempo típico, por prioridade"
              unidade="vezes"
              formatar={(v) => fmtNumero(v, 1)}
              semLegenda
              categorias={ok.map((c) => ({ rotulo: c.classe, valores: { razao: c.razao } }))}
              series={[{ chave: 'razao', rotulo: 'Vezes o tempo típico' }]}
              referencias={[
                { valor: r.alvoMax, rotulo: `Referência: abaixo de ${fmtNumero(r.alvoMax, 1)}` },
              ]}
            />
          )}
          {ok.length === 0 && pequenas.length === 0 && (
            <AmostraInsuficiente
              n={maiorN(faltam)}
              unidade={r.base.unidade}
              codigo="O6"
              oQue="A razão entre o prazo seguro (P85) e o tempo típico (P50)"
            />
          )}
          <ListaInsuficientes
            unidade={r.base.unidade}
            itens={faltam.map((c) => {
              const v = c.estatistica.valor
              return {
                rotulo: c.classe,
                n: c.n,
                ...(v
                  ? { valor: `prazo seguro ${fmtNumero(v.razao, 1)} vezes o tempo típico` }
                  : {}),
              }
            })}
          />
          <SemPrioridade {...r.semPrioridade} universo="itens entregues" codigo="O6" />
          <Leia>Referência de leitura, não meta de pessoa. Leia com O3 e O8.</Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

const FAIXAS_O8 = [...TAMANHOS_REGUA, 'Sem tamanho'] as const

/** Seis faixas sempre na mesma ordem, "Sem tamanho" por último (só se existir). Faixa vazia diz "sem entregas", nunca 0; com poucos itens, amostra pequena e o n. */
function FaixasPorTamanho({
  tipo,
  faixas,
  unidade,
}: {
  tipo: string
  unidade: string
  faixas: readonly { tamanho: string; n: number; mediana: number | null }[]
}) {
  const por = new Map(faixas.map((f) => [f.tamanho, f]))
  return (
    <section aria-label={`Faixas de tamanho de ${tipo}`} data-testid={`faixas-O8-${tipo}`}>
      <h5 className="text-sm font-semibold text-texto">{tipo}</h5>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-sm text-texto">
        {FAIXAS_O8.filter((f) => f !== 'Sem tamanho' || (por.get(f)?.n ?? 0) > 0).map((f) => {
          const x = por.get(f)
          const texto =
            x == null || x.n === 0
              ? 'sem entregas neste tamanho'
              : x.mediana == null
                ? `amostra pequena (${contagemDaAmostra(x.n, unidade)}), sem tempo típico calculado`
                : x.n < MINIMO_AMOSTRA
                  ? `tempo típico ${fmtDiasUteis(x.mediana)} (amostra pequena: ${contagemDaAmostra(x.n, unidade)})`
                  : `tempo típico ${fmtDiasUteis(x.mediana)} (${contagemDaAmostra(x.n, unidade)})`
          return (
            <li key={f}>
              {f}: {texto}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** O8: tamanho das demandas. Mediana e P85 sempre; a média nunca aparece sozinha. */
export function CartaoO8({ filtros }: P) {
  const q = useMetrica('O8', filtros)
  const d = q.dados
  // Decisão 11a: de 1 a 19 itens o servidor pode mandar o valor; ele entra na tabela com o aviso e o n.
  const ok = (d?.tipos ?? []).flatMap((t) =>
    t.estatistica.status === 'ok'
      ? [{ ...t, v: t.estatistica.valor, pequena: false }]
      : t.estatistica.valor
        ? [{ ...t, v: t.estatistica.valor, pequena: true }]
        : [],
  )
  const faltam = (d?.tipos ?? []).filter(
    (t) => t.estatistica.status === 'insuficiente' && !t.estatistica.valor,
  )
  const primeiro = ok[0]
  const divide = d?.motivoPorTamanho == null
  const comTamanho = divide
    ? ok.flatMap((t) => (t.porTamanho != null ? [{ ...t, faixas: t.porTamanho }] : []))
    : []
  const semTamanho = divide ? ok.filter((t) => t.porTamanho == null) : []
  const temSemTamanho = comTamanho.some((t) =>
    t.faixas.some((f) => f.tamanho === 'Sem tamanho' && f.n > 0),
  )
  return (
    <CartaoComplementar
      id="O8"
      q={q}
      semTabela
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={ok.length === 0 ? 'insuficiente' : 'ok'}
      leitura={
        d
          ? primeiro
            ? `Em ${primeiro.tipo}, o tempo típico em execução é ${fmtDiasUteis(primeiro.v.mediana)} e o prazo seguro (P85) é ${fmtDiasUteis(primeiro.v.p85)}${primeiro.pequena ? ` (amostra pequena: ${contagemDaAmostra(primeiro.n, d.base.unidade)})` : ''}.`
            : 'As estatísticas de tamanho ainda não têm valor calculado: poucos itens em todos os tipos.'
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          {ok.length > 0 && (
            <TabelaDados
              codigo="O8"
              busca
              legenda="Tempo em execução por tipo, em dias úteis: mediana, P85 e média juntas"
              colunas={[
                { chave: 'tipo', titulo: 'Tipo' },
                { chave: 'n', titulo: 'Itens', alinhar: 'direita' },
                { chave: 'mediana', titulo: 'Mediana (tempo típico)', alinhar: 'direita' },
                { chave: 'p85', titulo: 'Prazo seguro (P85)', termo: 'p85', alinhar: 'direita' },
                { chave: 'media', titulo: 'Média (só com mediana e P85)', alinhar: 'direita' },
                {
                  chave: 'acima',
                  titulo: 'Itens acima do prazo seguro anterior (%)',
                  alinhar: 'direita',
                },
              ]}
              linhas={ok.map((t) => ({
                tipo: t.tipo,
                n: t.pequena ? `${fmtInteiro(t.n)} (amostra pequena)` : fmtInteiro(t.n),
                mediana: fmtDiasUteis(t.v.mediana),
                p85: fmtDiasUteis(t.v.p85),
                media: fmtDiasUteis(t.v.media),
                acima: t.v.acimaP85AnteriorPct === null ? '—' : fmtPct(t.v.acimaP85AnteriorPct, 0),
              }))}
            />
          )}
          {ok.length === 0 && (
            <AmostraInsuficiente
              n={maiorN(faltam)}
              unidade={r.base.unidade}
              codigo="O8"
              oQue="Mediana, P85 e média do tamanho"
            />
          )}
          {ok.length > 0 && (
            <ListaInsuficientes
              unidade={r.base.unidade}
              itens={faltam.map((t) => ({ rotulo: t.tipo, n: t.n }))}
            />
          )}
          {d?.motivoPorTamanho != null && (
            <>
              <h4 className="text-sm font-semibold text-texto">Por tamanho declarado</h4>
              <EstadoSemDadoReal
                codigo="O8-por-tamanho"
                motivo={fraseDoMotivo(d.motivoPorTamanho)}
              />
            </>
          )}
          {ok.length > 0 && divide && (
            <h4 className="text-sm font-semibold text-texto">Por tamanho declarado</h4>
          )}
          {ok.length > 0 && divide && (
            <Barras
              descricao="Mediana do tempo em execução por tipo e tamanho declarado"
              unidade="dias úteis"
              formatar={(v) => fmtNumero(v, 1)}
              categorias={(comTamanho.length > 0 ? comTamanho : ok).map((t) => ({
                rotulo: t.tipo,
                valores: Object.fromEntries(
                  (t.porTamanho ?? []).map((p) => [p.tamanho, p.mediana]),
                ),
              }))}
              series={FAIXAS_O8.filter((t) => t !== 'Sem tamanho' || temSemTamanho).map((t) => ({
                chave: t,
                padrao: 'liso' as const,
                // Rampa sequencial do menor ao maior (K-629); "Sem tamanho" fica no cinza neutro.
                cor:
                  t === 'Sem tamanho'
                    ? (7 as const)
                    : corTamanho((TAMANHOS_REGUA.indexOf(t) + 1) as DegrauTamanho),
                rotulo: t === 'Sem tamanho' ? t : `Tamanho ${t}`,
              }))}
            />
          )}
          {ok.length > 0 && divide && comTamanho.length > 0 && (
            <>
              <p className="text-sm text-texto-2" data-testid="nota-O8-regua">
                Cada time tem a sua régua de tamanho, convertida para as seis faixas (PP, P, M, G,
                GG e XG). Os tamanhos aparecem somados, sem comparar times. Cards de times sem
                régua, ou sem tamanho registrado, ficam em Sem tamanho.
              </p>
              {comTamanho.map((t) => (
                <FaixasPorTamanho
                  key={t.tipo}
                  tipo={t.tipo}
                  faixas={t.faixas}
                  unidade={r.base.unidade}
                />
              ))}
            </>
          )}
          {divide && comTamanho.length > 0 && semTamanho.length > 0 && (
            <p className="text-sm text-texto" data-testid="nota-O8-sem-tamanho">
              Sem divisão por tamanho: {semTamanho.map((t) => t.tipo).join(', ')}. Nenhum card
              concluído {semTamanho.length === 1 ? 'desse tipo' : 'desses tipos'}, no período, tem
              tamanho na régua do time. A mediana e o P85{' '}
              {semTamanho.length === 1 ? 'dele estão' : 'deles estão'} na tabela acima.
            </p>
          )}
          <Leia>
            Nunca a média isolada: leia ao lado do tempo de ciclo (O3) e da vazão (O4). Na divisão
            por tamanho, quando o servidor manda o tempo típico de uma faixa com menos de 20 itens,
            ele aparece com o aviso de amostra pequena e quantos itens.
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

/** O11: composição do backlog, retrato no fim de cada mês. */
export function CartaoO11({ filtros }: P) {
  const q = useMetrica('O11', filtros)
  const d = q.dados
  const ultimo = d?.meses.at(-1)
  return (
    <CartaoComplementar
      id="O11"
      q={q}
      leitura={
        ultimo
          ? `No último retrato há ${fmtInteiro(ultimo.prontos)} itens prontos e ${fmtInteiro(ultimo.definicao)} em definição.`
          : undefined
      }
    >
      {(r) => {
        const pequena = r.semanasDeBacklogProntoAmostraPequena
        const semanas = r.semanasDeBacklogPronto ?? pequena?.valor ?? null
        return (
          <div className="flex flex-col gap-3">
            <Barras
              descricao="Backlog no fim de cada mês: em definição e pronto"
              modo="empilhado"
              somaTotal
              unidade="itens"
              categorias={r.meses.map((m) => ({
                rotulo: fmtMes(m.mes),
                emAndamento: m.emAndamento,
                valores: { definicao: m.definicao, prontos: m.prontos },
              }))}
              series={[
                { chave: 'definicao', rotulo: 'Em definição', cor: 2, padrao: 'liso' },
                { chave: 'prontos', rotulo: 'Prontos', cor: 1, padrao: 'liso' },
              ]}
            />
            <p className="text-sm" data-testid="semanas-backlog">
              {semanas === null
                ? 'Semanas de backlog pronto: sem vazão suficiente para calcular.'
                : `Semanas de backlog pronto: ${fmtNumero(semanas, 1)}.`}
            </p>
            {r.semanasDeBacklogPronto === null && pequena && (
              <SeloAmostraPequena n={pequena.n} unidade="itens" />
            )}
          </div>
        )
      }}
    </CartaoComplementar>
  )
}

/** O13: defeitos em produção por mês e seu peso na vazão. Sem alvo de volume. */
export function CartaoO13({ filtros }: P) {
  const q = useMetrica('O13', filtros)
  const d = q.dados
  const ultimo = d?.meses.at(-1)
  return (
    <CartaoComplementar
      id="O13"
      q={q}
      leitura={
        ultimo
          ? `Em ${fmtMes(ultimo.mes)}: ${fmtInteiro(ultimo.defeitos)} defeitos em produção entre ${fmtInteiro(ultimo.vazaoTotal)} entregas (${textoTaxa(ultimo.pct)}).`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <Barras
            descricao="Defeitos em produção entregues por mês e % da vazão"
            unidade="defeitos"
            categorias={r.meses.map((m) => ({
              rotulo: fmtMes(m.mes),
              emAndamento: m.emAndamento,
              valores: { defeitos: m.defeitos, pct: m.pct.pct ?? null },
            }))}
            series={[{ chave: 'defeitos', rotulo: 'Defeitos entregues' }]}
            semLegenda
            linha={{
              chave: 'pct',
              rotulo: '% da vazão',
              unidade: '% da vazão',
              formatar: (v) => fmtPct(v, 1),
            }}
          />
          <ListaInsuficientes
            unidade="entregas"
            itens={r.meses.flatMap((m) =>
              m.pct.status === 'insuficiente' && m.pct.n > 0
                ? [
                    {
                      rotulo: fmtMes(m.mes),
                      n: m.pct.n,
                      ...(m.pct.pct !== undefined ? { valor: fmtPct(m.pct.pct, 1) } : {}),
                    },
                  ]
                : [],
            )}
          />
          <Leia>
            Sem alvo de volume. Leia junto com <LinkO15 />.
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

/** O14: demandas entregues por origem da demanda (nunca por pessoa). */
export function CartaoO14({ filtros }: P) {
  const q = useMetrica('O14', filtros)
  const d = q.dados
  const bloco = d?.porOrigem
  // De 1 a 19 demandas com origem o ranking vem em `itensAmostraPequena`; `itens` segue vazio.
  const pequena = bloco && bloco.itens.length === 0 ? bloco.itensAmostraPequena : undefined
  const linhas = bloco ? (pequena ? pequena.valor : bloco.itens) : []
  const tipos = marcasDosTipos(linhas.flatMap((l) => l.porTipo.map((p) => p.tipo)))
  const semOrigem = bloco && bloco.semCampo > 0 ? bloco.semCampo : 0
  const larguraRotulos = useLarguraRotuloO14()
  return (
    <CartaoComplementar
      id="O14"
      q={q}
      leitura={
        linhas[0]
          ? `${linhas[0].nome} é a origem com mais entregas: ${fmtInteiro(linhas[0].entregues)}.`
          : undefined
      }
    >
      {() => (
        <div className="mt-3 flex flex-col gap-3">
          {pequena && <SeloAmostraPequena n={pequena.n} unidade="demandas" />}
          <Barras
            descricao="Itens entregues por origem da demanda, por tipo"
            orientacao="horizontal"
            modo="empilhado"
            somaTotal
            unidade="itens entregues"
            larguraRotulos={larguraRotulos}
            categorias={linhas.map((l) => ({
              rotulo: l.nome,
              valores: Object.fromEntries(l.porTipo.map((p) => [p.tipo, p.entregues])),
            }))}
            series={tipos.map(({ tipo, cor, padrao }) => ({
              chave: tipo,
              rotulo: tipo,
              cor,
              padrao,
            }))}
          />
          <Leia>
            Por origem da demanda, nunca por pessoa.
            {semOrigem > 0
              ? ` ${fmtInteiro(semOrigem)} ${plural(semOrigem, 'demanda', 'demandas')} do período sem origem informada, fora do gráfico.`
              : ''}
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

/** O16: estoque e idade de bugs; os mais antigos pelo id do card, sem pessoa. */
export function CartaoO16({ filtros }: P) {
  const q = useMetrica('O16', filtros)
  const d = q.dados
  const ultimo = d?.meses.at(-1)
  return (
    <CartaoComplementar
      id="O16"
      q={q}
      leitura={
        ultimo
          ? `Em ${fmtMes(ultimo.mes)} entraram ${fmtInteiro(ultimo.entrada)} bugs, foram corrigidos ${fmtInteiro(ultimo.correcao)} e o estoque fechou em ${fmtInteiro(ultimo.estoqueFim)}.`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <Barras
            descricao="Bugs: entrada e correção por mês, com o estoque ao fim do mês"
            unidade="bugs"
            categorias={r.meses.map((m) => ({
              rotulo: fmtMes(m.mes),
              emAndamento: m.emAndamento,
              valores: { entrada: m.entrada, correcao: m.correcao, estoque: m.estoqueFim },
            }))}
            series={[
              { chave: 'entrada', rotulo: 'Entrada', papel: 'alerta' },
              { chave: 'correcao', rotulo: 'Correção', cor: 1, padrao: 'liso' },
            ]}
            linha={{
              chave: 'estoque',
              rotulo: 'Estoque no fim do mês',
              unidade: 'bugs no estoque',
            }}
          />
          <TabelaDados
            codigo="O16-densidade"
            ordemFixa
            legenda="Bugs por entrega concluída em cada mês (densidade)"
            vazio="Nenhum mês com densidade calculada."
            colunas={[
              { chave: 'm', titulo: 'Mês' },
              { chave: 'd', titulo: 'Densidade', alinhar: 'direita' },
            ]}
            linhas={r.meses.flatMap((m) => {
              const p = m.densidadeAmostraPequena
              const v = m.densidade ?? p?.valor
              if (v === undefined) return []
              const pequena = m.densidade === null && p
              return [
                {
                  m: fmtMes(m.mes),
                  d: `${fmtNumero(v, 2)}${pequena ? ` (amostra pequena: ${contagemDaAmostra(p.n, 'entregas')})` : ''}`,
                },
              ]
            })}
          />
          <TabelaDados
            codigo="O16-severidade"
            busca
            legenda="Bugs abertos hoje, por severidade"
            colunas={[
              { chave: 's', titulo: 'Severidade' },
              { chave: 'n', titulo: 'Abertos', alinhar: 'direita' },
            ]}
            linhas={r.abertosPorSeveridade.map((s) => ({ s: s.severidade, n: fmtInteiro(s.n) }))}
          />
          <TabelaDados
            codigo="O16-antigos"
            busca
            legenda="Os 10 bugs abertos mais antigos, pelo identificador do card"
            vazio="Nenhum bug aberto."
            colunas={[
              { chave: 'c', titulo: 'Card' },
              { chave: 't', titulo: 'Tipo' },
              { chave: 's', titulo: 'Severidade' },
              { chave: 'i', titulo: 'Idade', alinhar: 'direita' },
            ]}
            linhas={r.maisAntigos.map((b) => ({
              c: b.cardId,
              t: b.tipo,
              s: b.severidade,
              i: fmtDiasUteis(b.idadeDiasUteis, 0),
            }))}
          />
          <Leia>
            Sem alvo de volume. Leia junto com <LinkO15 />.
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}

function maiorN(itens: readonly { n: number }[]): number {
  let m = 0
  for (const i of itens) if (i.n > m) m = i.n
  return m
}
