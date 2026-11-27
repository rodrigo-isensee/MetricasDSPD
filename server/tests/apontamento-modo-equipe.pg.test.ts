import type pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  lerCardsIncompletos,
  lerCentrosPorSetor,
  lerPessoasDaEquipe,
} from '../src/modulos/apontamento/repositorio.js'
import { poolDe, S, url } from './pg/ctx.js'

// Pedido 113 (K-600 L4b) contra o PostgreSQL local, com o papel da aba (`dspd_api_apontamento`, GRANT por coluna): as duas leituras novas e o recorte por pessoa dos cards
// incompletos funcionam só com as colunas permitidas (`pessoa_ref`, `centro_custo`, vigência; `campo`, `codigo`, `rotulo`, `vigente_ate`). SÓ dados sintéticos (faixa própria, centro inventado).
const d = describe.skipIf(!url)
const CENTRO = '9999991'
const USUARIO = '9780000001'

d('113: modo equipe do Apontamento no PostgreSQL (K-600 L4b)', () => {
  let dono: pg.Pool, aba: pg.Pool
  let ref = ''
  beforeAll(async () => {
    dono = poolDe()
    aba = poolDe('dspd_api_apontamento')
    ref = (
      await dono.query<{ pessoa_ref: string }>(
        `INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'PESSOA-FICTICIA-MODO', now()) RETURNING pessoa_ref`,
        [USUARIO],
      )
    ).rows[0]!.pessoa_ref
    await dono.query(
      `INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) VALUES ($1, $2, '2031-01-01', 1)`,
      [ref, CENTRO],
    )
    await dono.query(
      `INSERT INTO ${S.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('setor_centro_custo', $1, '2031-01-01', 'Plataformas', 0)`,
      [CENTRO],
    )
  })
  afterAll(async () => {
    await dono.query(
      `DELETE FROM ${S.bm}.ref_dominio WHERE campo = 'setor_centro_custo' AND codigo = $1`,
      [CENTRO],
    )
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [ref])
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = $1`, [USUARIO])
    await Promise.all([dono, aba].map((p) => p.end()))
  })

  it('o papel da aba lê as vigências e o mapa centro -> setor, e só traz chave opaca, centro e datas', async () => {
    const v = (await lerPessoasDaEquipe(aba, S)).get(ref)
    expect(v).toEqual([
      { pessoaRef: ref, centro: String(Number(CENTRO)), de: '2031-01-01', ate: null },
    ])
    expect(JSON.stringify(v)).not.toMatch(/FICTICIA/)
    expect((await lerCentrosPorSetor(aba, S)).get(String(Number(CENTRO)))).toBe('Plataformas')
  })

  it('cards incompletos com recorte por pessoa: roda com o papel da aba, com lista, vazia e ausente', async () => {
    for (const pessoas of [[ref], [], undefined])
      await expect(
        lerCardsIncompletos(
          aba,
          S,
          '2031-01-01',
          '2031-01-31',
          undefined,
          undefined,
          undefined,
          undefined,
          pessoas,
        ),
      ).resolves.toEqual(expect.any(Array))
  })
})
