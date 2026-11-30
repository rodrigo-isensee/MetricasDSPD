import { JANELA_MAXIMA_DIAS } from '@metricas-dspd/contratos';
import { z } from 'zod';

// Pedido 119 (L9, ADR 0020 R12-3): consulta de `GET /api/v1/tatico/capacidade`. Estrita (chave desconhecida = 400), com no máximo UMA equipe (a lista de equipes ou a repetição do parâmetro
// recusam, para a rota nunca virar comparação entre times, A4 do review do L3), sem chave de pessoa, de ordenação nem de subgrupo. O erro é sempre `path` e código (B-4): nunca o valor.

const diaCivil = (iso: string): number | null => {
  const ms = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== iso ? null : ms / 86_400_000;
};
const dataCivil = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => diaCivil(v) !== null, { message: 'Data inexistente' });

export const consultaCapacidadeSchema = z
  .object({
    /** Slug do time (o mesmo do fluxo), no máximo uma; ausente ou `todas` = total do departamento (G3, A1 do review). */
    equipe: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/).optional(),
    de: dataCivil,
    ate: dataCivil,
    /** Mês do Placar e do investimento (AAAA-MM); sem ele, o mês do fim do período. */
    mes: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
  })
  .strict()
  .superRefine((c, ctx) => {
    const d0 = diaCivil(c.de);
    const d1 = diaCivil(c.ate);
    if (d0 === null || d1 === null) return; // já recusado pelo formato
    if (d1 < d0) ctx.addIssue({ code: 'custom', path: ['ate'], message: 'Fim anterior ao início' });
    // A5 do parecer (exceção 1, K-193): teto de 366 dias corridos, inclusive nas duas pontas; acima dele, 400 sem eco.
    else if (d1 - d0 + 1 > JANELA_MAXIMA_DIAS) ctx.addIssue({ code: 'custom', path: ['ate'], message: `Período acima do máximo de ${String(JANELA_MAXIMA_DIAS)} dias` });
  });
export type ConsultaCapacidade = z.infer<typeof consultaCapacidadeSchema>;
