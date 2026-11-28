import {
  MESES_DA_JANELA_REGULARIDADE, ROTULO_PESSOA_NAO_IDENTIFICADA, type PessoaRegularidade, type RespostaRegularidade,
} from '@metricas-dspd/contratos';
import { ordenarPorPessoa, periodoAtivoDe, regularidadeMensal, type DiaRegularidade, type RegularidadeMes } from '@metricas-dspd/metricas/businessmap';
import { CALENDARIO_PADRAO, criarCalendario, dataIso, diaDeIso, isoDeDia, isoLocal, seloFrescor } from '@metricas-dspd/metricas/core';
import { juntarCriteriosDoCodigo } from './criterios-codigo.js';
import { eventoDe, type DepsMontagem } from './servico.js';
import { lerCalendario, lerCriterios, lerDiasPorPessoa, lerInicioDaCarga, lerNomes, lerUltimasColetas, lerVinculosRh, type DiaDePessoa } from './repositorio.js';

// Pedido 113, exceção 2 (ADR 0020 R10-1 a R10-6, plano 4.1 a 4.7): regularidade do apontamento por pessoa. Este serviço só LÊ e MONTA: a soma por pessoa e dia é do banco e a
// classificação dos dias (quatro classes, ausência fora da conta, período ativo, amostra pequena, mês sem dado) é de `regularidadeMensal`, da biblioteca T2.5 (B2). Nada é
// guardado (R10-4, 39a): cada requisição calcula de novo. Só o BusinessMap. Nenhuma hora, segundo, card ou subgrupo sai daqui; o rótulo vem só de `nomesReais` (R8).

/**
 * Dias corridos sem apontamento, contados da data do último apontamento até a última coleta concluída, em que o terceiro ainda aparece (R10-5, leitura da 50a):
 * aparece até o 30º dia sem apontamento e some a partir do 31º. Apontamento há 30 dias ainda vale; há 31, não.
 */
export const DIAS_DO_TERCEIRO = 30;

const mesDeIso = (iso: string): string => iso.slice(0, 7);
const mesesAntes = (mes: string, n: number): string => {
  const total = Number(mes.slice(0, 4)) * 12 + (Number(mes.slice(5, 7)) - 1) - n;
  return `${String(Math.floor(total / 12)).padStart(4, '0')}-${String((total % 12) + 1).padStart(2, '0')}`;
};

/**
 * Quem aparece (R10-5, 50a). Pessoa sem `pessoa_ref` nem entra na consulta. CLT (tem linha em `ref_pessoa_setor`): só com vigência aberta, mesmo sem apontar. Terceiro
 * (sem linha alguma): só com último apontamento há no máximo `DIAS_DO_TERCEIRO` dias corridos (50a: some a partir do 31º) até a última coleta concluída, não até o relógio (uma falha de coleta não apaga ninguém);
 * sem coleta concluída, nenhum terceiro. A tela não separa CLT de terceiro.
 */
export function quemAparece(
  porPessoa: ReadonlyMap<string, readonly DiaDePessoa[]>, vinculos: ReadonlyMap<string, boolean>, ultimaColetaOk: string | null,
): string[] {
  const refs = new Set<string>([...porPessoa.keys(), ...[...vinculos].filter(([, vigente]) => vigente).map(([r]) => r)]);
  const corte = ultimaColetaOk === null ? null : isoDeDia(diaDeIso(ultimaColetaOk) - DIAS_DO_TERCEIRO);
  return [...refs].filter((ref) => {
    const vigente = vinculos.get(ref);
    if (vigente !== undefined) return vigente;
    if (ultimaColetaOk === null || corte === null) return false;
    return (porPessoa.get(ref) ?? []).some((d) => d.segundos > 0 && d.data >= corte && d.data <= ultimaColetaOk);
  });
}

