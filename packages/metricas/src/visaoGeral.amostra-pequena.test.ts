import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso } from './core/calendario'
import {
  ALVOS_PADRAO,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './acelerato'
import { criarContextoBM } from './businessmap'
import { HOJE_TESTE, umaBase } from './businessmap/testing'
import { calcularVisaoGeral } from './visaoGeral'

const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)

/** Chamado P1 fechado: abre 14/09 09:00, restaura 15/09 17:00 (15 h úteis, alvo de 4 h). */
function chamadoP1(i: number): { c: Chamado; e: EtapaChamado[] } {
  const id = `P${i}`
  const c: Chamado = {
    chamado_id: id,
    organizacao: 'DSPD Sustentação',
    tipo_fila: 'DSPD - SSSC',
    equipe: 'SSSC TOTVS',
    natureza: 'incidente',
    categoria_sistema: 'Protheus - Financeiro',
    excluido: false,
    status: 'Concluído',
    impacto: 'Alto',
    urgencia: 'Alta',
    prioridade: 'P1',
    prioridade_ajustada_manualmente: false,
    justificativa_ajuste: null,
    aberto_em: t('2026-09-14T09:00-03:00'),
    primeiro_atendimento_em: t('2026-09-14T10:00-03:00'),
    restaurado_em: t('2026-09-15T17:00-03:00'),
    data_finalizado: t('2026-09-15T17:00-03:00'),
    status_sla_r: 'REALIZADO_APOS_VENCIMENTO',
    status_sla_pa: 'NO_PRAZO',
    motivo_escalacao: null,
    motivo_pendencia_atual: null,
    previsao_retorno: null,
    motivo_encerramento: 'Resolução definitiva',
    avaliacao_problema: null,
    excecao_sla_registro_posterior: false,
    incidente_critico_coordenado: false,
    nivel_resolucao: 'N1',
  }
  const etapa = (nome: EtapaChamado['etapa'], a: string, z: string | null): EtapaChamado => ({
    chamado_id: id,
    etapa: nome,
    entrada: t(a),
    saida: z ? t(z) : null,
    motivo_pendencia: null,
  })
  return {
    c,
    e: [
      etapa('Em atendimento N1', '2026-09-14T09:00-03:00', '2026-09-15T17:00-03:00'),
      etapa('Encerrado', '2026-09-15T17:00-03:00', null),
    ],
  }
}

describe('113 K-663 (5a): alertas contam as classes de 1 a 19 itens, com o marcador de amostra pequena', () => {
  const calcular = (n: number) => {
    const xs = Array.from({ length: n }, (_, i) => chamadoP1(i))
    const baseAC: BaseAC = {
      chamados: xs.map((x) => x.c),
      etapas: xs.flatMap((x) => x.e),
      config: { alvos: ALVOS_PADRAO, criterios: [] },
    }
    return calcularVisaoGeral(
      criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO),
      criarContextoAC(baseAC, HOJE_TESTE, CALENDARIO_PADRAO),
    )
  }

  it('19 chamados: a classe entra no valor e no de, com amostraPequena true', () => {
    const r = calcular(19)
    expect(r.alertas.find((a) => a.codigo === 'S1_MEDIANA_ACIMA_ALVO')).toMatchObject({
      valor: 1,
      de: 1,
      amostraPequena: true,
    })
    expect(r.alertas.find((a) => a.codigo === 'S2_ABAIXO_90')).toMatchObject({
      valor: 1,
      de: 1,
      amostraPequena: true,
    })
  })

  it('0 chamados: a classe fica fora e não há alerta', () => {
    const r = calcular(0)
    expect(r.alertas.some((a) => a.codigo === 'S1_MEDIANA_ACIMA_ALVO')).toBe(false)
    expect(r.alertas.some((a) => a.codigo === 'S2_ABAIXO_90')).toBe(false)
  })

  it('20 chamados: conta sem aviso (a chave amostraPequena não existe)', () => {
    const r = calcular(20)
    const s1 = r.alertas.find((a) => a.codigo === 'S1_MEDIANA_ACIMA_ALVO')
    expect(s1).toMatchObject({ valor: 1, de: 1 })
    expect(s1).not.toHaveProperty('amostraPequena')
    expect(r.alertas.find((a) => a.codigo === 'S2_ABAIXO_90')).not.toHaveProperty('amostraPequena')
  })

  it('o indicador do nível segue a regra de 20 (não muda com a amostra pequena)', () => {
    const sust = calcular(19).niveis.find((n) => n.nivel === 'sustentacao')
    expect(sust?.indicadores.find((i) => i.codigo === 'S1')).toMatchObject({ valor: 0, de: 0 })
  })
})
