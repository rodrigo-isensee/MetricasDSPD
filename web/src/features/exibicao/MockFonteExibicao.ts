import {
  MARCACAO_PADRAO,
  corpoMarcacaoExibicaoSchema,
  lerMarcacaoExibicao,
  type CorpoMarcacaoExibicao,
  type MarcacaoExibicao,
} from '@metricas-dspd/contratos'
import { ErroApi } from '@/data/http/ErroApi'
import type { FonteExibicao } from './fonte'

/**
 * Marcação em memória (testes, E2E, `VITE_FONTE=mock`; ADR 0030): serve até o `GET /exibicao` existir.
 * Fica fora do `index.ts` para o build `api` não carregar o mock. Sem marcação dada, devolve o padrão.
 * `gravar` imita o `PUT /exibicao`: corpo estrito (400), revisão velha (409) e revisão + 1 ao gravar.
 */
export class MockFonteExibicao implements FonteExibicao {
  readonly tipo = 'mock' as const
  private marcacao: MarcacaoExibicao
  constructor(marcacao: MarcacaoExibicao = MARCACAO_PADRAO) {
    this.marcacao = marcacao
  }
  obter(): Promise<MarcacaoExibicao> {
    return Promise.resolve(this.marcacao)
  }
  gravar(corpo: CorpoMarcacaoExibicao): Promise<MarcacaoExibicao> {
    const lido = corpoMarcacaoExibicaoSchema.safeParse(corpo)
    if (!lido.success) return Promise.reject(new ErroApi(400, 'CORPO_INVALIDO'))
    if (lido.data.revisao !== this.marcacao.revisao)
      return Promise.reject(new ErroApi(409, 'REVISAO_DESATUALIZADA'))
    this.marcacao = lerMarcacaoExibicao({
      versao: 2,
      revisao: this.marcacao.revisao + 1,
      paineis: lido.data.paineis,
      atualizadoEm: new Date().toISOString(),
    })
    return Promise.resolve(this.marcacao)
  }
}
