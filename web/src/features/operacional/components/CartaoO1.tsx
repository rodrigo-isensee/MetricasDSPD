import { TEXTO_HORAS_SEM_FONTE, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, SerieLinhas, type SerieBarra } from '@/components/charts'
import { AvisoInformativo, CartaoMetrica, NumeroGrande, SeloAmostraPequena } from '@/components/ui'
import { useMetrica } from '@/data'
import { fmtData, fmtDataCurta, fmtInteiro, fmtPct, plural } from '@/lib/formatar'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { NOTAS_OPERACIONAL } from '../notas'
import { propsCartao } from '@/features/painel/propsCartao'

type Barra = { livres: number; bloqueados?: number }
/** Sem bloqueio coletado (null) a barra mostra só o total em progresso: null nunca vira 0. */
const valoresBarra = (itens: number, bloqueados: number | null): Barra =>
  bloqueados === null ? { livres: itens } : { livres: itens - bloqueados, bloqueados }
/** B7: com bloqueio coletado a barra separa "sem bloqueio" de "Bloqueados"; sem ele (null) mostra só o total, que não é "sem bloqueio". */
const seriesBarra = (semBloqueio: boolean): SerieBarra[] =>
  semBloqueio
    ? [{ chave: 'livres', rotulo: 'Itens em andamento', papel: 'neutra' as const }]
    : [
        { chave: 'livres', rotulo: 'Em andamento, sem bloqueio', papel: 'neutra' as const },
        { chave: 'bloqueados', rotulo: 'Bloqueados', papel: 'alerta' as const },
      ]

/** Padrão da UX 113 (critério 2): a frase diz "k dos últimos n dias úteis" com os mesmos k e n da linha de baixo; um dia só não vira "em 1 dos 1". */
const fraseDias = ({ k, n }: { k: number; n: number }): string =>
  n === 1
    ? `No último dia útil o WIP ficou ${k === 1 ? 'dentro' : 'acima'} do limite.`
    : `O WIP ficou dentro do limite em ${fmtInteiro(k)} dos últimos ${fmtInteiro(n)} dias úteis.`

