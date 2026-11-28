import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Dialog, Tabs } from 'radix-ui'
import { Link } from 'react-router'
import { Botao, Icone } from '@/components/ui'
import { LIMITE_METRICAS, RODAPE_PADRAO, TEXTO_FICTICIO } from './modelo'
import {
  NIVEIS,
  previa,
  selecaoInicial,
  type ItemExportavel,
  type NivelExportacao,
} from './selecao'

export type BaseExportacao = 'visao-geral' | 'personalizada' | NivelExportacao

export interface ArquivoGerado {
  nome: string
  blob: Blob
}

type Estado =
  | { tipo: 'ocioso' }
  | { tipo: 'gerando' }
  | { tipo: 'pronto'; nome: string; url: string }
  | { tipo: 'erro' }

const OCIOSO: Estado = { tipo: 'ocioso' }

type AbaExportar = 'este' | 'varios'
const ABAS: readonly { valor: AbaExportar; rotulo: string }[] = [
  { valor: 'este', rotulo: 'Este painel' },
  { valor: 'varios', rotulo: 'Vários painéis' },
]

interface Props {
  base: BaseExportacao
  /** Métricas VISÍVEIS dos níveis do diálogo (as ocultas nunca chegam aqui). */
  itens: readonly ItemExportavel[]
  mock: boolean
  /** Preferências ainda carregando: a lista de visíveis não é confiável. */
  carregando?: boolean
  /** Métricas visíveis de todos os níveis: habilita a aba "Vários painéis" quando a base é um nível. */
  itensTodos?: readonly ItemExportavel[]
  /** `baseEfetiva` é a do arquivo: o nível (aba "Este painel") ou `personalizada` (aba "Vários painéis"). */
  gerar: (
    selecionados: readonly ItemExportavel[],
    baseEfetiva: BaseExportacao,
  ) => Promise<ArquivoGerado>
  /** Relógio injetado (nome do arquivo na prévia). */
  agora: () => Date
  /** Na personalizada, chaves (`nivel:cartao`) que já nascem marcadas, dentro do limite do arquivo e só se visíveis. */
  preSelecionar?: readonly string[]
}

const TITULO: Record<'visao-geral' | 'personalizada' | 'painel', string> = {
  'visao-geral': 'Exportar a Visão geral',
  personalizada: 'Exportar vários painéis',
  painel: 'Exportar métricas',
}

/** O Operacional e a visão Sustentação dizem de que fonte é o arquivo (as duas moram na mesma página). */
const TITULO_DO_NIVEL: Partial<Record<BaseExportacao, string>> = {
  operacional: 'Exportar · Operacional (fluxo de projeto)',
  sustentacao: 'Exportar · Operacional · Sustentação',
}

/**
 * Diálogo de exportação (pedido 008): marca as métricas visíveis, mostra a prévia do arquivo e gera o PDF.
 * No "Exportar" do painel nasce com tudo marcado; na personalizada, vazio, nível a nível. A Visão geral
 * não tem escolha: exporta o resumo inteiro. Foco preso, Esc e retorno do foco vêm do Radix.
 */
