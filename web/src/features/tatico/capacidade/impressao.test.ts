import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/features/tatico/capacidade/impressao.css'),
  'utf8',
)

describe('119 F2a: folha de impressão da Capacidade', () => {
  it('esconde os botões de CSV dentro de @media print', () => {
    const bloco = css.slice(css.indexOf('@media print'))
    expect(bloco).toContain("[data-testid='botoes-exportar']")
    expect(bloco).toMatch(/display:\s*none\s*!important/)
  })

  it('E1.508: não esconde o grupo de filtros inteiro: a nota da linha de base fica na folha', () => {
    const dentro = css.slice(css.indexOf('{', css.indexOf('@media print')) + 1)
    const seletores = dentro
      .slice(0, dentro.indexOf('{'))
      .split(',')
      .map((s) => s.trim())
    expect(seletores).not.toContain("[data-testid='filtros-capacidade']")
    expect(seletores).toContain(
      "[data-testid='filtros-capacidade'] > :not([data-testid='nota-linha-de-base'])",
    )
  })

  const folha = css.slice(css.indexOf('@media print'))

  it('E1.629: cabeçalho branco com texto escuro e sem fundo índigo na folha', () => {
    expect(folha).toMatch(/\.cap-faixa\s*\{[^}]*background:\s*#ffffff\s*!important/)
    expect(folha).toMatch(/\.cap-faixa-h1[^{]*\{[^}]*color:\s*#1a1f2b\s*!important/)
    expect(folha).toMatch(/\.cap-tema\s*\{[^}]*background:\s*#ffffff\s*!important/)
  })

  it('E1.629: cada tipo de cartão fica inteiro numa folha (cartão, Governança, Transversais, topo)', () => {
    const regra = folha.slice(0, folha.indexOf('break-inside: avoid;'))
    const seletores = regra.slice(regra.lastIndexOf('}') + 1)
    expect(seletores).toContain('.cap-cartao')
    expect(seletores).toContain('.cap-secao-cartao')
    expect(seletores).toContain("[data-testid='transversais']")
    expect(seletores).toContain("[data-testid='cartoes-topo']")
  })

  it('E1.629: a tabela por pessoa, com os nomes, não é escondida e não é cortada pela rolagem', () => {
    const escondidos = folha.slice(0, folha.indexOf('display: none !important'))
    expect(escondidos).not.toContain('tabela-pessoas')
    expect(escondidos).not.toContain('aviso-nomes-reais')
    expect(folha).toMatch(
      /\[data-testid='tabela-pessoas'\] \[role='region'\][^{]*\{[^}]*overflow:\s*visible/,
    )
    expect(folha).toMatch(/\[data-testid='tabela-pessoas'\] tr\s*\{[^}]*break-inside:\s*avoid/)
    // QA A1: a região traz max-height inline; sem esta regra a folha cortaria os nomes.
    expect(folha).toMatch(
      /\[data-testid='tabela-pessoas'\] \[role='region'\][^{]*\{[^}]*max-height:\s*none\s*!important/,
    )
  })

  it('P12 QA A2 e review A2: faixa com 12 px, miolo sem padding e subtítulo em cinza único', () => {
    expect(folha).toMatch(/\.cap-faixa\s*\{[^}]*padding-block:\s*12px/)
    expect(folha).toMatch(/\.cap-miolo\s*\{[^}]*padding:\s*0\s*;/)
    expect(folha).toMatch(/\.cap-faixa-sub\s*\{[^}]*color:\s*#4f5866\s*!important/)
    // review A1: o subtítulo não entra no grupo da cor escura.
    const grupo = folha.slice(
      folha.indexOf('.cap-faixa-rotulo'),
      folha.indexOf('{', folha.indexOf('.cap-faixa-rotulo')),
    )
    expect(grupo).not.toContain('.cap-faixa-sub')
    expect(folha.match(/\.cap-faixa-sub/g)).toHaveLength(1)
  })

  it('P12 QA A2: Governança e Transversais mantêm 12 px de padding no corte de 440 px', () => {
    const css440 = readFileSync(
      resolve(process.cwd(), 'src/features/tatico/capacidade/capacidade.css'),
      'utf8',
    )
    const bloco = css440.slice(css440.indexOf('@media (max-width: 440px)'))
    expect(bloco).toMatch(
      /\.cap-secao-cartao > section > \.grade-sem-vazios[^{]*\{[^}]*padding:\s*12px/,
    )
    expect(bloco).toMatch(/\[data-testid='transversais'\] > div\s*\{[^}]*padding:\s*12px/)
  })

  it('P12 UX A2: no tema escuro a folha volta às variáveis claras e o cartão do topo sai branco', () => {
    expect(folha).toMatch(/\[data-theme='dark'\] \.cap-tema\s*\{[^}]*--cap-tinta:\s*#1a1f2b/)
    expect(folha).toMatch(/\[data-theme='dark'\] \.cap-tema\s*\{[^}]*--cap-suave:\s*#4f5866/)
    expect(folha).toMatch(
      /\.cap-tema \[data-testid='cartoes-topo'\] > \*\s*\{[^}]*background:\s*#ffffff\s*!important/,
    )
  })

  it('P12 UX A4: no tema escuro a folha redefine também os tokens globais de texto, superfície e borda', () => {
    const bloco = folha.slice(folha.indexOf("[data-theme='dark'] .cap-tema"))
    const regra = bloco.slice(0, bloco.indexOf('}'))
    expect(regra).toMatch(/--texto:\s*#1a1f2b/)
    expect(regra).toMatch(/--texto-2:\s*#4a5365/)
    expect(regra).toMatch(/--superficie:\s*#ffffff/)
    expect(regra).toMatch(/--borda:\s*#d5dae3/)
  })

  it('K-1034: no tema escuro a folha redefine também fundos, cores de estado e borda de controle com os valores claros', () => {
    const bloco = folha.slice(folha.indexOf("[data-theme='dark'] .cap-tema"))
    const regra = bloco.slice(0, bloco.indexOf('}'))
    const tokens = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')
    const raiz = tokens.slice(tokens.indexOf(':root'), tokens.indexOf('}', tokens.indexOf(':root')))
    for (const t of [
      'superficie-2',
      'borda-controle',
      'acento',
      'acento-fundo',
      'alerta',
      'alerta-fundo',
      'atencao',
      'atencao-fundo',
      'ok',
      'ok-fundo',
    ]) {
      const claro = raiz.match(new RegExp(`--${t}:\\s*(#[0-9a-f]{6})`))?.[1]
      expect(claro, t).toBeDefined()
      expect(regra).toContain(`--${t}: ${claro};`)
    }
  })
})