/** Mês da biblioteca para o contrato: só contagens e a porcentagem de dias completos, inteira (57b); nenhuma outra porcentagem sai (A8). */
export const mesDoContrato = (m: RegularidadeMes): PessoaRegularidade['meses'][number] => ({
  mes: m.mes, estado: m.estado, amostraPequena: m.amostraPequena, diasUteisNaConta: m.diasUteisNaConta,
  sem: m.sem.dias, abaixo: m.abaixo.dias, completo: m.completo.dias, acima: m.acima.dias,
  pctCompleto: m.completo.pct === null ? null : Math.round(m.completo.pct),
  diasForaDaConta: m.diasForaDaConta, diasForaDosUteisComApontamento: m.diasForaDosUteisComApontamento,
});

export async function montarRegularidade(d: DepsMontagem): Promise<RespostaRegularidade> {
  const { db, S } = d;
  const hoje = dataIso(d.agora().getTime(), CALENDARIO_PADRAO);
  // Janela fixa, do servidor (R10-3): 12 meses fechados e o mês em andamento. Nada vem da requisição.
  const janela = { de: mesesAntes(mesDeIso(hoje), MESES_DA_JANELA_REGULARIDADE - 1), ate: mesDeIso(hoje) };

  const calendarioRef = await lerCalendario(db, S);
  const calendario = calendarioRef === null
    ? criarCalendario({ feriados: new Set<string>() })
    : criarCalendario({ feriados: new Set(calendarioRef.feriados), offsetMinutos: calendarioRef.offsetMinutos });
  const { ultima, ultimaOk } = await lerUltimasColetas(db, S);
  const fimOk = ultimaOk?.finalizadoEm.getTime() ?? null;
  const ultimaColetaOk = fimOk === null ? null : dataIso(fimOk, calendario);
  const inicioCarga = await lerInicioDaCarga(db, S);

  const porPessoa = new Map<string, DiaDePessoa[]>();
  for (const l of await lerDiasPorPessoa(db, S, `${janela.de}-01`, hoje)) (porPessoa.get(l.pessoaRef) ?? porPessoa.set(l.pessoaRef, []).get(l.pessoaRef)!).push(l);
  const refs = quemAparece(porPessoa, await lerVinculosRh(db, S), ultimaColetaOk);
  const nomes = d.nomesReais ? await lerNomes(db, S, refs) : new Map<string, string>();

  const pessoas: PessoaRegularidade[] = refs.map((ref) => {
    const dias: DiaRegularidade[] = (porPessoa.get(ref) ?? []).map((x) => ({ data: x.data, segundos: x.segundos, ausencia: x.ausencia }));
    const meses = regularidadeMensal({ dias, calendario, janela, inicioCarga, ultimaColetaOk, periodoAtivo: periodoAtivoDe(dias) });
    const nome = nomes.get(ref);
    return { pessoaRef: `p${ref}`, rotulo: d.nomesReais ? (nome ?? ROTULO_PESSOA_NAO_IDENTIFICADA) : `Pessoa ${ref}`, meses: meses.map(mesDoContrato) };
  });
  // Ordem alfabética do rótulo (R10-6), a mesma da aba: nunca por valor.
  const ordenadas = ordenarPorPessoa(pessoas, new Map(pessoas.map((p) => [p.pessoaRef, p.rotulo])), d.nomesReais);

  // Só o que marca esta tela: os feriados do banco (`calendario-<n>`) e a regularidade; a marca de capacidade da aba (também `calendario-`, mas do código) fica de fora.
  const criterios = juntarCriteriosDoCodigo(await lerCriterios(db, S)).filter((c) => /^calendario-\d+$/.test(c.id) || c.id.startsWith('regularidade-'));
  return {
    versaoContrato: 1,
    dominio: 'businessmap',
    janela,
    frescor: {
      selo: seloFrescor(ultimaOk === null ? null : eventoDe(ultimaOk), ultima === null ? null : eventoDe(ultima), d.agora().getTime()),
      ultimaColetaOk: fimOk === null ? null : isoLocal(fimOk),
    },
    nomesReais: d.nomesReais,
    criterios,
    pessoas: ordenadas,
  };
}
