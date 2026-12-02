import type { InvestimentoCapacidade } from '@metricas-dspd/contratos'
import { BuscaNaTabela } from '@/components/ui/BuscaNaTabela'
import { RegiaoRolavel, Secao } from '@/components/ui'
import { fmtHoras } from '@/features/apontamento/formatar'
import { LinhaSemAcerto, useBuscaLista } from './buscaLista'
import { COR_CATEGORIA, GOVERNANCA as T, LINHA_SECAO, ROTULO_CATEGORIA } from './textos'

const horas = (segundos: number | null) => (segundos === null ? T.traco : fmtHoras(segundos))

type Prova = NonNullable<NonNullable<InvestimentoCapacidade['governanca']>['provaReal']>

/** Bolinha de cor da categoria (apoio visual; o nome vem sempre em texto ao lado). */
function Bolinha({ cor }: { cor: string }) {
  return (
    <i
      aria-hidden="true"
      className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px]"
      style={{ background: cor }}
    />
  )
}

/** Prova real (GV-F2): só comparação, fora de qualquer soma; a marca "menos de X h" (X vem de limiteSegundos) é texto. Sem `provaReal` ou sem projetos, nada aparece. */
function ProvaReal({ prova }: { prova: Prova }) {
  const P = T.prova
  const limite = fmtHoras(prova.limiteSegundos, 0)
  // Decisão do dono: mais de 5 linhas, busca em todas as colunas pelo texto mostrado.
  const { idTabela, termo, setTermo, comBusca, filtrados, buscando } = useBuscaLista(
    prova.projetos,
    (p) =>
      [
        p.titulo ?? P.projeto(p.cardId),
        fmtHoras(p.segundosMes),
        fmtHoras(p.segundosAcumulados),
        p.abaixoDoLimite ? P.abaixo(limite) : P.naoAbaixo(limite),
      ].join(' '),
  )
  const projetos = filtrados
  return (
    <section className="flex flex-col gap-2" data-testid="prova-real" aria-label={P.rotulo}>
      <h3 className="text-sm font-semibold">{P.rotulo}</h3>
      {comBusca && (
        <BuscaNaTabela
          valor={termo}
          aoMudar={setTermo}
          idTabela={idTabela}
          legenda={P.rotulo}
          encontradas={projetos.length}
          total={prova.projetos.length}
        />
      )}
      <table id={idTabela} className="w-full text-sm" aria-label={P.tabela}>
        <thead>
          <tr>
            {P.colunas.map((h) => (
              <th key={h} scope="col" className="text-left font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {buscando && projetos.length === 0 && (
            <LinhaSemAcerto
              colSpan={P.colunas.length}
              termo={termo}
              total={prova.projetos.length}
            />
          )}
          {projetos.map((p) => (
            <tr key={p.cardId} data-testid="linha-prova-real">
              <th scope="row" className="text-left font-normal">
                {p.titulo ?? P.projeto(p.cardId)}
              </th>
              <td>{fmtHoras(p.segundosMes)}</td>
              <td>{fmtHoras(p.segundosAcumulados)}</td>
              <td>{p.abaixoDoLimite ? P.abaixo(limite) : P.naoAbaixo(limite)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-texto-2">{P.nota}</p>
    </section>
  )
}

/** Bloco Governança × finalidade: valores prontos do DTO; a coluna do Unidesk nunca mostra número; a Sustentação vem do DTO como as demais categorias (v2, K-919). */
export function Governanca({ governanca }: { governanca: InvestimentoCapacidade['governanca'] }) {
  // O contrato traz projetoPpm só nas finalidades: o null decide o traço e a ordem.
  // Ordem: finalidades (com projeto) e depois as demais, na ordem do DTO (a Sustentação vem do DTO).
  const linhas = governanca?.linhas ?? []
  const finalidades = linhas.filter((l) => l.projetoPpm !== null)
  const demais = linhas.filter((l) => l.projetoPpm === null)
  const linhaDaCategoria = (l: (typeof linhas)[number]) => (
    <tr key={l.categoria} data-testid="linha-governanca">
      <th scope="row" className="text-left font-normal">
        <Bolinha cor={COR_CATEGORIA[l.categoria]} />
        {ROTULO_CATEGORIA[l.categoria]}
      </th>
      <td>{l.projetoPpm !== null ? T.semDado : T.traco}</td>
      <td>{horas(l.projetoPpm)}</td>
      <td>{horas(l.categoriaPropria)}</td>
      <td>{horas(l.total)}</td>
    </tr>
  )
  return (
    <Secao id="governanca" titulo={T.titulo} pergunta={LINHA_SECAO.governanca}>
      <div className="col-span-full flex flex-col gap-3" data-testid="governanca">
        {governanca ? (
          <>
            <RegiaoRolavel rotulo={T.tabela} testid="governanca-rolagem">
              <table className="w-full text-sm" aria-label={T.tabela}>
                <thead>
                  <tr>
                    {T.colunas.map((h) => (
                      <th key={h} scope="col" className="text-left font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {finalidades.map(linhaDaCategoria)}
                  {demais.map(linhaDaCategoria)}
                  {/* O contrato não traz linha de Total: sem dado ainda, sem soma no front. */}
                  <tr data-testid="linha-governanca-total">
                    <th scope="row" className="text-left font-semibold">
                      {T.totalRotulo}
                    </th>
                    <td>{T.semDado}</td>
                    <td>{T.semDado}</td>
                    <td>{T.semDado}</td>
                    <td>{T.semDado}</td>
                  </tr>
                </tbody>
              </table>
            </RegiaoRolavel>
            {governanca.provaReal && governanca.provaReal.projetos.length > 0 && (
              <ProvaReal prova={governanca.provaReal} />
            )}
            {governanca.semProjetoSegundos > 0 && (
              <p className="text-sm text-texto-2" data-testid="governanca-sem-projeto">
                {T.semProjeto(fmtHoras(governanca.semProjetoSegundos))}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-texto-2" data-testid="governanca-sem-dado">
            {T.semDado}
          </p>
        )}
      </div>
    </Secao>
  )
}
