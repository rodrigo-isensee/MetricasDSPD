import type { ReactNode } from 'react'
import { contagemDaAmostra, Icone, usePreferenciasPainel } from '@/components/ui'

/** Itens de uma lista que ficaram sem valor calculado pelo servidor: mostra o aviso de amostra pequena e o `n`; com `valor`, mostra o valor junto do aviso. */
export function ListaInsuficientes({
  itens,
  unidade,
}: {
  itens: readonly { rotulo: string; n: number; valor?: string }[]
  /** Unidade da base do cartão (`base.unidade`); sem ela, "item(ns)". */
  unidade?: string
}) {
  if (itens.length === 0) return null
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm" data-testid="lista-insuficientes">
      {itens.map((i) => (
        <li key={i.rotulo} className="inline-flex items-center gap-1 text-atencao">
          <Icone nome="alerta" className="size-3.5" />
          {i.rotulo}: {i.valor !== undefined && `${i.valor}, `}amostra pequena (
          {contagemDaAmostra(i.n, unidade)})
        </li>
      ))}
    </ul>
  )
}

/** Orientação de leitura (regras anti-meta do briefing 7.2), sempre visível no cartão. */
export function Leia({ children }: { children: ReactNode }) {
  return <p className="text-sm text-texto-2">{children}</p>
}

/** Link para o cartão O15 (mesmo painel). Se a pessoa ocultou o O15, vira texto simples, sem link morto. */
export function LinkO15() {
  const p = usePreferenciasPainel()
  const nome = 'Onde os bugs são encontrados (O15)'
  if (p?.estaOculto('o15')) return <>{nome}</>
  return (
    <a href="#o15" data-link-em-frase className="text-acento underline">
      {nome}
    </a>
  )
}

/**
 * Estado explícito de "campo sem fonte": o campo de origem da métrica ainda não vem de nenhuma coleta.
 * Não é zero, não é vazio e não é "amostra insuficiente" (que fala de poucos itens): é ausência de fonte.
 */
export function CampoSemFonte({
  codigo,
  texto,
  titulo = 'Campo sem fonte',
}: {
  codigo: string
  texto?: string
  titulo?: string
}) {
  return (
    <div
      className="rounded-md border border-borda bg-superficie-2 p-3 text-sm text-texto"
      data-testid={`campo-sem-fonte-${codigo}`}
    >
      <p className="flex items-center gap-2 font-semibold">
        <Icone nome="info" className="size-4" />
        {titulo}
      </p>
      <p className="mt-1 text-texto-2">
        {texto ??
          'O campo que alimenta esta métrica ainda não vem de nenhuma coleta, por isso nada é publicado. Isto não significa zero.'}
      </p>
    </div>
  )
}
