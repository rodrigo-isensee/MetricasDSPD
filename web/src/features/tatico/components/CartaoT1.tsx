import { NIVEIS_PRIORIDADE_BM, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import {
  CartaoMetrica,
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
    ? `Para a prioridade ${sel.c.classe}, a mediana do lead time é ${fmtDiasUteis(sel.e.valor.total.p50)}; ${fmtDiasUteis(sel.e.valor.blocos.fila)} de fila (mediana), ${fmtPct(sel.e.valor.fracaoFilaPct)} do tempo antes de a equipe assumir o pedido${sel.pequena ? ` (amostra pequena: ${contagemDaAmostra(sel.c.n, d?.base.unidade)})` : ''}.`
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
              descricao="Lead time por prioridade: mediana de cada bloco"
              orientacao="horizontal"
              modo="empilhado"
              unidade="dias úteis"
              formatar={(v) => fmtNumero(v, 1)}
              categorias={publicadas.map(({ c, e, pequena }) => ({
                rotulo: `${c.classe} (P85 do total: ${fmtDiasUteis(e.valor.total.p85, 0)}${pequena ? `; amostra pequena: ${contagemDaAmostra(c.n, d.base.unidade)}` : ''})`,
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
                <TabelaDados
                  ordemFixa
                  legenda={`Decomposição do lead time, prioridade ${atual.c.classe}`}
                  colunas={[
                    { chave: 'bloco', titulo: 'Bloco' },
                    { chave: 'mediana', titulo: 'Mediana', alinhar: 'direita' },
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
            As medianas dos blocos e a mediana do total são medidas separadas; uma não é a soma da
            outra. Janela de percentis: {textoJanela(d.janelaPercentis)}.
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
