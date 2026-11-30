import { useState } from 'react'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  SeloAmostraPequena,
  contagemDaAmostra,
} from '@/components/ui'
import { Barras, marcasDosTipos } from '@/components/charts'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import {
  fmtDataCurta,
  fmtInteiro,
  fmtIntervalo,
  semanasDoIntervalo,
  textoJanela,
} from '@/lib/formatar'
import { aplicaveisDe } from '@/features/painel/propsCartao'
import { NOTAS_OPERACIONAL } from '../notas'
import { OUTROS_TIPOS, agruparTipos, notaOutrosTipos } from '../tiposOutros'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

/**
 * CARTÃO DE REFERÊNCIA da fase A: mostra o padrão para os painéis da fase B.
 * useMetrica -> CartaoMetrica (estados) -> gráfico + AmostraInsuficiente quando for o caso.
 * Nenhum número escrito aqui: tudo vem do DTO; a frase de leitura é montada a partir dele.
 */
export function CartaoO4({ filtros }: { filtros: FiltrosFluxo }) {
  const m = entradaDoCatalogo('O4')
  const q = useMetricaDoCartao('O4', filtros)
  const [porTipo, setPorTipo] = useState(true)
  const d = q.dados
  const faixa = d?.faixa
  // Regra 4a: de 1 a 19 itens concluídos na janela o envelope "insuficiente" pode trazer o valor; a tela o mostra com o selo.
  const valor = faixa?.valor
  const pequena = faixa?.status === 'insuficiente' && valor !== undefined
  // A janela da faixa vem do resultado: o texto "últimas N semanas" nunca é escrito à mão (4.0.3).
  const janela = d
    ? ({ unidade: 'semanas', quantidade: semanasDoIntervalo(d.janelaFaixa) } as const)
    : undefined
  const leitura =
    valor && janela && d
      ? `Na janela de ${textoJanela(janela)} (${fmtIntervalo(d.janelaFaixa.inicio, d.janelaFaixa.fim)}), a vazão ficou entre ${fmtInteiro(valor.min)} e ${fmtInteiro(valor.max)} itens por semana; a mediana é ${fmtInteiro(valor.mediana)}.${pequena ? ` Amostra pequena: ${contagemDaAmostra(d.faixa.n, d.base.unidade)}.` : ''}`
      : faixa
        ? `Faixa e mediana indisponíveis: amostra pequena, ${contagemDaAmostra(faixa.n, d.base.unidade)}.`
        : undefined

  // Mais de 6 tipos: os 5 maiores e "Outros tipos" (critério 3); a soma da semana não muda.
  const volumes = new Map<string, number>()
  for (const w of d?.semanas ?? [])
    for (const p of w.porTipo) volumes.set(p.tipo, (volumes.get(p.tipo) ?? 0) + p.itens)
  const { destino, reunidos } = agruparTipos(volumes)
  // "Outros tipos" sai antes de `marcasDosTipos`: ele não é nome real e não pode gastar cor de tipo (mesma cor do tipo no O4 e no O7).
  const nomes = marcasDosTipos(
    (d?.semanas ?? [])
      .flatMap((s) => s.porTipo.map((p) => destino(p.tipo)))
      .filter((tipo) => tipo !== OUTROS_TIPOS),
  )
  const series = porTipo
    ? [
        ...nomes.map(({ tipo, cor, padrao }) => ({ chave: tipo, rotulo: tipo, cor, padrao })),
        ...(reunidos.length > 0
          ? [{ chave: OUTROS_TIPOS, rotulo: OUTROS_TIPOS, papel: 'neutra' as const }]
          : []),
      ]
    : [{ chave: 'itens', rotulo: 'Itens concluídos', cor: 1 as const }]
  const valoresDaSemana = (porTipoSemana: { tipo: string; itens: number }[]) => {
    const soma: Record<string, number> = {}
    for (const p of porTipoSemana) soma[destino(p.tipo)] = (soma[destino(p.tipo)] ?? 0) + p.itens
    return soma
  }
  const nota = porTipo ? notaOutrosTipos(reunidos) : undefined

  return (
    <CartaoMetrica
      codigo="O4"
      titulo={m.nome}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      {...(d
        ? {
            base: d.base,
            criterios: d.criterios,
            baseVariante:
              faixa?.status === 'insuficiente' && faixa.n > 0
                ? ('insuficiente' as const)
                : ('ok' as const),
          }
        : {})}
      {...(leitura ? { leitura } : {})}
      {...(janela ? { janelaPercentis: janela, periodo: filtros.periodo } : {})}
      nota={NOTAS_OPERACIONAL.O4}
      meta={m.meta}
      fonte={m.fonte}
      granularidade={m.granularidade}
      aplicaveis={aplicaveisDe('O4')}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className="lg:col-span-6"
      acoes={
        <label className="alvo flex cursor-pointer items-center gap-2 rounded px-1 text-xs">
          <input
            type="checkbox"
            className="size-4 accent-[var(--acento)]"
            checked={porTipo}
            onChange={(e) => setPorTipo(e.target.checked)}
          />
          Empilhar por tipo
        </label>
      }
    >
      {d && (
        <>
          <Barras
            descricao="Itens concluídos por semana"
            categorias={d.semanas.map((s) => ({
              rotulo: fmtDataCurta(s.semana),
              emAndamento: s.emAndamento,
              valores: porTipo ? valoresDaSemana(s.porTipo) : { itens: s.itens },
            }))}
            series={series}
            modo={porTipo ? 'empilhado' : 'agrupado'}
            somaTotal={porTipo}
            {...(nota ? { notaDaCategoria: () => nota } : {})}
            unidade="itens"
            semLegenda={!porTipo}
            {...(valor
              ? {
                  faixa: {
                    min: valor.min,
                    max: valor.max,
                    rotulo: 'Faixa de vazão (mínimo a máximo)',
                  },
                  referencias: [
                    {
                      valor: valor.mediana,
                      rotulo: 'Mediana das semanas',
                      traco: 'tracejado' as const,
                    },
                  ],
                }
              : {})}
          />
          {nota && (
            <p className="mt-2 text-sm text-texto-2" data-testid="o4-outros-tipos">
              {nota}
            </p>
          )}
          {pequena && <SeloAmostraPequena n={d.faixa.n} unidade={d.base.unidade} />}
          {faixa?.status === 'insuficiente' && !valor && (
            <AmostraInsuficiente
              n={faixa.n}
              unidade={d.base.unidade}
              codigo="O4"
              oQue="Faixa e mediana"
              className="mt-3"
            />
          )}
          <LeiaJunto id="o4" />
        </>
      )}
    </CartaoMetrica>
  )
}