export function DialogoExportar({
  base,
  itens,
  mock,
  carregando = false,
  itensTodos,
  gerar,
  agora,
  preSelecionar,
}: Props) {
  const [aberto, setAberto] = useState(false)
  const [aba, setAba] = useState<AbaExportar>('este')
  const [selEste, setSelEste] = useState<string[]>([])
  const [selVarios, setSelVarios] = useState<string[]>([])
  const [estado, setEstado] = useState<Estado>(OCIOSO)
  const descartar = useRef(false)
  // Cada geração tem o seu número: trocar de aba a invalida (P8-CA-4).
  const geracao = useRef(0)
  const baixar = useRef<HTMLAnchorElement>(null)
  const conteudo = useRef<HTMLDivElement>(null)
  const idLimite = useId()
  const visaoGeral = base === 'visao-geral'
  const personalizada = base === 'personalizada'
  const nivelUnico = !visaoGeral && !personalizada
  const comAbas = nivelUnico && itensTodos !== undefined
  // "Vários painéis": a exportação de todos os níveis (sozinha no Resumo, aba do diálogo nos painéis).
  const varios = personalizada || (comAbas && aba === 'varios')
  const itensAtivos = personalizada || !varios ? itens : (itensTodos ?? itens)
  const sel = varios ? selVarios : selEste
  const setSel = varios ? setSelVarios : setSelEste
  const baseEfetiva: BaseExportacao = varios ? 'personalizada' : base
  const selecionados = itensAtivos.filter((i) => sel.includes(i.chave))
  const noLimite = sel.length >= LIMITE_METRICAS
  const semNada = !visaoGeral && itensAtivos.length === 0 && !carregando
  const pode = !carregando && estado.tipo !== 'gerando' && (visaoGeral || selecionados.length > 0)
  const urlAtual = estado.tipo === 'pronto' ? estado.url : null

  // Libera o arquivo da memória quando a URL muda ou o diálogo sai de cena.
  useEffect(() => (urlAtual ? () => URL.revokeObjectURL(urlAtual) : undefined), [urlAtual])
  useEffect(() => {
    if (estado.tipo === 'pronto') baixar.current?.focus()
  }, [estado.tipo])

  const abrir = (v: boolean) => {
    descartar.current = !v
    if (v) {
      setAba('este')
      setSelEste(nivelUnico ? selecaoInicial(itens) : [])
      setSelVarios(
        personalizada && preSelecionar
          ? selecaoInicial(itens.filter((i) => preSelecionar.includes(i.chave)))
          : [],
      )
      setEstado(OCIOSO)
    }
    setAberto(v)
  }

  // Mudar a seleção descarta o arquivo pronto e invalida a geração em curso (P8-CA-4).
  const reiniciar = () => {
    geracao.current++
    setEstado(OCIOSO)
  }

  const alternar = (chave: string, marcar: boolean) => {
    setSel((s) => (marcar ? [...s, chave] : s.filter((x) => x !== chave)))
    reiniciar()
  }

  const aoGerar = async () => {
    const minha = ++geracao.current
    const vigente = () => !descartar.current && minha === geracao.current
    setEstado({ tipo: 'gerando' })
    try {
      const arquivo = await gerar(selecionados, baseEfetiva)
      if (!vigente()) return
      setEstado({ tipo: 'pronto', nome: arquivo.nome, url: URL.createObjectURL(arquivo.blob) })
    } catch {
      // Sem detalhe técnico e sem arquivo parcial (plano 008, seção 5).
      if (vigente()) setEstado({ tipo: 'erro' })
    }
  }

  const trocarAba = (v: string) => {
    setAba(v as AbaExportar)
    reiniciar()
  }

  const p = previa(baseEfetiva, selecionados, agora(), mock)
  const niveis = varios ? NIVEIS : NIVEIS.filter((n) => n.id === base)

  return (
    <Dialog.Root open={aberto} onOpenChange={abrir}>
      <Dialog.Trigger asChild>
        <Botao aria-haspopup="dialog" data-testid="botao-exportar">
          <Icone nome="seta" className="size-4 rotate-90" />
          <span>{personalizada ? 'Exportar vários painéis' : 'Exportar'}</span>
        </Botao>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Content
          ref={conteudo}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-lg border border-borda-controle bg-superficie shadow-xl md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[85dvh] md:w-[min(52rem,calc(100vw-3rem))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg"
          data-testid="dialogo-exportar"
          onOpenAutoFocus={(e) => {
            if (!comAbas) return
            // P8-CA-2: o foco abre na aba ativa.
            e.preventDefault()
            conteudo.current
              ?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
              ?.focus()
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto p-4" data-testid="exportar-corpo">
            <Dialog.Title className="text-lg font-bold">
              {varios
                ? TITULO.personalizada
                : (TITULO_DO_NIVEL[base as 'operacional' | 'sustentacao'] ??
                  TITULO[visaoGeral ? base : 'painel'])}
            </Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-texto-2">
              Gera um arquivo PDF só com o que está visível na tela, com base, janela, filtros e
              notas de cada métrica. Sem nomes de pessoas.
            </Dialog.Description>
            <RaizAbas comAbas={comAbas} aba={aba} aoTrocar={trocarAba}>
              {comAbas && (
                <Tabs.List
                  aria-label="O que exportar"
                  className="flex flex-wrap gap-1 border-b border-borda"
                >
                  {ABAS.map((a) => (
                    <Tabs.Trigger
                      key={a.valor}
                      value={a.valor}
                      className="alvo -mb-px rounded-t-md border-b-2 border-transparent px-3 py-1.5 text-sm text-texto-2 hover:bg-superficie-2 data-[state=active]:border-acento data-[state=active]:bg-acento-fundo data-[state=active]:font-semibold data-[state=active]:text-texto"
                    >
                      {a.rotulo}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
              )}
              <CorpoAba
                comAbas={comAbas}
                aba={aba}
                className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              >
                <div className="flex min-w-0 flex-col gap-3">
                  {carregando && (
                    <p role="status" className="text-sm" data-testid="exportar-carregando">
                      Carregando as métricas visíveis...
                    </p>
                  )}
                  {visaoGeral && (
                    <p className="text-sm">
                      A Visão geral é exportada inteira: Operacional, Tático e Estratégico
                      (BusinessMap) e Sustentação (Acelerato), cada um em bloco separado.
                    </p>
                  )}
                  {semNada && (
                    <div data-testid="exportar-vazio" className="text-sm">
                      <p className="font-semibold">
                        Nenhuma métrica visível para exportar. Marque ao menos uma.
                      </p>
                      <p className="text-texto-2">
                        Escolha as métricas em &quot;Métricas&quot; neste painel ou em{' '}
                        <Link
                          to="/preferencias"
                          data-link-em-frase
                          className="text-acento underline"
                        >
                          Preferências
                        </Link>
                        .
                      </p>
                    </div>
                  )}
                  {!visaoGeral &&
                    !carregando &&
                    !semNada &&
                    niveis.map((n) => {
                      const doNivel = itensAtivos.filter((i) => i.nivel === n.id)
                      return (
                        <fieldset key={n.id} className="m-0 min-w-0 border-0 p-0">
                          <legend className="text-sm font-semibold">{n.rotulo}</legend>
                          {doNivel.length === 0 ? (
                            <p className="text-sm text-texto-2">
                              Nenhuma métrica visível neste nível.
                            </p>
                          ) : (
                            <ul className="m-0 list-none p-0">
                              {doNivel.map((i) => {
                                const marcado = sel.includes(i.chave)
                                return (
                                  <li key={i.chave}>
                                    <label className="alvo flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-superficie-2">
                                      <input
                                        type="checkbox"
                                        className="size-4 accent-[var(--acento)]"
                                        checked={marcado}
                                        disabled={!marcado && noLimite}
                                        aria-describedby={
                                          !marcado && noLimite ? idLimite : undefined
                                        }
                                        onChange={(e) => alternar(i.chave, e.target.checked)}
                                      />
                                      <span>
                                        <strong>{i.codigo}</strong> {i.rotulo}{' '}
                                        <span className="text-xs text-texto-2">({i.fonte})</span>
                                      </span>
                                    </label>
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </fieldset>
                      )
                    })}
                  {!visaoGeral ? (
                    <p id={idLimite} className="text-xs text-texto-2">
                      {noLimite
                        ? `Limite de ${LIMITE_METRICAS} métricas por arquivo. Desmarque uma para incluir outra.`
                        : `${sel.length} de ${LIMITE_METRICAS} métricas por arquivo.`}
                    </p>
                  ) : null}
                </div>
                <section
                  aria-label="Prévia do arquivo"
                  className="min-w-0 rounded-md border border-borda bg-superficie-2 p-3 text-sm"
                  data-testid="exportar-previa"
                >
                  <h3 className="font-semibold">Prévia do arquivo</h3>
                  <p className="break-all text-xs text-texto-2">{p.nome}</p>
                  {mock && (
                    <p className="mt-1 w-fit rounded border border-atencao bg-atencao-fundo px-2 text-xs font-semibold text-atencao">
                      {TEXTO_FICTICIO} em todas as páginas
                    </p>
                  )}
                  {visaoGeral ? (
                    <p className="mt-2">Seções: BusinessMap, depois Acelerato.</p>
                  ) : p.secoes.length === 0 ? (
                    <p className="mt-2 text-texto-2">
                      Marque ao menos uma métrica para ver a prévia.
                    </p>
                  ) : (
                    <ul className="mt-2 list-none p-0">
                      {p.secoes.map((s) => (
                        <li key={s.fonte}>
                          <strong>{s.fonte}</strong> ({s.codigos.length}): {s.codigos.join(', ')}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2 text-xs text-texto-2">{RODAPE_PADRAO}</p>
                </section>
              </CorpoAba>
            </RaizAbas>
          </div>
          <div
            className="shrink-0 border-t border-borda bg-superficie p-4"
            data-testid="exportar-rodape"
          >
            <div
              role="status"
              aria-live="polite"
              className="min-h-5 text-sm"
              data-testid="exportar-status"
            >
              {estado.tipo === 'gerando' && 'Gerando...'}
              {estado.tipo === 'pronto' && `Arquivo pronto: ${estado.nome}.`}
            </div>
            {estado.tipo === 'erro' && (
              <p
                role="alert"
                className="mt-2 rounded border border-alerta bg-alerta-fundo p-2 text-sm font-semibold text-alerta"
                data-testid="exportar-erro"
              >
                Não foi possível gerar o arquivo. Tente de novo.
              </p>
            )}
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap [&>*]:w-full sm:[&>*]:w-auto">
              {estado.tipo === 'pronto' ? (
                <a
                  ref={baixar}
                  href={estado.url}
                  download={estado.nome}
                  className="alvo inline-flex items-center justify-center rounded-md border border-transparent bg-acento px-3 py-1.5 text-sm font-medium text-acento-texto hover:underline"
                >
                  Baixar
                </a>
              ) : (
                <Botao variante="primario" disabled={!pode} onClick={() => void aoGerar()}>
                  Gerar arquivo
                </Botao>
              )}
              {!visaoGeral &&
                !carregando &&
                !semNada &&
                selecionados.length < Math.min(itensAtivos.length, LIMITE_METRICAS) && (
                  <Botao
                    onClick={() => {
                      setSel(itensAtivos.slice(0, LIMITE_METRICAS).map((i) => i.chave))
                      reiniciar()
                    }}
                  >
                    {`Marcar todas (até ${LIMITE_METRICAS})`}
                  </Botao>
                )}
              {sel.length > 0 && !visaoGeral && (
                <Botao
                  onClick={() => {
                    setSel([])
                    reiniciar()
                  }}
                >
                  Limpar seleção
                </Botao>
              )}
              <Dialog.Close asChild>
                <Botao>{estado.tipo === 'pronto' ? 'Fechar' : 'Cancelar'}</Botao>
              </Dialog.Close>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Só onde há abas entra o Tabs.Root; na Visão geral e no Resumo o corpo é um bloco simples. */
function RaizAbas({
  comAbas,
  aba,
  aoTrocar,
  children,
}: {
  comAbas: boolean
  aba: AbaExportar
  aoTrocar: (v: string) => void
  children: ReactNode
}) {
  return comAbas ? (
    <Tabs.Root value={aba} onValueChange={aoTrocar} className="mt-3">
      {children}
    </Tabs.Root>
  ) : (
    <div className="mt-3">{children}</div>
  )
}

/** Corpo do diálogo: painel da aba ativa (liga `aria-controls` das abas) ou, sem abas, um bloco simples. */
function CorpoAba({
  comAbas,
  aba,
  className,
  children,
}: {
  comAbas: boolean
  aba: AbaExportar
  className: string
  children: ReactNode
}) {
  return comAbas ? (
    <Tabs.Content value={aba} className={className}>
      {children}
    </Tabs.Content>
  ) : (
    <div className={className}>{children}</div>
  )
}
