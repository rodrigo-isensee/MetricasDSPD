import { Dialog } from 'radix-ui'
import { useRef } from 'react'
import { nomeComCodigo } from '@/content/termos'
import { Botao } from '@/components/ui/Botao'
import { usePreferenciasPainel } from '@/components/ui/PreferenciasPainel'
import { rotuloDesfazer } from './rotuloDesfazer'

/**
 * "Mostrar todas" com confirmação que nomeia o que muda. Vale só nesta visita: o padrão salvo não
 * muda. O Desfazer fica na própria tela, sem prazo (`DesfazerMostrarTodas`).
 */
export function MostrarTodas() {
  const p = usePreferenciasPainel()
  const gatilho = useRef<HTMLButtonElement>(null)
  if (!p) return null
  const ocultas = p.cartoes
    .filter((c) => p.ocultos.has(c.id))
    .map((c) => nomeComCodigo(c.rotulo, c.codigo))
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Botao ref={gatilho} data-mostrar-todas disabled={ocultas.length === 0}>
          Mostrar todas
        </Botao>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[70] w-[min(28rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-borda-controle bg-superficie p-4 shadow-xl"
          data-testid="confirmar-mostrar-todas"
          onCloseAutoFocus={(e) => {
            // O gatilho some ou fica desabilitado (nada mais oculto): o foco vai ao Desfazer.
            const g = gatilho.current
            if (g && document.contains(g) && !g.disabled) return
            // Com a folha de métricas aberta, vale o Desfazer dela (a página atrás fica inerte).
            const desfazer =
              document.querySelector<HTMLElement>(
                '[data-testid="popover-metricas"] [data-desfazer-mostrar-todas]',
              ) ?? document.querySelector<HTMLElement>('[data-desfazer-mostrar-todas]')
            if (desfazer) {
              e.preventDefault()
              desfazer.focus()
            }
          }}
        >
          <Dialog.Title className="text-lg font-bold">Mostrar todas as métricas?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm">
            {ocultas.length === 1 ? 'A métrica oculta' : `As ${ocultas.length} métricas ocultas`} (
            {ocultas.join(', ')}) {ocultas.length === 1 ? 'passa' : 'passam'} a aparecer nesta
            visita. Seu padrão salvo não muda. Você pode desfazer logo depois, sem prazo, pelo botão
            que aparece nesta tela.
          </Dialog.Description>
          <div className="mt-4 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Botao>Cancelar</Botao>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Botao variante="primario" onClick={p.mostrarTodas}>
                Mostrar
              </Botao>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Botão persistente, sem prazo: devolve o recorte de antes do "Mostrar todas". */
export function DesfazerMostrarTodas() {
  const p = usePreferenciasPainel()
  if (!p?.podeDesfazerMostrarTodas) return null
  return (
    <Botao
      data-desfazer-mostrar-todas
      className="self-start"
      onClick={(e) => {
        // O botão some: o foco vai ao "Mostrar todas" (na folha de métricas, o da folha), já habilitado.
        const escopo: ParentNode =
          e.currentTarget.closest('[data-testid="popover-metricas"]') ?? document
        p.desfazerMostrarTodas()
        setTimeout(() => escopo.querySelector<HTMLElement>('[data-mostrar-todas]')?.focus(), 0)
      }}
    >
      {rotuloDesfazer(p.codigosDoMostrarTodas)}
    </Botao>
  )
}
