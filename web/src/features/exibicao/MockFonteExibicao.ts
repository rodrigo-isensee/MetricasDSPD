import { MARCACAO_PADRAO, type MarcacaoExibicao } from '@metricas-dspd/contratos'
import type { FonteExibicao } from './fonte'

/**
 * Marcação em memória (testes, E2E, `VITE_FONTE=mock`; ADR 0030): serve até o `GET /exibicao` existir.
 * Fica fora do `index.ts` para o build `api` não carregar o mock. Sem marcação dada, devolve o padrão.
 */
export class MockFonteExibicao implements FonteExibicao {
  readonly tipo = 'mock' as const
  private readonly marcacao: MarcacaoExibicao
  constructor(marcacao: MarcacaoExibicao = MARCACAO_PADRAO) {
    this.marcacao = marcacao
  }
  obter(): Promise<MarcacaoExibicao> {
    return Promise.resolve(this.marcacao)
  }
}
