import { Link } from 'react-router'
import {
  Botao,
  Icone,
  SeloCalibracao,
  StatusMeta,
  TermoDica,
  useEmCalibracao,
  usePreferenciasPainel,
} from '@/components/ui'
import { fraseDoMotivo } from '@/lib/fraseDoMotivo'
import { motivoSemDadoReal, type EstadoMetrica } from '@/data'
import { TEXTO_RESUMO } from '@/content/termos'
import { useDestinoNaVisao } from './destinos'
import { LINK_NUMERO, type NumeroModelo } from './modelo'

interface Props {
  /** Estado da consulta da métrica de origem; `vazio` (nenhum item no recorte) mostra o modelo como veio. */
  estado: EstadoMetrica
  modelo: NumeroModelo | null
  /** Rótulo do número enquanto não há modelo (carregando e erro). */
  rotulo: string
  id: NumeroModelo['id']
  codigo: string
  onTentarDeNovo: () => void
  /** Erro da consulta; no estado `sem-dado-real` traz o motivo da resposta da API. */
  erro?: Error | null | undefined
}

/** Termo da fonte única (`content/termos.ts`) ao lado do título enquanto não há modelo (CA-11). */
const TERMO_DO_NUMERO: Partial<Record<NumeroModelo['id'], string>> = {
  p85: 'p85',
  'acima-p95': 'acima-p95',
}

/** Em período de ajuste a leitura fica só com o fato: sem o veredito "Bom:"/"Atenção:" (o selo diz que ainda não se avalia). */
const semVeredito = (leitura: string): string => {
  const fato = leitura.replace(/^(Bom|Atenção): /, '')
  return fato.charAt(0).toUpperCase() + fato.slice(1)
}

/** Um número-chave do Resumo: valor, unidade, base, meta e situação em texto com ícone, e o link para a visão dona. */
export function NumeroChave({ estado, modelo, rotulo, id, codigo, onTentarDeNovo, erro }: Props) {
  const destinoDe = useDestinoNaVisao()
  const prefs = usePreferenciasPainel()
  const emCalibracao = useEmCalibracao()
  const cartao = codigo.toLowerCase()
  const oculto = prefs?.estaOculto(cartao) ?? false
  let corpo
  if (oculto) {
    corpo = (
      <div className="flex flex-col items-start gap-1 text-sm" data-testid={`numero-${id}-oculto`}>
        <span>{TEXTO_RESUMO.oculto}</span>
        <Botao
          className="text-xs [@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
          onClick={() => prefs?.mostrar(cartao)}
        >
          {TEXTO_RESUMO.mostrarOculto}
        </Botao>
      </div>
    )
  } else if (estado === 'sem-dado-real') {
    corpo = (
      <div
        className="flex flex-col items-start gap-1 text-sm text-texto-2"
        data-testid={`numero-${id}-sem-dado-real`}
      >
        <span className="flex items-center gap-1">
          <Icone nome="info" /> {TEXTO_RESUMO.semDadoReal}
        </span>
        <span className="text-sm">
          <span className="font-semibold">Motivo:</span> {fraseDoMotivo(motivoSemDadoReal(erro))}
        </span>
      </div>
    )
  } else if (estado === 'erro') {
    corpo = (
      <div
        className="flex flex-col items-start gap-1 text-sm text-alerta"
        data-testid={`numero-${id}-erro`}
      >
        <span className="flex items-center gap-1">
          <Icone nome="alerta" /> Não foi possível carregar este número.
        </span>
        <Botao
          className="text-xs [@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
          onClick={onTentarDeNovo}
        >
          Tentar de novo
        </Botao>
      </div>
    )
  } else if (estado === 'carregando' || !modelo) {
    corpo = (
      <div
        className="min-h-[98px] text-sm text-texto-2"
        aria-busy="true"
        data-testid={`numero-${id}-carregando`}
      >
        <span className="sr-only">Carregando o número {rotulo}…</span>
        <span aria-hidden="true" className="block h-8 w-24 rounded bg-superficie-2" />
      </div>
    )
  } else {
    corpo = (
      <div className="flex flex-col gap-1">
        {modelo.semDadoReal !== undefined ? (
          <span
            className="flex flex-col gap-1 text-sm text-texto-2"
            data-testid={`numero-${id}-sem-dado-real-parte`}
          >
            <span className="flex items-center gap-1">
              <Icone nome="info" /> {TEXTO_RESUMO.semDadoReal}
            </span>
            <span>{modelo.semDadoReal}</span>
          </span>
        ) : modelo.valor === null ? (
          <span className="text-sm" data-testid={`numero-${id}-insuficiente`}>
            {modelo.insuficiente}
          </span>
        ) : (
          <span className="text-2xl font-bold tabular-nums" data-testid={`numero-${id}-valor`}>
            {modelo.valor}{' '}
            <span className="text-sm font-normal text-texto-2">{modelo.unidade}</span>
            {modelo.termoUnidade && <TermoDica id={modelo.termoUnidade} />}
          </span>
        )}
        {modelo.valor !== null && modelo.pequena && (
          <span className="text-sm font-medium text-atencao" data-testid={`numero-${id}-pequena`}>
            {modelo.pequena}
          </span>
        )}
        {modelo.valor !== null && modelo.leitura && (
          <span className="text-sm" data-testid={`numero-${id}-leitura`}>
            {emCalibracao(codigo) ? semVeredito(modelo.leitura) : modelo.leitura}
          </span>
        )}
        {modelo.secundario && (
          <span className="text-xs text-texto-2">
            {modelo.secundario}
            {modelo.termoSecundario && <TermoDica id={modelo.termoSecundario} />}
          </span>
        )}
        <span className="text-xs text-texto-2">{modelo.base}</span>
        {modelo.meta && <span className="text-xs text-texto-2">{modelo.meta}</span>}
        {emCalibracao(codigo) ? (
          <span className="inline-flex flex-wrap items-center gap-1">
            <SeloCalibracao texto={TEXTO_RESUMO.selosCalibracao} />
            <TermoDica id="calibracao" />
          </span>
        ) : (
          modelo.status && (
            <StatusMeta
              status={modelo.status}
              {...(modelo.status === 'fora' ? { texto: TEXTO_RESUMO.foraDaMeta } : {})}
            />
          )
        )}
      </div>
    )
  }
  // `dl` só aceita `dt` e `dd` (ou `div` que os agrupe): o conteúdo e o link ficam dentro do `dd`.
  return (
    <div
      className="flex flex-col gap-1 rounded-md border border-borda bg-superficie-2 p-3"
      data-testid={`numero-${id}`}
    >
      <dt
        tabIndex={-1}
        data-numero-cartao={cartao}
        className="flex items-center gap-1 text-sm font-semibold outline-offset-2"
      >
        {modelo?.rotulo ?? rotulo}
        {(modelo ? modelo.termoTitulo : TERMO_DO_NUMERO[id]) && (
          <TermoDica id={(modelo ? modelo.termoTitulo : TERMO_DO_NUMERO[id]) as string} />
        )}
      </dt>
      <dd className="m-0 flex flex-col gap-1">
        {corpo}
        {!oculto && (
          <Link
            to={destinoDe(`#${cartao}`)}
            className="alvo inline-flex items-center text-sm text-acento underline"
          >
            {modelo?.link ?? LINK_NUMERO[id]}
          </Link>
        )}
      </dd>
    </div>
  )
}
