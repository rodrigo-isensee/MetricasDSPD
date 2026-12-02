import type { PessoaCapacidade } from '@metricas-dspd/contratos'
import { fmtPct } from '@/lib/formatar'
import { Secao, TabelaDados } from '@/components/ui'
import { celula } from '@/components/ui/ordenacao'
import { formatarHoras } from './formatarUnidade'
import { PESSOAS } from './textos'

const pct = (n: number | null) => (n === null ? PESSOAS.semDado : fmtPct(n, 1))

const [NOME, ...NUMERICAS] = PESSOAS.colunas
const CHAVES = ['nominal', 'apontadas', 'extras', 'ausencia', 'disponivel'] as const

/**
 * Tabela por pessoa no fim da Visão executiva (119 F2e, G1, F = B, G10, decisão H), no padrão das outras tabelas (E1.700):
 * 10 linhas com Expandir, ordenação por coluna, rolagem e teclado do componente comum. Decisão do dono de 2026-12-01 18:01 (a):
 * qualquer coluna ordena, como no Apontamento; a ordem de abertura é a alfabética do servidor; reordenar é escolha de
 * quem lê e traz o aviso de que a ordem não mede desempenho; sem ranking como visão principal, cor de situação, total,
 * meta nem filtro de quem não apontou.
 */
export function TabelaPessoas({
  pessoas,
  nomesReais,
}: {
  pessoas: readonly PessoaCapacidade[]
  nomesReais: boolean
}) {
  return (
    <Secao id="por-pessoa" titulo={PESSOAS.titulo}>
      <div
        className="col-span-full flex flex-col gap-2 text-sm text-texto-2"
        data-testid="tabela-pessoas"
      >
        <p>{PESSOAS.naoEControle}</p>
        <p>{PESSOAS.comoLer}</p>
        {nomesReais && <p data-testid="aviso-nomes-reais">{PESSOAS.nomesReais}</p>}
        <TabelaDados
          codigo="CAP-PESSOAS"
          comPessoa
          busca
          limite={10}
          unidade="pessoas"
          legenda={PESSOAS.legenda}
          ordemPadrao="em ordem alfabética"
          vazio="Nenhuma pessoa neste período."
          amostraInsuficiente={(i) => pessoas[i]?.totais.amostraPequena === true}
          colunas={[
            { chave: 'nome', titulo: NOME, ordenar: 'texto' },
            ...CHAVES.map((chave, i) => ({
              chave,
              titulo: NUMERICAS[i] as string,
              alinhar: 'direita' as const,
              ordenar: 'numero' as const,
            })),
            {
              chave: 'disp',
              titulo: NUMERICAS[5],
              alinhar: 'direita',
              ordenar: 'numero',
            },
            { chave: 'cob', titulo: NUMERICAS[6], alinhar: 'direita', ordenar: 'numero' },
          ]}
          linhas={pessoas.map(({ nome, totais: t }) => ({
            nome: celula(
              <>
                {nome}
                {t.amostraPequena && (
                  <span className="block text-xs font-normal text-texto-2">
                    {PESSOAS.amostra(t.diasNominais)}
                  </span>
                )}
              </>,
              nome,
            ),
            nominal: celula(formatarHoras(t.nominal), t.nominal),
            apontadas: celula(formatarHoras(t.apontadas), t.apontadas),
            extras: celula(formatarHoras(t.extras), t.extras),
            ausencia: celula(formatarHoras(t.ausencia), t.ausencia),
            disponivel: celula(formatarHoras(t.disponivel), t.disponivel),
            disp: celula(pct(t.disponibilidadePct), t.disponibilidadePct),
            cob: celula(pct(t.coberturaPct), t.coberturaPct),
          }))}
        />
      </div>
    </Secao>
  )
}
