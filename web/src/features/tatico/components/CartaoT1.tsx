import { NIVEIS_PRIORIDADE_BM, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import {
  CartaoMetrica,
  ReguaPercentis,
  contagemDaAmostra,
  maioriaSemPrioridade,
  SemPrioridade,
  SeletorLocal,
  SeloAmostraPequena,
  TabelaDados,
  useCartaoVisivel,
} from '@/components/ui'
import { useParametroLocal } from '@/features/filtros/useParametroLocal'
import { fmtDiasUteis, fmtNumero, fmtPct, textoJanela } from '@/lib/formatar'
import { NOTAS_TATICO } from '../notas'
import { propsCartao, slug } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

/** Bloco do lead time e a chave correspondente no DTO. */
const BLOCOS = [
  ['Fila', 'fila'],
  ['Espera', 'espera'],
  ['Execução', 'execucao'],
  ['Homologação', 'homologacao'],
] as const

const DONOS = {
  Fila: 'Priorização',
  Espera: 'Fluxo do time',
  Execução: 'Time de execução',
  Homologação: 'Validação do negócio',
} as const
const VALORES = NIVEIS_PRIORIDADE_BM.map(slug)

export function CartaoT1({ filtros }: { filtros: FiltrosFluxo }) {
  const t4Visivel = useCartaoVisivel('t4')
  const q = useMetricaDoCartao('T1', filtros)
  const d = q.dados
  const [aba, setAba] = useParametroLocal('t1', VALORES, 'media')
  const classes = d?.classes ?? []
  // Decisão 11a: de 1 a 19 itens o servidor pode mandar o valor; a barra aparece com "amostra pequena" e o n.
  const publicadas = classes.flatMap((c) =>
    c.estatistica.valor
      ? [{ c, e: { valor: c.estatistica.valor }, pequena: c.estatistica.status === 'insuficiente' }]
      : [],
  )
  const insuficientes = classes.filter(
    (c) => c.estatistica.status === 'insuficiente' && !c.estatistica.valor,
  )
  const sel = publicadas.find((x) => slug(x.c.classe) === aba)
  const atual = sel ?? publicadas[0]
  const janela = d?.janelaPercentis
  const leitura = sel
    ? `Em ${sel.c.classe}, o pedido leva ${fmtDiasUteis(sel.e.valor.total.p50)} do pedido à entrega (tempo típico, o lead time). A fila leva ${fmtDiasUteis(sel.e.valor.blocos.fila)} (tempo típico da etapa) e ${fmtPct(sel.e.valor.fracaoFilaPct)} do tempo passa antes de a equipe assumir o pedido${sel.pequena ? ` (amostra pequena: ${contagemDaAmostra(sel.c.n, d?.base.unidade)})` : ''}.`
    : publicadas.length === 0 && d
      ? maioriaSemPrioridade(d.semPrioridade)
        ? 'A maior parte dos cartões deste recorte está sem prioridade; nenhuma prioridade tem valor calculado para o lead time.'
        : 'Nenhuma prioridade tem valor calculado para o lead time: poucos itens.'
      : undefined
  return (
    <CartaoMetrica
      {...propsCartao('T1', q, NOTAS_TATICO.T1)}
      {...(d && publicadas.length === 0 ? { baseVariante: 'insuficiente' as const } : {})}
      {...(leitura ? { leitura } : {})}
      {...(janela ? { janelaPercentis: janela, periodo: filtros.periodo } : {})}
      className="lg:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-3">
          {publicadas.length > 0 && (
            <Barras
              descricao="Lead time por prioridade: tempo típico de cada etapa (dias úteis)"
              orientacao="horizontal"
              modo="empilhado"
              unidade="dias úteis"
              formatar={(v) => fmtNumero(v, 1)}
              categorias={publicadas.map(({ c, e, pequena }) => ({
                rotulo: `${c.classe}${pequena ? ` (amostra pequena: ${contagemDaAmostra(c.n, d.base.unidade)})` : ''}`,
                valores: {
                  fila: e.valor.blocos.fila,
                  espera: e.valor.blocos.espera,
                  execucao: e.valor.blocos.execucao,
                  homologacao: e.valor.blocos.homologacao,
                },
              }))}
              series={[
                { chave: 'fila', rotulo: 'Fila' },
                { chave: 'espera', rotulo: 'Espera' },
                { chave: 'execucao', rotulo: 'Execução' },
                { chave: 'homologacao', rotulo: 'Homologação' },
              ]}
              larguraRotulos={190}
            />
          )}
          {insuficientes.length > 0 && (
            <ul className="text-sm">
              {insuficientes.map((c) => (
                <li key={c.classe} data-testid={`amostra-insuficiente-T1-${slug(c.classe)}`}>
                  <strong>{c.classe}:</strong> Amostra pequena:{' '}
                  {contagemDaAmostra(c.n, d.base.unidade)}, sem valor calculado.
                </li>
              ))}
            </ul>
          )}
          {publicadas.length > 0 && (
            <SeletorLocal
              codigo="t1"
              rotulo="Prioridade para o detalhe"
              valor={slug((atual as NonNullable<typeof atual>).c.classe)}
              onChange={setAba}
              itens={publicadas.map(({ c, pequena }) => ({
                valor: slug(c.classe),
                rotulo: c.classe,
                contagem: c.n,
                insuficiente: pequena,
              }))}
            >
              {atual?.pequena && <SeloAmostraPequena n={atual.c.n} unidade={d.base.unidade} />}
              {atual && (
                <div>
                  <p className="m-0 text-sm font-semibold">
                    Do pedido à entrega, prioridade {atual.c.classe}
                  </p>
                  <ReguaPercentis
                    unidade="dias úteis"
                    valores={[
                      { nivel: 'p50', valor: atual.e.valor.total.p50 },
                      { nivel: 'p85', valor: atual.e.valor.total.p85 },
                    ]}
                  />
                </div>
              )}
              {atual && (
                <TabelaDados
                  ordemFixa
                  legenda={`Decomposição do lead time, prioridade ${atual.c.classe}`}
                  colunas={[
                    { chave: 'bloco', titulo: 'Bloco' },
                    { chave: 'mediana', titulo: 'Tempo típico (P50)', alinhar: 'direita' },
                    { chave: 'dono', titulo: 'Dono sugerido da ação' },
                  ]}
                  linhas={BLOCOS.map(([bloco, chave]) => ({
                    bloco,
                    mediana: fmtDiasUteis(atual.e.valor.blocos[chave]),
                    dono: DONOS[bloco],
                  }))}
                />
              )}
            </SeletorLocal>
          )}
          <SemPrioridade {...d.semPrioridade} universo="entregues" codigo="T1" />
          <p className="text-sm text-texto-2">
            O comprimento de cada barra é a soma dos tempos típicos das quatro etapas. Ele não é
            igual ao tempo típico total, porque cada tempo típico é calculado à parte. Janela de
            percentis: {textoJanela(d.janelaPercentis)}.
          </p>
          {t4Visivel && (
            <p className="text-sm">
              <a className="alvo inline-flex items-center text-acento underline" href="#t4">
                Leia junto com Demanda × capacidade (T4)
              </a>
            </p>
          )}
          <LeiaJunto id="t1" />
        </div>
      )}
    </CartaoMetrica>
  )
}
