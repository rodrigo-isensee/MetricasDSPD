import clsx from 'clsx'
import { useId, useState } from 'react'
import { Botao, Icone, SeletorCadencia } from '@/components/ui'
import { ChipsFiltros } from '@/features/filtros/ChipsFiltros'
import { FiltroMulti } from '@/features/filtros/FiltroMulti'
import { filtrosUnicos } from '@/components/ui'
import {
  CHAVE_PESSOA_RETIRADA,
  opcoesDeEquipe,
  opcoesDeSetor,
  type AtivoApontamento,
  type UsoFiltrosApontamento,
} from '../filtros'
import {
  AVISO_PESSOA_RETIRADA,
  ORDENS,
  QUALIDADE_FILTRO_OPCOES,
  ROTULO_CHIP_ORDEM,
  ROTULO_FILTRO_EQUIPE,
  ROTULO_FILTRO_SETOR,
} from '../textos'
import type { OpcoesApontamento } from '../types'

const nomes = (ls: readonly { id: string; rotulo: string }[]) =>
  ls.map((o) => ({ id: o.id, nome: o.rotulo }))

/**
 * Barra de filtros da aba: estado na URL, chips, "Limpar filtros". Ordem dos filtros: período, setor (só com `opcoes.setores`), equipe, projeto,
 * tipo, subgrupo, subtarefa, qualidade. No mobile recolhe num botão "Filtros (n)". A ordem das listas por pessoa
 * é escolha de quem lê (o1) e fica em controle próprio, fora dos filtros.
 */
