import { Navigate } from 'react-router'

/**
 * Antiga `/metricas`: o catálogo virou a seção `#catalogo` da Ajuda. Destino fixo e interno (nenhum valor da URL vira
 * caminho); `replace` para o Voltar não fazer laço. Sem filtros a repassar: o catálogo não usa a URL.
 */
export function RedirecionaCatalogo() {
  return <Navigate to="/ajuda#catalogo" replace />
}
