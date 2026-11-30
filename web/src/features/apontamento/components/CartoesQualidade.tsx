import { Barras } from '@/components/charts'
import {
  AmostraInsuficiente,
  Botao,
  celula,
  CelulaInsuficiente,
  TabelaDados,
} from '@/components/ui'
import { fmtInteiro, fmtNumero } from '@/lib/formatar'
import { useDadosAba, useRotulos, useTotaisPorPessoa } from '../dados'
import { fmtApontamentos } from '../formatar'
import { ordenarPorTotal } from '../ordem'
import { CARTOES, COMPLETO, EXECUCAO_TECNICA, FLAGS } from '../textos'
import type { PctComPiso, QualidadePorFlag, RespostaApontamento } from '../types'
import { CartaoApontamento } from './CartaoApontamento'
import { AvisoOrdemEscolhida } from './AvisoOrdemEscolhida'
import { NotaNaoIdentificada } from './NotaNaoIdentificada'
import { NotaNomesOcultos } from './NotaNomesOcultos'
import { NotaOutraArea } from './NotaOutraArea'

/** Contagem sempre; percentual só quando a biblioteca o publicou (piso de 20, o3). */
function ContagemEPct({ ap, pct }: { ap: number; pct: PctComPiso }) {
  return pct.status === 'ok' ? (
    <span>
      {fmtInteiro(ap)} ({fmtNumero(pct.pct, 0)}%)
    </span>
  ) : (
    <span>
      {fmtInteiro(ap)} <CelulaInsuficiente />
    </span>
  )
}

/** Execução técnica à parte (D2): contagem e participação em horas lidas de `distribuicao.porSubgrupo`; nada é calculado aqui. */
function NotaExecucaoTecnica({ r }: { r: RespostaApontamento }) {
  const { definirLista } = useDadosAba()
  const l = r.distribuicao.porSubgrupo.find((x) => x.id === 'execucao-tecnica')
  if (!l) return null
  const contagem = EXECUCAO_TECNICA.contagem(
    l.apontamentos,
    fmtInteiro(l.apontamentos),
    l.participacao.status === 'ok' ? fmtNumero(l.participacao.pct, 0) : null,
  )
  return (
    <section
      aria-labelledby="nota-execucao-tecnica-titulo"
      data-testid="nota-execucao-tecnica"
      className="flex flex-col gap-1 rounded border border-dashed border-borda-controle p-2 text-sm"
    >
      <h4 id="nota-execucao-tecnica-titulo" className="font-medium">
        {EXECUCAO_TECNICA.titulo}
      </h4>
      <p>{contagem}</p>
      <p className="text-texto-2">{EXECUCAO_TECNICA.explicacao}</p>
      <div>
        <Botao className="text-xs" onClick={() => definirLista('subgrupo', ['execucao-tecnica'])}>
          {EXECUCAO_TECNICA.atalho}
        </Botao>
      </div>
    </section>
  )
}

/** Completo: "k de n com iniciativa (pct)"; sem nenhum apontamento com iniciativa, o texto próprio (nunca "0 de 0"). */
function CompletoComIniciativa({ completos }: { completos: PctComPiso & { k: number } }) {
  if (completos.n === 0) return <span>{COMPLETO.nenhum}</span>
  const base = `${fmtInteiro(completos.k)} de ${fmtInteiro(completos.n)} ${COMPLETO.comIniciativa}`
  return completos.status === 'ok' ? (
    <span>
      {base} ({fmtNumero(completos.pct, 0)}%)
    </span>
  ) : (
    <span>
      {base} <CelulaInsuficiente />
    </span>
  )
}

/** Fora das barras e da tabela de problemas: linha à parte, lida de `porFlag`, sobre todos os apontamentos do recorte. */
function LinhaSemIniciativa({ f }: { f: QualidadePorFlag }) {
  return (
    <p data-testid="linha-sem-iniciativa" className="text-sm">
      {COMPLETO.semIniciativaRotulo}: {fmtInteiro(f.apontamentos)} de {fmtApontamentos(f.pct.n)}{' '}
      {f.pct.status === 'ok' ? `(${fmtNumero(f.pct.pct, 0)}%)` : <CelulaInsuficiente />}
    </p>
  )
}

function QualidadeGeral({ r }: { r: RespostaApontamento }) {
  const { qualidade } = r
  const { completos } = qualidade.geral
  const semIniciativa = qualidade.geral.porFlag.find((f) => f.flag === 'sem-iniciativa')
  const porFlag = qualidade.geral.porFlag.filter((f) => f.flag !== 'sem-iniciativa')
  // O gráfico mostra só os problemas; "Completo" fica na leitura, na tabela e no selo de amostra.
  const categorias = porFlag.map((f) => ({ rotulo: FLAGS[f.flag], valores: { n: f.apontamentos } }))
  const semProblema = categorias.every((c) => c.valores.n === 0)
  return (
    <div className="flex flex-col gap-3">
      {completos.status === 'insuficiente' && completos.n > 0 && (
        <AmostraInsuficiente
          n={completos.n}
          unidade={COMPLETO.base}
          codigo="AP-QUALIDADE"
          oQue="Os percentuais de qualidade"
        />
      )}
      <p data-testid="qualidade-mais-de-um-problema" className="text-sm text-texto-2">
        {COMPLETO.maisDeUmProblema}
      </p>
      {semProblema ? (
        <p data-testid="qualidade-sem-problema" className="text-sm">
          {COMPLETO.semProblema}
        </p>
      ) : (
        <Barras
          orientacao="horizontal"
          descricao="Apontamentos por problema de qualidade (um apontamento pode ter mais de um)"
          unidade="apontamentos"
          larguraRotulos={190}
          semLegenda
          categorias={categorias}
          series={[{ chave: 'n', rotulo: 'Apontamentos', cor: 2, papel: 'alerta' }]}
        />
      )}
      <TabelaDados
        codigo="AP-QUALIDADE-detalhe"
        legenda="Qualidade geral: um apontamento pode ter mais de um problema, por isso a soma dos percentuais pode passar de 100%"
        colunas={[
          { chave: 'f', titulo: 'Situação' },
          { chave: 'a', titulo: 'Apontamentos (parte)', alinhar: 'direita' },
        ]}
        linhas={[
          { f: COMPLETO.rotulo, a: <CompletoComIniciativa completos={completos} /> },
          ...porFlag.map((f) => ({
            f: FLAGS[f.flag],
            a: <ContagemEPct ap={f.apontamentos} pct={f.pct} />,
          })),
        ]}
      />
      {semIniciativa && <LinhaSemIniciativa f={semIniciativa} />}
      <NotaExecucaoTecnica r={r} />
    </div>
  )
}

