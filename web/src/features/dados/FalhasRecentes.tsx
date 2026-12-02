import type { EstadoColeta } from '@metricas-dspd/contratos'
import { Icone, TabelaDados, celula } from '@/components/ui'
import { fmtDataHora } from '@/lib/formatar'
import { ROTULO_EFEITO, ROTULO_TIPO_ERRO } from './rotulos'
import { SecaoDados } from './SecaoDados'

/** Falhas e coletas parciais dos últimos 14 dias: data, tipo de erro (só a categoria) e efeito (CA-15). */
export function FalhasRecentes({ estado }: { estado: EstadoColeta }) {
  return (
    <SecaoDados id="falhas" titulo="Falhas recentes (14 dias)">
      <TabelaDados
        unidade="falhas"
        busca
        codigo={`FALHAS-${estado.dominio}`}
        legenda="Falhas recentes (14 dias): data, tipo de erro e o que acontece com os dados"
        vazio="Nenhuma falha nos últimos 14 dias."
        colunas={[
          { chave: 'data', titulo: 'Data', ordenar: 'data' },
          { chave: 'erro', titulo: 'Tipo de erro', ordenar: 'texto' },
          { chave: 'efeito', titulo: 'O que acontece com os dados', ordenar: 'texto' },
        ]}
        linhas={estado.falhasRecentes.map((e) => ({
          data: celula(fmtDataHora(e.inicio), e.inicio),
          erro: celula(
            <span className="inline-flex items-center gap-1">
              <Icone nome={e.resultado === 'falha' ? 'alerta' : 'relogio'} />
              {e.resultado === 'falha' ? 'Falha' : 'Parcial'}
              {e.tipoErro ? `: ${ROTULO_TIPO_ERRO[e.tipoErro]}` : ''}
            </span>,
            `${e.resultado === 'falha' ? 'Falha' : 'Parcial'}${e.tipoErro ? `: ${ROTULO_TIPO_ERRO[e.tipoErro]}` : ''}`,
          ),
          efeito: ROTULO_EFEITO[e.efeito],
        }))}
      />
    </SecaoDados>
  )
}