/** "Alfa", "Alfa e Beta", "Alfa, Beta e Gama". */
const listaComE = (itens: readonly string[]): string =>
  itens.length < 2
    ? (itens[0] ?? '')
    : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`

/** O1: WIP e limite. A quebra por coluna só existe com uma equipe (porColuna != null); mostra o tempo acima do limite só quando há limite. */
export function CartaoO1({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetrica('O1', filtros)
  const d = q.dados
  const h = d?.hoje
  // O contrato ainda aceita bloqueados null (nunca 0); a API real já o calcula (pedido 075, 6b).
  const semBloqueio = !!d && d.hoje.bloqueados === null
  // Hoje com número e alguma coluna com null: a barra daquela coluna sai sem a série Bloqueados; avisa em vez de calar.
  const colunaSemBloqueio =
    !semBloqueio && !!d && (d.porColuna ?? d.porTipoColuna).some((c) => c.bloqueados === null)
  const temLimite = !!h && h.limite > 0
  // Regra 4a: com 1 a 19 dias o veredito vem no irmão, lido por si; a tela o mostra com o selo e o n.
  const pequena = d?.statusMeta === 'sem-referencia' ? d.statusMetaAmostraPequena : undefined
  // K-751 (P-K621-1 = 1a): times com menos pessoas que o piso ficam sem limite calculado; o contrato traz só nomes de time e o piso.
  // K-754 (A2 = a): time com a fonte de horas vazia não tem número de pessoas conhecido; o aviso dele tem precedência sobre o do piso.
  const semHoras = d?.semFonteHoras?.times ?? []
  const timesPiso = (d?.avisoPisoTime?.times ?? []).filter((t) => !semHoras.includes(t))
  const avisoPiso =
    d?.avisoPisoTime && timesPiso.length > 0 ? { ...d.avisoPisoTime, times: timesPiso } : null
  // Com uma equipe (quebra por coluna) a frase fala dela; sem filtro, do recorte.
  // Com o aviso do piso, a leitura usa o mesmo vocabulário dele ("sem limite de itens em progresso").
  const SEM_LIMITE =
    semHoras.length > 0 && !avisoPiso
      ? 'Limite não calculado: as horas não chegaram'
      : avisoPiso
        ? d?.porColuna
          ? 'Sem limite de itens em progresso para esta equipe'
          : 'Sem limite de itens em progresso para as equipes do recorte'
        : d?.porColuna
          ? 'Sem limite definido para esta equipe'
          : 'Sem limite definido para todas as equipes do recorte'
  const leitura =
    d && h
      ? `Hoje há ${fmtInteiro(h.total)} ${plural(h.total, 'item', 'itens')} em progresso${temLimite ? ` para um limite de ${fmtInteiro(h.limite)} (${fmtInteiro(h.acimaDoLimite)} acima)` : ''}, ${h.bloqueados === null ? 'bloqueados: sem dado real' : `${fmtInteiro(h.bloqueados)} deles bloqueados`}.${temLimite ? ` ${fraseDias(d.diasDentroDoLimite)}` : ` ${SEM_LIMITE}.`}`
      : undefined
  return (
    <CartaoMetrica
      {...propsCartao('O1', q, NOTAS_OPERACIONAL.O1)}
      {...(leitura ? { leitura } : {})}
      {...(d ? { statusMeta: pequena?.valor ?? d.statusMeta } : {})}
      notasDoCartao={d?.notas}
      className="lg:col-span-6"
    >
      {d && h && (
        <div className="flex flex-col gap-4">
          <NumeroGrande
            data-testid="o1-wip-hoje"
            valor={fmtInteiro(h.total)}
            rotulo={
              temLimite
                ? `${plural(h.total, 'item', 'itens')} em progresso hoje (limite ${fmtInteiro(h.limite)})`
                : `${plural(h.total, 'item', 'itens')} em progresso hoje`
            }
            textoCompleto={`WIP de hoje: ${fmtInteiro(h.total)} ${plural(h.total, 'item', 'itens')} em progresso${temLimite ? `, limite ${fmtInteiro(h.limite)}` : ''}`}
          />
          {semHoras.length > 0 && (
            <AvisoInformativo testid="o1-aviso-sem-horas">
              <p>{TEXTO_HORAS_SEM_FONTE}</p>
              <ul className="flex flex-col gap-0.5">
                {semHoras.map((t) => (
                  <li key={t} data-testid={`o1-sem-horas-${t}`}>
                    {t}: limite Não calculado
                  </li>
                ))}
              </ul>
            </AvisoInformativo>
          )}
          {avisoPiso && (
            <p className="text-sm text-texto-2" data-testid="o1-aviso-piso">
              {`Sem limite de itens em progresso para ${plural(avisoPiso.times.length, 'a equipe', 'as equipes')} ${listaComE(avisoPiso.times)}: o limite é calculado pelo tamanho da equipe e só vale a partir de ${fmtInteiro(avisoPiso.piso)} ${plural(avisoPiso.piso, 'pessoa', 'pessoas')}.`}
            </p>
          )}
          {temLimite && (
            <p className="text-sm text-texto-2" data-testid="o1-dias-dentro">
              {`Dias dentro do limite: ${fmtInteiro(d.diasDentroDoLimite.k)} de ${fmtInteiro(d.diasDentroDoLimite.n)} ${plural(d.diasDentroDoLimite.n, 'dia útil', 'dias úteis')}`}
              {d.diasDentroDoLimite.pct !== undefined
                ? ` (${fmtPct(d.diasDentroDoLimite.pct, 0)})`
                : ' (sem percentual: poucos dias úteis)'}
            </p>
          )}
          {temLimite && pequena && <SeloAmostraPequena n={pequena.n} unidade="dias úteis" />}
          <SerieLinhas
            descricao="Itens em andamento por dia útil, com o limite"
            unidade="itens"
            formatarX={(x) => fmtDataCurta(x)}
            pontos={d.serie.map((p) => ({
              x: p.data,
              valores: temLimite ? { wip: p.wip, limite: p.limite } : { wip: p.wip },
            }))}
            series={[
              { chave: 'wip', rotulo: 'Itens em andamento', cor: 1, traco: 'solido' },
              ...(temLimite
                ? [
                    {
                      chave: 'limite',
                      rotulo: 'Limite',
                      cor: 7 as const,
                      traco: 'tracejado' as const,
                    },
                  ]
                : []),
            ]}
            faixas={
              temLimite
                ? [
                    {
                      de: 'limite',
                      ate: 'wip',
                      rotulo: 'Itens acima do limite',
                      cor: 2 as const,
                      padrao: 'hachura' as const,
                      somenteAcima: true,
                    },
                  ]
                : []
            }
            marcacoes={d.criterios.serie}
          />
          {d.porColuna ? (
            <Barras
              descricao={
                semBloqueio
                  ? 'Itens em andamento por coluna do fluxo'
                  : 'Itens em andamento por coluna do fluxo; os bloqueados também contam como em andamento'
              }
              orientacao="horizontal"
              modo="empilhado"
              somaTotal
              unidade="itens"
              larguraRotulos={190}
              categorias={d.porColuna.map((c) => ({
                rotulo: `${c.tipoColuna === 'fila' ? 'Fila · ' : ''}${c.coluna} (limite ${c.limite === null ? 'não definido' : fmtInteiro(c.limite)})`,
                valores: valoresBarra(c.itens, c.bloqueados),
              }))}
              series={seriesBarra(semBloqueio)}
            />
          ) : (
            <div>
              <p className="mb-2 text-sm text-texto-2" data-testid="o1-selecione-equipe">
                Selecione uma equipe para ver por coluna.
                {temLimite && d.equipesConsideradas > 1
                  ? ` Limite somado de ${fmtInteiro(d.equipesConsideradas)} equipes.`
                  : ''}
              </p>
              <Barras
                descricao={
                  semBloqueio
                    ? 'Itens em andamento em Fila e em Execução'
                    : 'Itens em andamento em Fila e em Execução; os bloqueados também contam como em andamento'
                }
                orientacao="horizontal"
                modo="empilhado"
                somaTotal
                unidade="itens"
                altura={140}
                categorias={d.porTipoColuna.map((c) => ({
                  rotulo: c.tipoColuna === 'fila' ? 'Fila' : 'Execução',
                  valores: valoresBarra(c.itens, c.bloqueados),
                }))}
                series={seriesBarra(semBloqueio)}
              />
            </div>
          )}
          {semBloqueio && (
            <p className="text-sm text-texto-2" data-testid="o1-bloqueados-sem-dado">
              Bloqueados: sem dado real. O total em andamento e o limite seguem valendo.
            </p>
          )}
          {colunaSemBloqueio && (
            <p className="text-sm text-texto-2" data-testid="o1-coluna-sem-bloqueio">
              Há colunas sem dado real de bloqueio: nelas a barra mostra só o que está em progresso.
            </p>
          )}
          {temLimite && (
            <p className="text-sm text-texto-2">
              Dias acima do limite no período:{' '}
              {fmtInteiro(d.serie.filter((p) => p.acimaDoLimite).length)} (
              {d.base.janela
                ? `${fmtData(d.base.janela.inicio)} a ${fmtData(d.base.janela.fim)}`
                : ''}
              ).
            </p>
          )}
        </div>
      )}
      <LeiaJunto id="o1" />
    </CartaoMetrica>
  )
}