export function CartaoQualidadeGeral() {
  const { resposta } = useDadosAba()
  const g = resposta?.qualidade.geral
  const leitura = g
    ? g.completos.n === 0
      ? COMPLETO.nenhum
      : g.completos.status === 'ok'
        ? `${fmtNumero(g.completos.pct, 0)}% dos apontamentos de card com iniciativa estão completos (${fmtInteiro(g.completos.k)} de ${fmtInteiro(g.completos.n)}).`
        : `Dos apontamentos de card com iniciativa, ${fmtInteiro(g.completos.k)} de ${fmtApontamentos(g.completos.n)} estão completos; o percentual aparece com 20 apontamentos com iniciativa ou mais.`
    : undefined
  return (
    <CartaoApontamento
      codigo="AP-QUALIDADE"
      titulo="Qualidade geral"
      texto={CARTOES.qualidadeGeral}
      leitura={leitura}
      base={g ? { n: g.completos.n, unidade: COMPLETO.base } : undefined}
      baseInsuficiente={g?.completos.status === 'insuficiente'}
      criterios={(resposta?.criterios ?? []).filter(
        (c) => c.id.startsWith('dicionario') || c.id.startsWith('qualidade'),
      )}
      familiaCriterio="dicionario"
      className="lg:col-span-6"
    >
      {(r) => <QualidadeGeral r={r} />}
    </CartaoApontamento>
  )
}

const celulaFlag = (porFlag: QualidadePorFlag[], flag: QualidadePorFlag['flag']) => {
  const f = porFlag.find((x) => x.flag === flag)
  return f ? celula(<ContagemEPct ap={f.apontamentos} pct={f.pct} />, f.apontamentos) : '—'
}

function QualidadePessoa({ r }: { r: RespostaApontamento }) {
  const { ordem } = useDadosAba()
  const rotulos = useRotulos(r)
  const total = useTotaisPorPessoa(r)
  const linhas = ordenarPorTotal(r.qualidade.porPessoa, ordem, (l) => total(l.pessoaRef))
  const flags = r.qualidade.geral.porFlag.map((f) => f.flag)
  return (
    <div className="flex flex-col gap-2">
      <AvisoOrdemEscolhida />
      <TabelaDados
        codigo="AP-QUALIDADE-PESSOA-detalhe"
        comPessoa
        avisoOrdemFora={ordem === 'total'}
        legenda="Qualidade por pessoa: contagem por problema; o percentual só aparece com 20 apontamentos ou mais"
        colunas={[
          { chave: 'p', titulo: 'Pessoa', ordenar: 'texto' },
          { chave: 'a', titulo: 'Apontamentos', alinhar: 'direita', ordenar: 'numero' },
          { chave: 'c', titulo: COMPLETO.rotulo, alinhar: 'direita', ordenar: 'numero' },
          ...flags.map((f) => ({
            chave: f,
            titulo: FLAGS[f],
            alinhar: 'direita' as const,
            ordenar: 'numero' as const,
          })),
        ]}
        linhas={linhas.map((l) => ({
          p: rotulos.de(l.pessoaRef),
          a: celula(fmtInteiro(l.apontamentos), l.apontamentos),
          c: celula(
            l.completos.status === 'ok' ? (
              <span>
                {fmtInteiro(l.completos.k)} ({fmtNumero(l.completos.pct, 0)}%)
              </span>
            ) : (
              <span>
                {fmtInteiro(l.completos.k)} <CelulaInsuficiente />
              </span>
            ),
            l.completos.k,
          ),
          ...Object.fromEntries(flags.map((f) => [f, celulaFlag(l.porFlag, f)])),
        }))}
      />
      <NotaNomesOcultos r={r} />
      <NotaNaoIdentificada r={r} />
      <NotaOutraArea linhas={linhas} />
    </div>
  )
}

export function CartaoQualidadePessoa() {
  const { resposta } = useDadosAba()
  return (
    <CartaoApontamento
      codigo="AP-QUALIDADE-PESSOA"
      titulo="Qualidade por pessoa"
      texto={CARTOES.qualidadePessoa}
      semTabela
      criterios={(resposta?.criterios ?? []).filter((c) => c.id.startsWith('qualidade'))}
      familiaCriterio="dicionario"
      className="lg:col-span-12"
    >
      {(r) => <QualidadePessoa r={r} />}
    </CartaoApontamento>
  )
}