export function BarraFiltrosApontamento({
  opcoes,
  periodo,
  uso,
  ativos,
}: {
  opcoes: OpcoesApontamento
  /** Janela em uso na resposta: os campos De e Até a mostram, e ela também limita o que se pode escolher (118, K-723). */
  periodo: { de: string; ate: string }
  uso: UsoFiltrosApontamento
  ativos: readonly AtivoApontamento[]
}) {
  const [aberta, setAberta] = useState(false)
  const idPainel = useId()
  const idDe = useId()
  const idAte = useId()
  const c = uso.consulta
  const setores = opcoesDeSetor(opcoes)
  const pessoaRetirada = uso.invalidos.includes(CHAVE_PESSOA_RETIRADA)
  const outrosInvalidos = [...new Set(uso.invalidos.filter((i) => i !== CHAVE_PESSOA_RETIRADA))]
  const de = c.de ?? periodo.de
  const ate = c.ate ?? periodo.ate
  // O padrão termina no último dia com dado, que pode passar do limite do histórico: o máximo nunca fica abaixo da janela em uso.
  const minimo = periodo.de < opcoes.historico.inicio ? periodo.de : opcoes.historico.inicio
  const maximo = periodo.ate > opcoes.historico.fim ? periodo.ate : opcoes.historico.fim
  // De e até andam juntos: preencher um completa o outro com o limite do histórico; limpar um limpa o período.
  const mudarDe = (v: string) =>
    v ? uso.definirPeriodo(v, ate || maximo) : uso.definirPeriodo(null, null)
  const mudarAte = (v: string) =>
    v ? uso.definirPeriodo(de || minimo, v) : uso.definirPeriodo(null, null)
  // A ordem por total não é filtro, mas quem chega por link precisa ver que a ordem não é a neutra (A-8).
  const chips: readonly AtivoApontamento[] =
    uso.ordem === 'total'
      ? [...ativos, { chave: 'ordem', ...ROTULO_CHIP_ORDEM, valorId: null }]
      : ativos
  const quantidade = filtrosUnicos(chips).length
  return (
    <section
      aria-label="Filtros"
      className="flex flex-col gap-2"
      data-testid="barra-filtros-apontamento"
    >
      <Botao
        className="w-fit md:hidden"
        aria-expanded={aberta}
        aria-controls={idPainel}
        onClick={() => setAberta((a) => !a)}
      >
        <Icone nome="filtro" /> Filtros ({quantidade})
      </Botao>
      <div
        id={idPainel}
        className={clsx('flex-wrap items-end gap-3', aberta ? 'flex' : 'hidden md:flex')}
      >
        <fieldset className="m-0 flex items-end gap-2 border-0 p-0">
          <legend className="sr-only">Período</legend>
          <label htmlFor={idDe} className="flex flex-col text-xs text-texto-2">
            De
            <input
              id={idDe}
              type="date"
              value={de}
              min={minimo}
              max={maximo}
              onChange={(e) => mudarDe(e.target.value)}
              className="alvo rounded-md border border-borda-controle bg-superficie px-2 py-1 text-sm text-texto"
            />
          </label>
          <label htmlFor={idAte} className="flex flex-col text-xs text-texto-2">
            Até
            <input
              id={idAte}
              type="date"
              value={ate}
              min={minimo}
              max={maximo}
              onChange={(e) => mudarAte(e.target.value)}
              className="alvo rounded-md border border-borda-controle bg-superficie px-2 py-1 text-sm text-texto"
            />
          </label>
        </fieldset>
        {setores && (
          <FiltroMulti
            id="setor"
            rotulo={ROTULO_FILTRO_SETOR}
            opcoes={nomes(setores)}
            selecionados={c.setor ?? []}
            onChange={(ids, replace) => uso.definirLista('setor', ids, replace)}
            genero="m"
          />
        )}
        <FiltroMulti
          id="equipe"
          rotulo={ROTULO_FILTRO_EQUIPE}
          opcoes={nomes(opcoesDeEquipe(opcoes))}
          selecionados={c.equipe ?? []}
          onChange={(ids, replace) => uso.definirLista('equipe', ids, replace)}
          genero="f"
        />
        <FiltroMulti
          id="projeto"
          rotulo="Projeto"
          opcoes={nomes(opcoes.projetos)}
          selecionados={c.projeto ?? []}
          genero="m"
          onChange={(ids, r) => uso.definirLista('projeto', ids, r)}
        />
        <FiltroMulti
          id="tipo"
          rotulo="Tipo"
          opcoes={nomes(opcoes.tipos)}
          selecionados={c.tipo ?? []}
          genero="m"
          onChange={(ids, r) => uso.definirLista('tipo', ids, r)}
        />
        <FiltroMulti
          id="subgrupo"
          rotulo="Subgrupo"
          opcoes={nomes(opcoes.subgrupos)}
          selecionados={c.subgrupo ?? []}
          genero="m"
          onChange={(ids, r) => uso.definirLista('subgrupo', ids, r)}
        />
        <FiltroMulti
          id="subtarefa"
          rotulo="Subtarefa"
          opcoes={nomes(opcoes.subtarefas)}
          selecionados={c.subtarefa ?? []}
          genero="f"
          onChange={(ids, r) => uso.definirLista('subtarefa', ids, r)}
        />
        <FiltroMulti
          id="qualidade"
          rotulo="Qualidade"
          opcoes={QUALIDADE_FILTRO_OPCOES}
          selecionados={c.qualidade ?? []}
          genero="f"
          onChange={(ids, r) => uso.definirLista('qualidade', ids, r)}
        />
        <label className="alvo flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-[var(--acento)]"
            checked={c.anomalos === 'ocultar'}
            onChange={(e) => uso.definirAnomalos(e.target.checked)}
          />
          Ocultar possíveis erros
        </label>
        <SeletorCadencia
          rotulo="Ordem"
          valor={uso.ordem}
          onChange={uso.definirOrdem}
          opcoes={ORDENS}
        />
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <ChipsFiltros chips={chips} onRemover={uso.remover} />
          <Botao onClick={uso.limpar} className="text-xs">
            Limpar filtros
          </Botao>
        </div>
      )}
      {pessoaRetirada && (
        <p
          role="status"
          className="flex items-center gap-1 text-sm text-atencao"
          data-testid="aviso-pessoa-retirada"
        >
          <Icone nome="alerta" className="size-4" />
          {AVISO_PESSOA_RETIRADA}
        </p>
      )}
      {outrosInvalidos.length > 0 && (
        <p
          role="status"
          className="flex items-center gap-1 text-sm text-atencao"
          data-testid="filtros-invalidos"
        >
          <Icone nome="alerta" className="size-4" />
          Valor inválido ignorado em: {outrosInvalidos.join(', ')}.
        </p>
      )}
    </section>
  )
}
