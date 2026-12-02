import { useId, useState } from 'react'
import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { Botao } from '@/components/ui'
import { montarCsvIndicadores, montarCsvPessoas } from './exportarCsv'
import { EXPORTAR } from './textos'

const sanear = (texto: string) => texto.replace(/[^\p{L}\p{N}-]+/gu, '-')

/** Nome do arquivo: prefixo, mês e recorte (a equipe escolhida; "todas" quando não há), ligados por `_`. Mês e equipe vêm da URL e são saneados. */
export const nomeDoCsv = (prefixo: string, mes: string, equipe: string) =>
  [prefixo, sanear(mes), sanear(equipe)].join('_') + '.csv'

/** Prazo para o navegador iniciar o download antes de soltar a URL do arquivo. */
const REVOGAR_APOS_MS = 1000

function baixar(nome: string, texto: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), REVOGAR_APOS_MS)
}

/** 119 F5b (G9): os dois CSV da aba Capacidade, montados no navegador a partir do DTO já carregado. Só nesta aba e só com dados. */
export function BotoesExportar({
  dados,
  mes,
  equipe,
}: {
  dados: RespostaCapacidadeV2
  mes: string
  equipe: string
}) {
  const bm = dados.businessmap
  const semPessoas = bm.capacidade.pessoas.length === 0
  const idApoio = useId()
  // Downloads da lista por pessoa no recorte atual; trocar mês ou equipe começa de zero.
  const chave = `${mes}\u0000${equipe}`
  const [baixadas, setBaixadas] = useState({ chave, vezes: 0 })
  // Ao trocar o recorte zera de fato: voltar ao recorte anterior sem baixar não traz o status de volta.
  if (baixadas.chave !== chave) setBaixadas({ chave, vezes: 0 })
  const vezes = baixadas.chave === chave ? baixadas.vezes : 0
  return (
    <div
      role="group"
      aria-label={EXPORTAR.rotulo}
      className="flex flex-wrap items-center gap-3"
      data-testid="botoes-exportar"
    >
      <Botao
        onClick={() =>
          baixar(
            nomeDoCsv('indicadores', mes, equipe),
            montarCsvIndicadores(
              bm.placar.linhas,
              dados.acelerato.indicadores,
              bm.capacidade.total,
            ),
          )
        }
      >
        {EXPORTAR.indicadores}
      </Botao>
      <Botao
        disabled={semPessoas}
        aria-describedby={idApoio}
        onClick={() => {
          baixar(nomeDoCsv('pessoas', mes, equipe), montarCsvPessoas(bm.capacidade.pessoas))
          setBaixadas((a) => ({ chave, vezes: a.chave === chave ? a.vezes + 1 : 1 }))
        }}
      >
        {EXPORTAR.pessoas}
      </Botao>
      <p id={idApoio} className="text-sm text-texto-2">
        {semPessoas ? EXPORTAR.semPessoas : EXPORTAR.avisoPessoas}
      </p>
      <p role="status" className="sr-only" data-testid="aviso-ao-baixar">
        {/* O contador no fim muda o texto a cada download, para o leitor de tela anunciar de novo. */}
        {vezes > 0 && !semPessoas
          ? vezes === 1
            ? EXPORTAR.baixouPessoas
            : `${EXPORTAR.baixouPessoas} (${vezes})`
          : ''}
      </p>
    </div>
  )
}
