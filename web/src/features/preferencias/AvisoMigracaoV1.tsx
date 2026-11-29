import { AvisoInformativo } from '@/components/ui/AvisoInformativo'
import { usePreferencias } from './ProvedorPreferencias'

/**
 * Aviso uma vez (pedido 122, P-122-F, decisão P5 = 5a): quem tinha ocultado métricas neste navegador vê que as
 * escolhas antigas não valem mais. Fechado, não volta (marca local); a v1 guardada fica intacta.
 */
export function AvisoMigracaoV1() {
  const { avisoMigracao, dispensarAvisoMigracao } = usePreferencias()
  if (!avisoMigracao) return null
  return (
    <AvisoInformativo
      testid="aviso-migracao-v1"
      className="mb-4 rounded-md border border-borda p-3"
    >
      <p>
        Suas escolhas antigas não valem mais. Agora a escolha vale para todos e é feita com o código
        de edição, na aba Preferências.
      </p>
      <button
        type="button"
        onClick={dispensarAvisoMigracao}
        className="alvo self-start rounded-md px-2 py-1 text-sm font-medium text-acento underline"
      >
        Entendi
      </button>
    </AvisoInformativo>
  )
}
