import { z } from 'zod'
import { MINIMO_AMOSTRA, marcacaoCriterioSchema } from './comum'
import { seloFrescorSchema } from './coletas'
import { MAX_ROTULO, rotuloFixoDePessoa } from './apontamento'

/**
 * Contrato de `GET /api/apontamento/regularidade` (tela Regularidade do apontamento, pedido 113, exceção 2, ADR 0020
 * revisão 10, R10-2, R10-3 e R10-6; versão 1). Rota irmã da aba Apontamento, no mesmo perímetro (papel
 * `dspd_api_apontamento`, só o BusinessMap). Lista FECHADA: por pessoa o rótulo e, por mês da janela, só o estado, a marca
 * de amostra pequena, os dias úteis na conta, a contagem das quatro classes, a porcentagem de dias completos (decisão do
 * dono 57b, a única porcentagem), o campo único de dias fora da conta (A2: ausência apontada e fora do período ativo
 * somados, sem dizer qual é qual) e os dias fora dos dias úteis com apontamento.
 *
 * Fora do contrato, por regra (R10-2, M-R2, AB-R3): horas, segundos, card, subgrupo, comentário, motivo, qualquer campo
 * com "ausencia" no nome, meta, média, mediana, faixa, posição, percentil entre pessoas, comparação e cor. Sem total nem
 * resumo por pessoa. As pessoas vêm em ordem alfabética do rótulo (R10-6); a ordem dos meses é a do calendário, do mais
 * antigo ao mais recente. Resposta única com todas as pessoas (decisão 55b); a consulta não tem chave alguma (R10-3).
 */
export const VERSAO_CONTRATO_REGULARIDADE = 1 as const

/** Janela fixa calculada no servidor: 12 meses fechados mais o mês em andamento (R10-3). */
export const MESES_DA_JANELA_REGULARIDADE = 13
/** Teto defensivo da lista (a tela espera algumas dezenas de pessoas); recusa resposta fora de proporção. */
export const MAX_PESSOAS_REGULARIDADE = 2000

const mesCivil = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) // AAAA-MM
const instante = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?([+-]\d{2}:\d{2}|Z)$/)
const contagem = z.number().int().nonnegative()

/** Consulta própria e fechada (R10-3, A3): nenhuma chave aceita (nem `de`, `ate`, `pessoa`, `subgrupo`, `ordem`, `pagina`). */
export const consultaRegularidadeSchema = z.object({}).strict()
export type ConsultaRegularidade = z.infer<typeof consultaRegularidadeSchema>

export const ESTADOS_MES_REGULARIDADE = ['fechado', 'em-andamento', 'sem-dado'] as const
export const estadoMesRegularidadeSchema = z.enum(ESTADOS_MES_REGULARIDADE)

/** Chave opaca da pessoa (`p<n>`, ADR 0020 R4-4); nunca `outra-area`: a regularidade não soma quem é de outra área. */
export const pessoaRefRegularidadeSchema = z.string().regex(/^p[1-9]\d{0,8}$/)

export const mesRegularidadeSchema = z
  .object({
    mes: mesCivil,
    estado: estadoMesRegularidadeSchema,
    /** 1 a 19 dias úteis na conta (11a, ADR 0039): o número sai com o aviso. */
    amostraPequena: z.boolean(),
    diasUteisNaConta: contagem,
    /** Contagem de dias úteis por classe; somam `diasUteisNaConta`. */
    sem: contagem,
    abaixo: contagem,
    completo: contagem,
    acima: contagem,
    /** Dias completos ÷ dias úteis na conta, inteiro de 0 a 100 (arredondado no servidor); `null` sem dia na conta. A única porcentagem (57b). */
    pctCompleto: z.number().int().min(0).max(100).nullable(),
    /** Um campo só (A2): dia útil com ausência apontada somado ao dia útil fora do período ativo, sem distinguir. */
    diasForaDaConta: contagem,
    /** Dias de fim de semana ou feriado com apontamento; não entram nas porcentagens. */
    diasForaDosUteisComApontamento: contagem,
  })
  .strict()
  .superRefine((m, ctx) => {
    const soma = m.sem + m.abaixo + m.completo + m.acima
    if (soma !== m.diasUteisNaConta)
      ctx.addIssue({
        code: 'custom',
        path: ['diasUteisNaConta'],
        message: 'as quatro classes somam os dias úteis na conta',
      })
    if ((m.pctCompleto === null) !== (m.diasUteisNaConta === 0))
      ctx.addIssue({
        code: 'custom',
        path: ['pctCompleto'],
        message: 'porcentagem só com dia na conta',
      })
    if (m.amostraPequena !== (m.diasUteisNaConta >= 1 && m.diasUteisNaConta < MINIMO_AMOSTRA))
      ctx.addIssue({
        code: 'custom',
        path: ['amostraPequena'],
        message: 'amostra pequena é de 1 a 19 dias na conta (11a)',
      })
    if (
      m.estado === 'sem-dado' &&
      (m.diasUteisNaConta !== 0 ||
        m.diasForaDaConta !== 0 ||
        m.diasForaDosUteisComApontamento !== 0)
    )
      ctx.addIssue({
        code: 'custom',
        path: ['estado'],
        message: 'mês sem dado não traz contagem (nunca "sem apontamento")',
      })
  })
