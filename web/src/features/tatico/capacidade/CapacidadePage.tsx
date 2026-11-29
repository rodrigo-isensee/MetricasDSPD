import { useSearchParams } from 'react-router'
import { Botao, CabecalhoPainel, EsqueletoCartao, EstadoVazio, Icone, Secao } from '@/components/ui'
import { SeletorLocal } from '@/components/ui/SeletorLocal'
import { SeletorVisaoTatico } from '../SeletorVisaoTatico'
import {
  ABAS,
  CARREGANDO,
  COMO_LER,
  ERRO,
  FINALIDADE,
  PERGUNTA,
  RODAPE,
  SUBTITULO,
  TITULO,
  VAZIO,
  VAZIO_ABA,
} from './textos'

/** Estados da aba. A rota do servidor só chega no L9: até lá a aba mostra o vazio ("sem dado ainda"). */
export type EstadoCapacidade = 'carregando' | 'erro' | 'vazio'

function ComoLer() {
  return (
    <Secao id="como-ler" titulo={COMO_LER.titulo}>
      <ul className="col-span-full list-disc pl-5 text-sm text-texto" data-testid="como-ler">
        {COMO_LER.itens.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </Secao>
  )
}

/** As três abas internas (HTML do dono): `?visao=` abre direto uma delas; valor desconhecido cai na Visão executiva. */
type AbaCapacidade = (typeof ABAS.itens)[number]['valor']
const VALORES_ABA: readonly string[] = ABAS.itens.map((a) => a.valor)
const ehAba = (v: string | null): v is AbaCapacidade => v !== null && VALORES_ABA.includes(v)

function Corpo({
  estado,
  aba,
  onTentarDeNovo,
}: {
  estado: EstadoCapacidade
  aba: AbaCapacidade
  onTentarDeNovo: () => void
}) {
  if (estado === 'carregando') return <EsqueletoCartao codigo="CAP" titulo="Capacidade" />
  if (estado === 'erro')
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-2 rounded-md border border-alerta bg-alerta-fundo p-4 text-sm"
        data-testid="erro-capacidade"
      >
        <p className="flex items-center gap-2 font-semibold text-texto">
          <Icone nome="alerta" className="text-alerta" /> {ERRO.titulo}
        </p>
        <p className="text-texto-2">{ERRO.texto}</p>
        <Botao onClick={onTentarDeNovo}>{ERRO.acao}</Botao>
      </div>
    )
  if (aba === 'executiva')
    return <EstadoVazio codigo="CAP" titulo={VAZIO.titulo} texto={VAZIO.texto} />
  return (
    <EstadoVazio
      codigo={`CAP-${aba}`}
      titulo={VAZIO_ABA[aba].titulo}
      texto={VAZIO_ABA[aba].texto}
    />
  )
}

/**
 * Aba Capacidade do Tático (119, F1 corrigido pelo HTML): rota `/tatico/capacidade`. Fica fora de `cadencia`, do hash e da exportação do
 * painel (não importa nada de `features/exportar` e o painel não a importa), e não tem botão de exportar.
 */
export default function CapacidadePage({
  estado = 'vazio',
  onTentarDeNovo = () => undefined,
}: {
  estado?: EstadoCapacidade
  onTentarDeNovo?: () => void
}) {
  const [params, setParams] = useSearchParams()
  const pedida = params.get('visao')
  const aba: AbaCapacidade = ehAba(pedida) ? pedida : 'executiva'
  const mudarAba = (v: string) =>
    setParams(
      (atual) => {
        const proximo = new URLSearchParams(atual)
        if (v === 'executiva') proximo.delete('visao')
        else proximo.set('visao', v)
        return proximo
      },
      { replace: true },
    )
  return (
    <section aria-label={TITULO} className="flex flex-col gap-6" data-testid="aba-capacidade">
      <CabecalhoPainel titulo="Tático" pergunta={PERGUNTA} slug="tatico-capacidade">
        <p className="text-sm text-texto-2" data-testid="subtitulo-capacidade">
          {SUBTITULO}
        </p>
        <SeletorVisaoTatico visao="capacidade" />
        <p className="text-sm text-texto" data-testid="finalidade-capacidade">
          {FINALIDADE}
        </p>
      </CabecalhoPainel>
      <div role="status" aria-live="polite" className="sr-only" data-testid="anuncio-capacidade">
        {estado === 'carregando' ? CARREGANDO : ''}
      </div>
      <h2 className="sr-only" data-testid="visao-capacidade">
        {TITULO}
      </h2>
      <ComoLer />
      <SeletorLocal
        codigo="capacidade"
        rotulo={ABAS.rotulo}
        valor={aba}
        onChange={mudarAba}
        itens={ABAS.itens}
      >
        <Corpo estado={estado} aba={aba} onTentarDeNovo={onTentarDeNovo} />
      </SeletorLocal>
      <p className="text-sm text-texto-2" data-testid="rodape-capacidade">
        {RODAPE}
      </p>
    </section>
  )
}

export const handle = { titulo: 'Tático · Capacidade' }
