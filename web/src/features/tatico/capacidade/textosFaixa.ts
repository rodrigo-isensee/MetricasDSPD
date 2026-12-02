/**
 * Textos do bloco "Por faixa de esforço" (K916-F1, E1.417), exatos de docs/ux/119-k916-f1-textos.md.
 * Nenhum número escrito à mão: limites, datas e contagens vêm do contrato.
 */
import { MINIMO_AMOSTRA } from '@metricas-dspd/contratos'
import { fmtInteiro, fmtNumero, plural } from '@/lib/formatar'

const itens = (n: number) => `${n} ${plural(n, 'item', 'itens')}`

export const POR_FAIXA = {
  titulo: 'Por faixa de esforço',
  subtitulo: 'Quanto tempo leva e quanto custa, em média, um item de cada tamanho.',
  ajuda:
    'Cada item entra na menor faixa que comporta o seu Esforço. Se o Esforço for mudado depois da entrega, a faixa do item não muda. Entram só stories entregues nas últimas 12 semanas.',
  colunas: [
    'Faixa',
    'Itens entregues',
    'Mediana do ciclo (dias úteis)',
    'Custo médio estimado por item',
  ],
  semValorHora: 'sem valor da hora',
  semDado:
    'Ainda não há dado de esforço para mostrar. O campo Esforço (45) começou a ser lido há pouco ou nenhum item entregue tem esforço preenchido. Quando houver, as faixas aparecem aqui.',
} as const

/** Valor da hora vem de businessmap.custo.valorHoraReais; sem ele, a nota cai no texto sem número. */
export const notaCusto = (valorHoraReais: number | undefined) =>
  'Custo estimado = todas as horas apontadas no item até a entrega x ' +
  (valorHoraReais === undefined
    ? 'o valor da hora'
    : `R$ ${Number.isInteger(valorHoraReais) ? fmtInteiro(valorHoraReais) : fmtNumero(valorHoraReais, 2)} por hora`) +
  '. Não mede pessoa nem é meta.'

export const criterioDaFaixa = (escala: readonly { faixa: string; ateHoras: number }[]) =>
  'Faixa pelo campo Esforço (45) do BusinessMap, em horas: ' +
  escala.map((e) => `${e.faixa} até ${fmtNumero(e.ateHoras, 1)} h`).join(', ') +
  '. Vale o Esforço do dia da entrega.'

export const nomeDaFaixa = (faixa: string, ateHoras: number | undefined) =>
  ateHoras === undefined ? faixa : `${faixa} (até ${fmtNumero(ateHoras, 1)} h)`

export const amostraInsuficiente = (n: number) =>
  `Amostra insuficiente (${itens(n)} de ${MINIMO_AMOSTRA} mínimos)`

export const acimaDeXg = (n: number) =>
  `Acima de XG: ${itens(n)}. A escala pede quebrar esses itens.`

export const semEsforco = (n: number) =>
  `Sem esforço preenchido: ${itens(n)}. Ficam fora da tabela.`

export const primeiroLido = (n: number) =>
  `Em ${itens(n)}, ${plural(n, 'entregue', 'entregues')} antes de o campo Esforço começar a ser lido, vale o primeiro valor lido.`

export const marcaDeCriterio = (data: string) =>
  `Critério de ${data}; mudança de escala gera nova data e é marcada aqui.`
