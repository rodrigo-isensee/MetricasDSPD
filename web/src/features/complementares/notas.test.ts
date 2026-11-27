import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../../content/catalogo-metricas'
import { fraseDoMotivo } from '../../lib/fraseDoMotivo'
import { MOTIVO_O26_HISTORICO_RESPONSAVEIS } from '@metricas-dspd/contratos'
import { NOTAS_COMPLEMENTARES } from './notas'
import { PALAVRAS_PROIBIDAS_O26 } from './palavrasProibidasO26'

describe('notas complementares', () => {
  it('nenhum texto termina em ".." (ponto duplicado)', () => {
    const textos = Object.entries(NOTAS_COMPLEMENTARES).flatMap(([id, nota]) =>
      Object.values(nota).map((t) => ({ id, t: String(t) })),
    )
    expect(textos.filter(({ t }) => t.trimEnd().endsWith('..'))).toEqual([])
  })

  it('S9 avisa que o motivo da pendência não é preenchido no Acelerato', () => {
    expect(NOTAS_COMPLEMENTARES.S9.cuidados).toContain(
      'O motivo da pendência não está sendo preenchido no Acelerato; por isso aparece como Não classificado.',
    )
  })

  it('T15 não promete um time só: o "O que é" fala do recorte do filtro de time', () => {
    expect(NOTAS_COMPLEMENTARES.T15.oQueE).toBe(
      'Quantos dias úteis dura uma sprint, do começo ao fim, nas sprints do recorte do filtro de time.',
    )
    expect(NOTAS_COMPLEMENTARES.T15.oQueE).not.toContain('time escolhido')
  })

  // K-583: o O26 fala da demanda que troca de mãos, nunca de responsável, pessoa ou quem.
  it('o O26 não fala de responsável, pessoa nem "quem" no catálogo e nas notas', () => {
    const proibido = PALAVRAS_PROIBIDAS_O26
    const entrada = CATALOGO.find((e) => e.id === 'O26')
    expect(entrada).toBeDefined()
    const textos = [
      ...Object.values(entrada ?? {}).map(String),
      ...Object.values(NOTAS_COMPLEMENTARES.O26).map(String),
      fraseDoMotivo(MOTIVO_O26_HISTORICO_RESPONSAVEIS),
    ]
    expect(textos.length).toBeGreaterThan(5)
    expect(textos.filter((t) => proibido.test(t))).toEqual([])
  })
})
