import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CartaoMetrica, TabelaDados } from '@/components/ui'
import { fmtInteiro, fmtPct, plural } from '@/lib/formatar'
import { NOTAS_TATICO } from '../notas'
import { useRotuloProjeto } from '../useRotuloProjeto'
import { propsCartao } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const ESTILOS = {
  concluidas: { background: 'var(--serie-1)' },
  andamento: {
    background: 'repeating-linear-gradient(45deg, var(--serie-1) 0 2px, transparent 2px 5px)',
  },
  aFazer: { border: '1px solid var(--texto-2)' },
  adicionadas: {
    background:
      'repeating-linear-gradient(45deg, var(--serie-2) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, var(--serie-2) 0 2px, transparent 2px 5px)',
  },
} as const

export function CartaoT9({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T9', filtros)
  const d = q.dados
  // Ordem padrão da spec: maior crescimento de escopo (é por projeto, não por pessoa).
  const projetos = d
    ? [...d.projetos].sort((a, b) => b.crescimentoEscopoPct - a.crescimentoEscopoPct)
    : []
  const rotulo = useRotuloProjeto(filtros)
  const semInicio = d?.projetosSemInicio ?? 0
  const p0 = projetos[0]
  const leitura = p0
    ? `${fmtInteiro(projetos.length)} ${projetos.length === 1 ? 'projeto com frentes no escopo' : 'projetos com frentes no escopo'}. O projeto ${rotulo(p0)} tem ${fmtInteiro(p0.concluidas)} de ${fmtInteiro(p0.totalFrentes)} ${p0.totalFrentes === 1 ? 'frente concluída' : 'frentes concluídas'} (${fmtPct(p0.avancoPct)}). ${fmtInteiro(p0.adicionadas)} ${p0.adicionadas === 1 ? 'frente foi adicionada' : 'frentes foram adicionadas'} depois do início: ${p0.originais === 0 ? 'o projeto não tem frente original' : `o escopo cresceu ${fmtPct(p0.crescimentoEscopoPct)}`}.`
    : undefined
  const notaSemInicio =
    semInicio > 0
      ? `${fmtInteiro(semInicio)} ${semInicio === 1 ? 'projeto' : 'projetos'} sem data de início ${semInicio === 1 ? 'ficou' : 'ficaram'} fora desta conta.`
      : ''
  return (
    <CartaoMetrica
      {...propsCartao('T9', q, NOTAS_TATICO.T9)}
      baseVariante="censo"
      {...(leitura ? { leitura } : {})}
      semTabela
      {...(notaSemInicio
        ? {
            complementoVazio: (
              <p className="text-sm" data-testid="t9-nota-vazio">
                Fora da conta: {fmtInteiro(semInicio)} {semInicio === 1 ? 'projeto' : 'projetos'}{' '}
                sem data de início.
              </p>
            ),
          }
        : {})}
      className="lg:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-3">
          <p className="text-sm" data-testid="t9-nota-escopo">
            Contamos como adicionada a frente criada depois do início do projeto. O sistema não
            registra quando a frente foi ligada ao projeto; por isso a frente criada antes do início
            e ligada depois conta como original.
            {notaSemInicio && ` ${notaSemInicio}`}
          </p>
          <ul className="flex flex-wrap gap-3 text-sm" aria-label="Legenda das barras">
            <li>Concluídas: sólido</li>
            <li>Em andamento: listras finas</li>
            <li>A fazer: contorno</li>
            <li>Adicionadas após o início: hachura cruzada</li>
          </ul>
          <TabelaDados
            codigo="T9"
            unidade="projetos"
            busca
            legenda="Avanço real e escopo por projeto"
            vazio="Nenhum projeto com frentes no escopo."
            colunas={[
              { chave: 'p', titulo: 'Projeto' },
              { chave: 'f', titulo: 'Frentes' },
              { chave: 'a', titulo: 'Avanço e escopo' },
            ]}
            linhas={projetos.map((p) => ({
              p: rotulo(p),
              f: (
                <>
                  <div aria-hidden="true" className="flex h-4 w-48 gap-px overflow-hidden rounded">
                    {(['concluidas', 'andamento', 'aFazer', 'adicionadas'] as const).map((k) => {
                      const n =
                        k === 'concluidas'
                          ? p.concluidas
                          : k === 'andamento'
                            ? p.emAndamento
                            : k === 'aFazer'
                              ? p.aFazer
                              : p.adicionadas
                      return n > 0 ? <span key={k} style={{ ...ESTILOS[k], flexGrow: n }} /> : null
                    })}
                  </div>
                  <span className="sr-only">
                    {fmtInteiro(p.concluidas)} {plural(p.concluidas, 'concluída', 'concluídas')},{' '}
                    {fmtInteiro(p.emAndamento)} em andamento, {fmtInteiro(p.aFazer)} a fazer,{' '}
                    {fmtInteiro(p.adicionadas)} {plural(p.adicionadas, 'adicionada', 'adicionadas')}
                  </span>
                </>
              ),
              a: (
                <>
                  {fmtInteiro(p.concluidas)} de {fmtInteiro(p.totalFrentes)} frentes (
                  {fmtPct(p.avancoPct)}) ·{' '}
                  {p.adicionadas === 1 ? 'Frente adicionada' : 'Frentes adicionadas'} depois do
                  início: +{fmtInteiro(p.adicionadas)}{' '}
                  {p.originais === 0
                    ? '(sem frente original)'
                    : `(${fmtInteiro(p.originais)} originais; o escopo cresceu ${fmtPct(p.crescimentoEscopoPct)})`}
                </>
              ),
            }))}
          />
          <LeiaJunto id="t9" />
        </div>
      )}
    </CartaoMetrica>
  )
}
