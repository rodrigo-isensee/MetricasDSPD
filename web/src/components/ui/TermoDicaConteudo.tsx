import { termo } from '@/content/termos'
import { Dica } from './Dica'

/** Corpo da dica de termo; carregado sob demanda por `TermoDica`. */
export default function TermoDicaConteudo({ id }: { id: string }) {
  const t = termo(id)
  const nome = t.rotulo.replace(/ \(.*\)$/, '')
  return <Dica texto={t.curto} rotulo={`O que é ${nome}?`} />
}
