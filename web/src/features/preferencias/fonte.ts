import {
  CARTOES_RETIRADOS,
  CHAVE_PREFERENCIAS,
  PREFERENCIAS_PADRAO,
  cartoesDoPainel,
  preferenciasMetricasSchema,
  type CartaoId,
  type PainelComCartoes,
  type PreferenciasMetricas,
} from '@metricas-dspd/contratos'

/** Marcadores das métricas ocultas nos painéis: a pessoa os mostra (padrão) ou os esconde (K-445, U2). */
export type MarcadoresOcultas = 'mostrar' | 'esconder'

/** Chave própria: o perfil versionado do contrato (`CHAVE_PREFERENCIAS`) descarta campo que não conhece. */
export const CHAVE_MARCADORES = 'metricas-dspd:marcadores-ocultas:v1'

/** Marca local do aviso da migração da v1 (pedido 122, P-122-F): guardada ao fechar o aviso, nunca apagada. */
export const CHAVE_AVISO_MIGRACAO = 'metricas-dspd:aviso-preferencias-122:v1'

/**
 * Porta das preferências de métricas. Hoje: `LocalStoragePreferencias` (sem login). Com o SSO entra
 * uma implementação HTTP (`GET`/`PUT /me/preferencias-metricas`, sem parâmetro de usuário) e a tela
 * não muda; o diálogo de primeiro login ("Usar estas preferências", CA-14) usa `origem` e fica para
 * essa entrega. Não há padrão por papel: todos veem tudo.
 */
export interface FontePreferencias {
  readonly origem: 'navegador' | 'conta'
  /** Ausente ou inválido vira o padrão (tudo visível): preferência corrompida nunca quebra o painel. */
  obter(): Promise<PreferenciasMetricas>
  salvar(p: PreferenciasMetricas): Promise<void>
  /** Valor ausente, ilegível ou desconhecido vira `mostrar`: quem já tem preferência salva não muda. */
  obterMarcadores?(): Promise<MarcadoresOcultas>
  salvarMarcadores?(m: MarcadoresOcultas): Promise<void>
  /** A pessoa já fechou o aviso da migração neste navegador? Ausente ou ilegível vale `false`. */
  avisoMigracaoVisto?(): Promise<boolean>
  marcarAvisoMigracaoVisto?(): Promise<void>
}

/** Rejeição de `salvar` quando o perfil guardado vem de versão mais nova (A6): a tela mostra aviso próprio. */
export class ErroVersaoMaisNova extends Error {
  constructor() {
    super('Perfil guardado em versão mais nova: não foi sobrescrito.')
  }
}

/** `versao` numérica maior que 1 no JSON guardado; JSON quebrado ou outro formato não conta (esses viram o padrão). */
function versaoGuardadaEhFutura(bruto: string | null): boolean {
  if (bruto === null) return false
  try {
    const v: unknown = (JSON.parse(bruto) as { versao?: unknown } | null)?.versao
    return typeof v === 'number' && v > 1
  } catch {
    return false
  }
}

type Armazenamento = Pick<Storage, 'getItem' | 'setItem'>

export class LocalStoragePreferencias implements FontePreferencias {
  readonly origem = 'navegador' as const
  private readonly armazenamento: Armazenamento
  constructor(armazenamento: Armazenamento = window.localStorage) {
    this.armazenamento = armazenamento
  }

  obter(): Promise<PreferenciasMetricas> {
    return new Promise((resolver) => {
      try {
        const bruto = this.armazenamento.getItem(CHAVE_PREFERENCIAS)
        const lido = preferenciasMetricasSchema.safeParse(bruto === null ? null : JSON.parse(bruto))
        resolver(lido.success ? lido.data : PREFERENCIAS_PADRAO)
      } catch {
        resolver(PREFERENCIAS_PADRAO)
      }
    })
  }

  obterMarcadores(): Promise<MarcadoresOcultas> {
    return new Promise((resolver) => {
      try {
        resolver(
          this.armazenamento.getItem(CHAVE_MARCADORES) === 'esconder' ? 'esconder' : 'mostrar',
        )
      } catch {
        resolver('mostrar')
      }
    })
  }

  avisoMigracaoVisto(): Promise<boolean> {
    return new Promise((resolver) => {
      try {
        resolver(this.armazenamento.getItem(CHAVE_AVISO_MIGRACAO) !== null)
      } catch {
        resolver(false)
      }
    })
  }

  marcarAvisoMigracaoVisto(): Promise<void> {
    return new Promise((resolver) => {
      try {
        this.armazenamento.setItem(CHAVE_AVISO_MIGRACAO, '1')
      } catch {
        // Sem gravar, o aviso volta na próxima carga: pior que isso é quebrar a tela.
      }
      resolver()
    })
  }

  salvarMarcadores(m: MarcadoresOcultas): Promise<void> {
    return new Promise((resolver) => {
      this.armazenamento.setItem(CHAVE_MARCADORES, m)
      resolver()
    })
  }

  /**
   * Falha de gravação (cota cheia, armazenamento bloqueado) rejeita: a tela mantém a escolha e avisa. Perfil guardado
   * com `versao` maior que 1 (de uma versão futura do sistema) nunca é sobrescrito: rejeita sem gravar (A6).
   */
  salvar(p: PreferenciasMetricas): Promise<void> {
    return new Promise((resolver, rejeitar) => {
      if (versaoGuardadaEhFutura(this.armazenamento.getItem(CHAVE_PREFERENCIAS))) {
        rejeitar(new ErroVersaoMaisNova())
        return
      }
      this.armazenamento.setItem(CHAVE_PREFERENCIAS, JSON.stringify(p))
      resolver()
    })
  }
}

/** Ids válidos do painel: retirados são mapeados em silêncio; inexistentes, ignorados (CA-16). */
export function ocultosValidos(
  painel: PainelComCartoes,
  ids: readonly CartaoId[] | undefined,
  retirados: Readonly<Record<string, string | null>> = CARTOES_RETIRADOS,
): CartaoId[] {
  const validos = new Set(cartoesDoPainel(painel).map((c) => c.id))
  const mapeados = (ids ?? []).map((id) => (id in retirados ? retirados[id] : id))
  return [...new Set(mapeados)].filter((id): id is CartaoId => !!id && validos.has(id))
}
