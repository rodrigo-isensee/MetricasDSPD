import { Botao, CabecalhoPainel, EsqueletoCartao, EstadoVazio, Icone, Secao } from '@/components/ui'
import { SeletorVisaoTatico } from '../SeletorVisaoTatico'
import { CARREGANDO, COMO_LER, ERRO, FINALIDADE, PERGUNTA, TITULO, VAZIO } from './textos'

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

function Corpo({
  estado,
  onTentarDeNovo,
}: {
  estado: EstadoCapacidade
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
  return <EstadoVazio codigo="CAP" titulo={VAZIO.titulo} texto={VAZIO.texto} />
}

/**
 * Aba Capacidade do Tático (119, F1): rota `/tatico/capacidade`. Fica fora de `cadencia`, do hash e da exportação do
 * painel (não importa nada de `features/exportar` e o painel não a importa), e não tem botão de exportar.
 */
export default function CapacidadePage({
  estado = 'vazio',
  onTentarDeNovo = () => undefined,
}: {
  estado?: EstadoCapacidade
  onTentarDeNovo?: () => void
}) {
  return (
    <section aria-label={TITULO} className="flex flex-col gap-6" data-testid="aba-capacidade">
      <CabecalhoPainel titulo="Tático" pergunta={PERGUNTA} slug="tatico-capacidade">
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
      <Corpo estado={estado} onTentarDeNovo={onTentarDeNovo} />
    </section>
  )
}

export const handle = { titulo: 'Tático · Capacidade' }
