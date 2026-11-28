import clsx from 'clsx'
import { JANELA_PERCENTIS_PADRAO } from '@metricas-dspd/contratos'
import { fmtInteiro, textoJanela } from '@/lib/formatar'
import { contagemDaAmostra } from './BadgeBase'
import { Botao } from './Botao'
import { filtrosUnicos, useContextoPainel } from './ContextoPainel'
import { Icone } from './Icone'
import { usePedirNota } from './NotaAmostraTabela'

interface Props {
  n: number
  /** Código da métrica, para o data-testid `amostra-insuficiente-{codigo}`. */
  codigo?: string
  /** Unidade da base do cartão (`base.unidade`); sem ela, "item(ns)" como antes. */
  unidade?: string
  /** O que deixou de ser publicado ("Percentis", "Histograma", "Taxa"). */
  oQue?: string
  /**
   * `padrao`: alerta (triângulo âmbar) com sugestões para ampliar a amostra. `lenta` (6.3.1): E1, T7,
   * EI-FL2 e EI-FL3, em que poucos itens terminam e isso é ESPERADO: visual neutro (ícone "i"),
   * sem sugerir mudar filtro, janela ou regra.
   */
  variante?: 'padrao' | 'lenta'
  /** Só na variante `lenta`: o que conta aqui. */
  entidade?: 'projetos' | 'frentes'
  /** Só na variante `lenta`: a janela de percentis, para o texto "nas últimas N semanas". */
  janela?: { unidade: 'semanas' | 'meses'; quantidade: number }
  /** Sugestões extras (ex.: "Escolher outro tipo"). */
  acoes?: React.ReactNode
  className?: string
}

const EXPLICACAO: Record<NonNullable<Props['entidade']>, string> = {
  projetos: 'projetos terminam em poucas unidades por trimestre',
  frentes: 'frentes terminam em número menor que stories',
}

/**
 * Aviso de amostra pequena (ADR 0039, L7): substitui só a estatística que o servidor ainda não calculou
 * (nunca o cartão inteiro) e mostra sempre o número de itens. Quando o servidor manda o valor, o
 * consumidor mostra o valor com o `SeloAmostraPequena`, e não este aviso. Sem cálculo e sem mínimo aqui.
 */
export function AmostraInsuficiente({
  n,
  codigo,
  unidade,
  oQue,
  variante = 'padrao',
  entidade = 'projetos',
  janela = JANELA_PERCENTIS_PADRAO,
  acoes,
  className,
}: Props) {
  const { filtrosAtivos, removerFiltro } = useContextoPainel()
  const texto = contagemDaAmostra(n, unidade)
  const plural = unidade || 'itens'
  const feminina = entidade === 'frentes'
  const lenta = variante === 'lenta'
  const sugestoes = filtrosUnicos(filtrosAtivos)
  return (
    <div
      className={clsx(
        'rounded-md border p-3 text-sm text-texto',
        lenta ? 'border-borda bg-superficie-2' : 'border-atencao bg-atencao-fundo',
        className,
      )}
      data-variante={variante}
      data-testid={codigo ? `amostra-insuficiente-${codigo}` : 'amostra-insuficiente'}
    >
      <p className={clsx('flex items-center gap-2 font-semibold', !lenta && 'text-atencao')}>
        <Icone nome={lenta ? 'info' : 'alerta'} /> Amostra pequena: {texto}
      </p>
      {lenta ? (
        <>
          <p className="mt-1">
            {n === 1
              ? `Foi concluíd${feminina ? 'a' : 'o'} 1 ${feminina ? 'frente' : 'projeto'}`
              : `Foram concluíd${feminina ? 'as' : 'os'} ${fmtInteiro(n)} ${entidade}`}{' '}
            nas últimas {textoJanela(janela)}.
          </p>
          <p className="mt-1">
            Isso é esperado: {EXPLICACAO[entidade]}, então em {textoJanela(janela)} é comum haver
            poucas conclusões. Com tão poucas, os percentis ainda não foram calculados, para não
            mostrar uma precisão que os dados não sustentam.
          </p>
          <p className="mt-1">
            Cada {feminina ? 'frente concluída' : 'projeto concluído'} aparece como ponto e a
            contagem está acima.
          </p>
        </>
      ) : (
        <p className="mt-1">
          Aqui há {texto}. {maiuscula(oQue ?? 'esta estatística')}: ainda sem valor calculado; com
          amostra tão pequena, mudaria muito de uma semana para outra. Use com cuidado.
        </p>
      )}
      {(!lenta || sugestoes.length > 0 || acoes) && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {sugestoes.length > 0 ? (
            <>
              {!lenta && <span>Para ter mais {plural}, tente:</span>}
              {sugestoes.map((f) => (
                <Botao key={f.chave} onClick={() => removerFiltro(f.chave)} className="text-xs">
                  Remover filtro {f.rotulo}
                </Botao>
              ))}
            </>
          ) : (
            !lenta && <span>Mesmo sem filtros, a amostra desta classe é pequena.</span>
          )}
          {acoes}
        </div>
      )}
    </div>
  )
}

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/**
 * Célula de tabela para estatística não publicada: nunca em branco (6.3). A explicação não fica em
 * `title` (sem equivalente no toque): a `TabelaDados` escreve a nota sob a tabela (MOB-CA-26).
 */
export function CelulaInsuficiente({
  valor,
  n,
  unidade,
}: {
  valor?: React.ReactNode
  n?: number
  /** Unidade da base do cartão (`base.unidade`); sem ela, "item(ns)" como antes. */
  unidade?: string
} = {}) {
  if (valor !== undefined && valor !== null) {
    return (
      <span data-testid="celula-amostra-pequena">
        {valor}{' '}
        <span className="text-xs text-atencao">
          amostra pequena
          {n === undefined ? '' : `: ${contagemDaAmostra(n, unidade)}`}
        </span>
      </span>
    )
  }
  return <CelulaSemValor />
}

/** Sem valor do servidor: o travessão e a nota sob a tabela (a nota fala só de estatística não calculada). */
function CelulaSemValor() {
  usePedirNota()
  return (
    <span data-testid="celula-sem-valor">
      <span aria-hidden="true" data-testid="celula-travessao">
        —
      </span>{' '}
      amostra pequena
    </span>
  )
}
