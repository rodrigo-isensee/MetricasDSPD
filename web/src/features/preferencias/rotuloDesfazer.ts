const LIMITE = 3

/** Texto do botão Desfazer: nomeia até 3 códigos e resume o resto ("e mais 4"); a lista completa fica na confirmação. */
export function rotuloDesfazer(codigos: readonly string[]): string {
  if (codigos.length === 0) return 'Desfazer: voltar a esconder os marcadores'
  const nomeados = codigos.slice(0, LIMITE).join(', ')
  const resto = codigos.length - LIMITE
  return `Desfazer: voltar a ocultar ${resto > 0 ? `${nomeados} e mais ${resto}` : nomeados}`
}
