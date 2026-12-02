import { ORIGENS_DEMANDA, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import {
  CartaoMetrica,
  SeletorLocal,
  TabelaDados,
  celula,
  SeloAmostraPequena,
  contagemDaAmostra,
} from '@/components/ui'
import { useParametroLocal } from '@/features/filtros/useParametroLocal'
import { fmtInteiro, fmtPct } from '@/lib/formatar'
import { NOTAS_TATICO } from '../notas'
import { propsCartao } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const ABAS = ['sistema', 'area'] as const
const SERIES = ['Demanda de valor', ...ORIGENS_DEMANDA]

export function CartaoT5({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T5', filtros)
  const d = q.dados
  const [aba, setAba] = useParametroLocal('t5', ABAS, 'sistema')
  const grupos = d ? (aba === 'sistema' ? d.porSistema : d.porArea) : []
  // Ordem neutra: volume total (maior primeiro), desempate alfabético. Nunca pela parcela de falha.
  const ordenados = [...grupos].sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome, 'pt-BR'))
  // K-658 L4a (4a/11a): o grupo de 1 a 19 itens chega com o valor no envelope `insuficiente`; entra com o selo e o n.
  const publicados = ordenados.flatMap((g) => {
    const e = g.estatistica
    if (e.status === 'ok') return [{ g, valor: e.valor, pequena: false }]
    return e.valor ? [{ g, valor: e.valor, pequena: true }] : []
  })
  const faltam = ordenados.filter(
    (g) => g.estatistica.status === 'insuficiente' && !g.estatistica.valor,
  )
  const foco = new Set(d?.variacaoSemestre.map((v) => v.sistema) ?? [])
  const primeiro = publicados[0]
  const leitura = primeiro
    ? `${primeiro.g.nome}, de maior volume: ${fmtPct(primeiro.valor.pctFalha)} dos pedidos existem porque algo antes falhou${primeiro.valor.origemMaior ? `; a maior origem é "${primeiro.valor.origemMaior}"` : ''}${primeiro.pequena ? ` (amostra pequena, ${contagemDaAmostra(primeiro.g.n, d?.base.unidade)})` : ''}.`
    : d
      ? 'Nenhum grupo tem amostra suficiente para publicar a parcela de falha.'
      : undefined
  return (
    <CartaoMetrica
      {...propsCartao('T5', q, NOTAS_TATICO.T5)}
      {...(d && publicados.length === 0 ? { baseVariante: 'insuficiente' as const } : {})}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-6"
    >
      {d && (
        <>
          <SeletorLocal
            codigo="t5"
            rotulo="Agrupar demanda de falha"
            valor={aba}
            onChange={(v) => setAba(v === 'area' ? 'area' : 'sistema')}
            itens={[
              { valor: 'sistema', rotulo: 'Por sistema' },
              { valor: 'area', rotulo: 'Por área' },
            ]}
          >
            <div className="flex flex-col gap-3">
              <p className="text-sm text-texto-2">Ordem por volume de demanda. Não é um ranking.</p>
              {aba === 'area' && (
                <p className="text-sm text-texto-2">
                  A parcela de falha vem de processos e entregas anteriores, não das áreas.
                </p>
              )}
              {publicados.length > 0 && (
                <Barras
                  descricao={`Demanda de falha por ${aba === 'sistema' ? 'sistema' : 'área'}, por origem`}
                  orientacao="horizontal"
                  modo="percentual"
                  unidade="% da demanda"
                  agrupar={{
                    substantivo: aba === 'sistema' ? 'sistemas' : 'áreas',
                    unidade: 'itens',
                  }}
                  categorias={publicados.map(({ g, valor, pequena }) => ({
                    rotulo: pequena ? `${g.nome} (amostra pequena)` : g.nome,
                    valores: Object.fromEntries(
                      SERIES.map((s) => [s, valor.origens.find((o) => o.origem === s)?.n ?? 0]),
                    ),
                  }))}
                  series={SERIES.map((s) => ({ chave: s, rotulo: s }))}
                  larguraRotulos={130}
                />
              )}
              <TabelaDados
                key={aba}
                unidade="itens"
                busca
                legenda={`Volume e parcela de falha por ${aba === 'sistema' ? 'sistema' : 'área'}`}
                colunas={[
                  {
                    chave: 'nome',
                    titulo: aba === 'sistema' ? 'Sistema' : 'Área',
                    ordenar: 'texto',
                  },
                  { chave: 'n', titulo: 'Itens', alinhar: 'direita', ordenar: 'numero' },
                  {
                    chave: 'falha',
                    titulo: 'Parcela de falha',
                    alinhar: 'direita',
                    ordenar: 'numero',
                  },
                  ...(aba === 'sistema' ? [{ chave: 'foco', titulo: 'Meta' }] : []),
                ]}
                amostraInsuficiente={(i) => publicados[i]?.pequena === true}
                linhas={publicados.map(({ g, valor, pequena }) => ({
                  nome: g.nome,
                  n: celula(fmtInteiro(g.n), g.n),
                  falha: celula(
                    `${fmtPct(valor.pctFalha)}${pequena ? ' (amostra pequena)' : ''}`,
                    valor.pctFalha,
                  ),
                  foco: foco.has(g.nome) ? 'Foco da meta' : '',
                }))}
              />
              {aba === 'sistema' && d.variacaoSemestre.length > 0 && (
                <ul
                  className="text-sm"
                  aria-label="Variação contra o mesmo período, seis meses antes"
                >
                  {d.variacaoSemestre.map((v) => (
                    <li key={v.sistema}>
                      <strong>{v.sistema}:</strong>{' '}
                      {(() => {
                        const pequena =
                          v.variacaoPct === null ? v.variacaoPctAmostraPequena : undefined
                        const pct = v.variacaoPct ?? pequena?.valor ?? null
                        if (pct === null)
                          return 'Comparação indisponível: amostra insuficiente em uma das janelas.'
                        return `${pct > 0 ? '+' : ''}${fmtPct(pct)} contra o mesmo período, seis meses antes (meta −15%).`
                      })()}
                      {v.variacaoPct === null && v.variacaoPctAmostraPequena && (
                        <SeloAmostraPequena
                          n={v.variacaoPctAmostraPequena.n}
                          unidade={d.base.unidade}
                          efeito="A variação pode mudar muito com poucos pedidos."
                        />
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {publicados.some((p) => p.pequena) && (
                <ul className="text-sm" aria-label="Grupos com amostra pequena">
                  {publicados
                    .filter((p) => p.pequena)
                    .map(({ g }) => (
                      <li key={g.id} className="flex flex-wrap items-center gap-2">
                        <strong>{g.nome}:</strong>
                        <SeloAmostraPequena
                          n={g.n}
                          unidade={d.base.unidade}
                          efeito="A parcela de falha pode mudar muito com poucos pedidos."
                        />
                      </li>
                    ))}
                </ul>
              )}
              {faltam.length > 0 && (
                <div data-testid="t5-sem-amostra">
                  <h4 className="text-sm font-semibold">Sem amostra suficiente</h4>
                  <ul className="text-sm">
                    {faltam.map((g) => (
                      <li key={g.id}>
                        {g.nome}: amostra pequena, {contagemDaAmostra(g.n, d.base.unidade)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </SeletorLocal>
          <LeiaJunto id="t5" />
        </>
      )}
    </CartaoMetrica>
  )
}