export type MesRegularidade = z.infer<typeof mesRegularidadeSchema>

export const pessoaRegularidadeSchema = z
  .object({
    pessoaRef: pessoaRefRegularidadeSchema,
    /** Nome real só com `APONTAMENTO_NOMES` ligado e cliente da rede interna (R8); senão "Pessoa n". */
    rotulo: z.string().min(1).max(MAX_ROTULO),
    /** Do mais antigo ao mais recente, exatamente `MESES_DA_JANELA_REGULARIDADE`. */
    meses: z.array(mesRegularidadeSchema).length(MESES_DA_JANELA_REGULARIDADE),
  })
  .strict()
export type PessoaRegularidade = z.infer<typeof pessoaRegularidadeSchema>

/** Os `n` meses AAAA-MM seguidos a partir de `de` (mês inválido dá lista vazia e a checagem da janela recusa). */
const sequenciaDeMeses = (de: string, n: number): string[] => {
  const ano = Number(de.slice(0, 4))
  const mes = Number(de.slice(5, 7))
  return Array.from({ length: n }, (_, i) => {
    const t = ano * 12 + (mes - 1) + i
    return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`
  })
}

export const respostaRegularidadeSchema = z
  .object({
    versaoContrato: z.literal(VERSAO_CONTRATO_REGULARIDADE),
    dominio: z.literal('businessmap'), // nunca Acelerato
    /** Meses AAAA-MM, do primeiro ao último inclusive (o último é o mês em andamento). */
    janela: z.object({ de: mesCivil, ate: mesCivil }).strict(),
    /** Data da última coleta concluída do apontamento (`null` sem coleta) e o selo de frescor, como na aba. */
    frescor: z.object({ selo: seloFrescorSchema, ultimaColetaOk: instante.nullable() }).strict(),
    nomesReais: z.boolean(),
    /** Versões de critério (T2.6) que valem para a tela: calendário (`calendario-`) e regularidade (`regularidade-`). */
    criterios: z.array(marcacaoCriterioSchema),
    /** Todas as pessoas que aparecem (R10-5), em ordem alfabética do rótulo. */
    pessoas: z.array(pessoaRegularidadeSchema).max(MAX_PESSOAS_REGULARIDADE),
  })
  .strict()
  .superRefine((r, ctx) => {
    // A4: a janela é a sequência de 13 meses civis seguidos; só o último mês pode estar em andamento.
    const sequencia = sequenciaDeMeses(r.janela.de, MESES_DA_JANELA_REGULARIDADE)
    if (sequencia[MESES_DA_JANELA_REGULARIDADE - 1] !== r.janela.ate)
      ctx.addIssue({
        code: 'custom',
        path: ['janela'],
        message: 'a janela tem exatamente 13 meses, de `de` a `ate`',
      })
    r.pessoas.forEach((p, i) => {
      p.meses.forEach((m, j) => {
        if (m.mes !== sequencia[j])
          ctx.addIssue({
            code: 'custom',
            path: ['pessoas', i, 'meses', j, 'mes'],
            message: 'os meses seguem a janela, do mais antigo ao mais recente',
          })
        if (m.estado === 'em-andamento' && j !== MESES_DA_JANELA_REGULARIDADE - 1)
          ctx.addIssue({
            code: 'custom',
            path: ['pessoas', i, 'meses', j, 'estado'],
            message: 'só o último mês da janela pode estar em andamento',
          })
      })
    })
    // Com o interruptor de nome desligado, só valem os rótulos fixos (critério de reversão da R4 da ADR 0020).
    if (r.nomesReais) return
    r.pessoas.forEach((p, i) => {
      if (!rotuloFixoDePessoa(p.rotulo))
        ctx.addIssue({
          code: 'custom',
          path: ['pessoas', i, 'rotulo'],
          message: 'com nomesReais falso só valem os rótulos fixos de pessoa',
        })
    })
  })
export type RespostaRegularidade = z.infer<typeof respostaRegularidadeSchema>
