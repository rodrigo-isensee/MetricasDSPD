import { describe, expect, it } from 'vitest'
import { NOTAS_COMPLEMENTARES } from './notas'
import { NOTAS_TATICO } from '../tatico/notas'
import { NOTAS_ESTRATEGICO } from '../estrategico/notas'
import { NOTAS_OPERACIONAL } from '../operacional/notas'
import { NOTAS_SUSTENTACAO } from '../sustentacao/notas'

/** 099 L4 (ADR 0030): as notas não falam de dado fictício, mock nem simulado. */
describe('notas sem texto de dado fictício', () => {
  it('nenhuma nota dos painéis cita fictício, mock ou simulado', () => {
    const todas = [NOTAS_COMPLEMENTARES, NOTAS_TATICO, NOTAS_ESTRATEGICO, NOTAS_OPERACIONAL]
    const textos = todas.flatMap((n) => JSON.stringify(n))
    for (const t of textos) expect(t).not.toMatch(/fict|mock|simulad/i)
  })

  it('traz os textos novos do catálogo de textos (OP-21, TA-16 a TA-18, ES-11, ES-12)', () => {
    expect(NOTAS_COMPLEMENTARES.S11.cuidados).toBe(
      'Os grupos se sobrepõem: um P1 pode ter contorno.',
    )
    expect(NOTAS_TATICO.T2.cuidados).toBe(
      'O prazo combinado (SLE) é um valor de configuração, publicado com data. Os prazos de hoje, publicados em 17/11/2026, são provisórios: saíram antes dos 60 dias de dados confiáveis e serão recalculados em janeiro de 2027. A data de cada prazo continua visível no cartão; quando o novo prazo for publicado, o anterior fica no histórico e os gráficos marcam a mudança. Prioridade sem prazo publicado fica como não definida.',
    )
    expect(NOTAS_TATICO.T2.comoSeCalcula).toContain('A aderência aparece desde a primeira entrega')
    expect(NOTAS_TATICO.T2.comoSeCalcula).not.toContain(
      'a que tem poucas entregas aparece com o aviso e sem prazo',
    )
    expect(NOTAS_TATICO.T3.cuidados).toBe(
      'Contar cards distorce quando os tamanhos diferem muito; use o tempo de ciclo (do início à entrega) para conferir. Critério com data: o Enabler passou a ser Habilitador em 17/11/2026 (marca no gráfico).',
    )
    expect(NOTAS_COMPLEMENTARES.T13.cuidados).toBe(
      'Entregas com quadro do vínculo desconhecido ficam à parte, nunca contam como "não dependeu".',
    )
    expect(NOTAS_COMPLEMENTARES.T14.cuidados).toBe(
      'Não é nota do time nem comparação: nenhum outro time é nomeado, listado nem ordenado.',
    )
    expect(NOTAS_ESTRATEGICO.E3.cuidados).toBe(
      'Sem esse fechamento o painel mede movimento, não valor.',
    )
    expect(NOTAS_COMPLEMENTARES.E6.cuidados).toBe(
      'Poucos projetos terminam por ano: é esperado ficar abaixo de 20. Projeto concluído sem data comprometida registrada fica fora da conta e é contado à parte.',
    )
    expect(NOTAS_COMPLEMENTARES.E8.cuidados).toBe(
      'Não mostra nem avalia pessoas. Não há filtro por equipe nem por sistema, para não apontar quem entrega.',
    )
  })

  it('W2-F7 A11: o Cuidados do S8 fala da pergunta dos 90 dias, não do campo', () => {
    expect(NOTAS_COMPLEMENTARES.S8.cuidados).toContain(
      'Depende do preenchimento da pergunta dos 90 dias no Acelerato',
    )
    expect(NOTAS_COMPLEMENTARES.S8.cuidados).toContain(
      'o percentual sai com o aviso de amostra pequena',
    )
    expect(NOTAS_COMPLEMENTARES.S8.cuidados).not.toContain('campo')
  })

  it('K-804 CA-1 a CA-4: a nota do T2 diz que o prazo de 17/11/2026 e provisorio', () => {
    const { comoSeCalcula, comoLer, cuidados } = NOTAS_TATICO.T2
    for (const texto of [comoSeCalcula, cuidados]) {
      expect(texto).toContain('provisórios')
      expect(texto).toContain('17/11/2026')
      expect(texto).toContain('janeiro de 2027')
      expect(texto).toContain('60 dias de dados confiáveis')
    }
    expect(comoLer).toContain('Enquanto o prazo combinado (SLE) for provisório')
    expect(comoSeCalcula).toContain('"Prazo combinado (SLE) não definido"')
    const tudo = JSON.stringify(NOTAS_TATICO.T2)
    expect(tudo).not.toContain('só vale')
    expect(tudo).not.toContain('só é considerado firme')
    expect(tudo).not.toContain('20 itens')
  })

  it('W2-F8 A6 a A8: T2 sem jargão interno e S5 sem julgar conduta', () => {
    const t2 = JSON.stringify(NOTAS_TATICO.T2)
    expect(t2).not.toContain('lead time')
    expect(t2).not.toContain('(o relógio)')
    expect(t2).not.toContain('o dono')
    expect(t2).not.toContain('dados limpos')
    expect(NOTAS_SUSTENTACAO.S5!.cuidados).toBe(
      'Separa escalação por falta de conhecimento ou de acesso de escalação por outro motivo.',
    )
  })

  it('o Como é calculado do T2 traz o P85 do ciclo e a aderência desde a primeira entrega com aviso', () => {
    const texto = NOTAS_TATICO.T2.comoSeCalcula
    expect(texto).toContain(
      'é o prazo seguro (P85) do ciclo, contado do início do trabalho até a entrega (sem a fila anterior ao início, ao contrário do tempo total do pedido, que o T1 mostra)',
    )
    expect(texto).toContain(
      'A aderência aparece desde a primeira entrega e, com poucas entregas, vem marcada como "amostra pequena" com o número de itens: leia como indício, não como conclusão.',
    )
  })

  it('W2-F9 A3 (K-808): o T4 manda ler junto do tempo total do pedido (T1), sem "lead time"', () => {
    expect(NOTAS_TATICO.T4.cuidados).toBe(
      'Calcule por prioridade; leia junto do tempo total do pedido (T1).',
    )
  })
})
