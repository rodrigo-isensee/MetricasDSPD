import {
  FLAGS_QUALIDADE, ID_SEM_PROJETO, MAX_ROTULO, PESSOA_OUTRA_AREA, ROTULO_PESSOA_NAO_IDENTIFICADA, type ConsultaApontamento, type EventoColeta, type FlagQualidade, type PessoaApontamento, type PessoaRef, type RespostaApontamento,
} from '@metricas-dspd/contratos';
import { calcularApontamento, LIMITE_ATIPICO_SEGUNDOS_PADRAO, ordenarPorPessoa, type LinhaApontamento } from '@metricas-dspd/metricas/businessmap';
import { CALENDARIO_PADRAO, criarCalendario, dataIso, diaDeIso, isoDeDia, isoLocal, ordenarNeutro, seloFrescor, slug } from '@metricas-dspd/metricas/core';
import { juntarCriteriosDoCodigo } from './criterios-codigo.js';
import { lerSetoresBM, ROTULOS_SETOR } from '../referencia/index.js';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { lerCalendario, lerCardsIncompletos, lerCentrosPorSetor, lerCriterios, lerHistorico, lerLinhas, lerNomes, lerNomesDeEquipe, lerPessoasDaEquipe, lerPessoasDoTime, lerRotulosSubgrupo, lerTiposDoHistorico, lerUltimasColetas, type ColetaLida, type FiltroEquipe, type FiltroSetor, type LinhaBruta, type TipoDoHistorico, type VigenciaDePessoa } from './repositorio.js';

// Pedido 059 (K-193), rota da aba Apontamento. Este serviço só LÊ e MONTA a moldura da resposta (período, opções, frescor, critérios); todo cálculo
// (soma, capacidade, utilização, distribuição, qualidade, matriz, diário, achados, piso de 20) é de `calcularApontamento`, da biblioteca T2.5.
// Só o BusinessMap. Pessoa só por `pessoaRef` (chave opaca); o nome sai apenas com `nomesReais` (R4-5) e só em `opcoes.pessoas[].rotulo`.

/** Soma do dia da pessoa acima disto vira `valor-atipico` (decisão do dono, pedido 067, 2026-11-04: 10 h; antes 16 h). Marca, nunca descarta. */
export const LIMITE_ATIPICO_SEGUNDOS = LIMITE_ATIPICO_SEGUNDOS_PADRAO;
/** Período padrão do painel (P-3 do UX): 12 semanas terminando hoje; mapa diário: 4 semanas. */
export const DIAS_PERIODO_PADRAO = 84;
export const DIAS_DIARIO_PADRAO = 28;
const ROTULO_RESIDUAL: Readonly<Record<string, string>> = { 'execucao-tecnica': 'Execução técnica', 'nao-classificado': 'Sem comentário' };
const FLAGS_DA_CLASSIFICACAO = FLAGS_QUALIDADE.slice(0, 3);
const BIT_SEM_INICIATIVA = 8;
/** Lançamento em card sem time (frente, projeto, fora do escopo, ainda não projetado): entra nas somas e é a opção "Sem time". */
const EQUIPE_SEM_ID = 'sem-time';
/** E6.296: todo rótulo vindo da origem (título, tipo, equipe, setor, subgrupo) respeita o teto do contrato; acima dele a resposta inteira cairia em 500. */
export const cortar = (rotulo: string): string => (rotulo.length > MAX_ROTULO ? rotulo.slice(0, MAX_ROTULO) : rotulo);
const equipeDe = (nome: string | null): { id: string; rotulo: string } =>
  nome === null || slug(nome) === '' ? { id: EQUIPE_SEM_ID, rotulo: 'Sem time' } : { id: slug(nome), rotulo: cortar(nome) };

/** Slugs do filtro `equipe` levados aos nomes de `dim_card.equipe` (e a marca do card sem time); sem filtro, `undefined`. */
export function filtroDeEquipe(slugs: readonly string[] | undefined, nomes: readonly string[]): FiltroEquipe | undefined {
  if (slugs === undefined || slugs.length === 0) return undefined;
  // mesma regra das linhas (`equipeDe`): nome cujo slug é vazio vale como "sem time"; com o filtro ativo e nada resolvido, o recorte é vazio (nunca "sem filtro")
  const semTime = slugs.includes(EQUIPE_SEM_ID);
  return { nomes: nomes.filter((n) => (slug(n) === '' ? semTime : slugs.includes(slug(n)))), semTime };
}
/** Card fora dos quadros com setor no dicionário (frente, projeto, quadro não mapeado, ainda não projetado): entra nas somas e é a opção "Sem setor". */
const SETOR_SEM_ID = 'sem-setor';
/** `quadro_id` -> setor (id `slug(nome)` e nome sem sobrenome, do dicionário `setor_quadro`); só os quadros mapeados. */
export type SetoresPorQuadro = ReadonlyMap<string, { id: string; rotulo: string }>;
const SEM_SETOR = { id: SETOR_SEM_ID, rotulo: 'Sem setor' } as const;
export const setorDe = (quadroId: string | null, mapa: SetoresPorQuadro): { id: string; rotulo: string } => (quadroId === null ? undefined : mapa.get(quadroId)) ?? SEM_SETOR;

/** Mapa do dicionário de setores (nome com slug vazio não vira setor: cai em "Sem setor"). Dois quadros com o mesmo nome dividem o mesmo id. */
export function setoresPorQuadro(linhas: readonly { id: string; nome: string }[]): SetoresPorQuadro {
  return new Map(linhas.filter((l) => slug(l.nome) !== '').map((l) => [l.id, { id: slug(l.nome), rotulo: cortar(l.nome) }]));
}

/**
 * Slugs do filtro `setor` levados aos quadros do dicionário (`quadros`) e à marca do card sem setor (`semSetor`, com a lista de todos os quadros
 * mapeados para o banco achar quem está fora); sem filtro, `undefined`. Filtro ativo e nada resolvido: recorte vazio, nunca "sem filtro".
 */
export function filtroDeSetor(slugs: readonly string[] | undefined, mapa: SetoresPorQuadro): FiltroSetor | undefined {
  if (slugs === undefined || slugs.length === 0) return undefined;
  const quadros = [...mapa].filter(([, s]) => slugs.includes(s.id)).map(([q]) => q);
  return { quadros, semSetor: slugs.includes(SETOR_SEM_ID), mapeados: [...mapa.keys()] };
}
/**
 * K-600 (modo equipe, 19a, 21a, 22a): setor da PESSOA na data do lançamento, pela lista do RH (CLT): o centro vigente na data; antes da primeira vigência vale a primeira
 * (a lista vale para trás); depois de fechada, a pessoa volta a ser terceira. `undefined` = terceiro (o setor fica o do quadro do lançamento). Centro fora do mapa ou
 * rótulo fora da lista fechada cai em "Sem setor". A função nunca devolve o vínculo: só o setor da linha, que o recorte usa.
 */
export function setorDaPessoa(vig: readonly VigenciaDePessoa[] | undefined, data: string, centros: ReadonlyMap<string, string>): { id: string; rotulo: string } | undefined {
  const primeira = vig?.[0];
  if (vig === undefined || primeira === undefined) return undefined;
  const v = vig.find((x) => x.de <= data && (x.ate === null || x.ate >= data)) ?? (data < primeira.de ? primeira : undefined);
  if (v === undefined) return undefined;
  const rotulo = centros.get(v.centro);
  return rotulo === undefined || !(ROTULOS_SETOR as readonly string[]).includes(rotulo) ? SEM_SETOR : { id: slug(rotulo), rotulo };
}
/** Tipo sem categoria (sem `type_id` ainda ou card fora dos tipos de item): entra nas somas, mas não é opção de filtro. */
const TIPO_SEM_ID = 'sem-tipo';
const RESULTADO = { sucesso: 'ok', parcial: 'parcial', falha: 'falha' } as const;
const EFEITO = { sucesso: 'aplicada', parcial: 'parcial-aplicada', falha: 'anteriores-mantidos' } as const;

export interface DepsMontagem { db: Consultavel; S: Esquemas; agora: () => Date; nomesReais: boolean }

const refDe = (pessoaRef: string): PessoaRef => (pessoaRef === PESSOA_OUTRA_AREA ? PESSOA_OUTRA_AREA : `p${pessoaRef}`);
/** Janela de "ser do time": responsável por card do escopo nos últimos 12 meses (decisão do dono, 2026-11-02). */
export const MESES_DO_TIME = 12;
const ROTULO_OUTRA_AREA = 'Outra área';

/**
 * Quem não é do time entra somado numa entrada única `outra-area`, sem nome nem chave da pessoa (vale com o interruptor de nome ligado).
 * Pessoa sem de-para (`null`, eliminada a pedido) continua sem pessoa.
 */
export function agruparOutraArea(brutas: readonly LinhaBruta[], doTime: ReadonlySet<string>): LinhaBruta[] {
  return brutas.map((l) => (l.pessoaRef === null || doTime.has(l.pessoaRef) ? l : { ...l, pessoaRef: PESSOA_OUTRA_AREA }));
}

const mesesAntes = (d: Date, meses: number): Date => {
  const r = new Date(d.getTime());
  r.setUTCMonth(r.getUTCMonth() - meses);
  return r;
};

/** Flags decididas na classificação (bits 1, 2 e 4 de `flags_qualidade`, na ordem do contrato): `sem-iniciativa` e `valor-atipico` vêm de outro lugar. */
export function flagsDaMascara(mascara: number): FlagQualidade[] {
  return FLAGS_DA_CLASSIFICACAO.filter((_, i) => (mascara & (1 << i)) !== 0);
}

/**
 * K-272: a unidade do tipo é a categoria do contrato (`dim_card.tipo`), não o `type_id` (vários `type_id` podem ter a mesma categoria).
 * O valor do filtro `tipo` continua em dígitos (contrato inalterado): o id da categoria é o MENOR `type_id` dela em todo o histórico (não só na janela), e filtrar
 * por qualquer `type_id` da categoria cobre todos os dela (o link antigo com `tipo=<type_id>` segue valendo).
 */
export interface CategoriasDeTipo {
  /** `type_id` -> id da categoria (menor `type_id` dela); ausente quando o card não tem categoria. */
  idDaCategoria: ReadonlyMap<string, string>;
  /** id da categoria -> todos os `type_id` dela. */
  typeIdsDaCategoria: ReadonlyMap<string, readonly string[]>;
}

export function categoriasDeTipo(brutas: readonly TipoDoHistorico[]): CategoriasDeTipo {
  const porRotulo = new Map<string, Set<string>>();
  for (const l of brutas) {
    if (l.typeId === null || l.tipo === null) continue;
    porRotulo.set(l.tipo, (porRotulo.get(l.tipo) ?? new Set<string>()).add(l.typeId));
  }
  const idDaCategoria = new Map<string, string>();
  const typeIdsDaCategoria = new Map<string, readonly string[]>();
  for (const ids of porRotulo.values()) {
    const ordenados = [...ids].sort((a, b) => Number(a) - Number(b));
    const id = ordenados[0] as string;
    typeIdsDaCategoria.set(id, ordenados);
    for (const t of ordenados) idDaCategoria.set(t, id);
  }
  return { idDaCategoria, typeIdsDaCategoria };
}

/** Valores do filtro `tipo` (qualquer `type_id`) levados ao id da categoria; valor sem categoria segue como veio. */
export const filtroPorCategoria = (tipos: readonly string[] | undefined, cat: CategoriasDeTipo): string[] | undefined =>
  tipos === undefined ? undefined : [...new Set(tipos.map((t) => cat.idDaCategoria.get(t) ?? t))];

/** Todos os `type_id` das categorias pedidas (para o filtro por `type_id` no banco). */
export const typeIdsDoFiltro = (tipos: readonly string[] | undefined, cat: CategoriasDeTipo): string[] | undefined =>
  filtroPorCategoria(tipos, cat)?.flatMap((id) => cat.typeIdsDaCategoria.get(id) ?? [id]);

function linhaDaBiblioteca(l: LinhaBruta, rotulosSubgrupo: ReadonlyMap<string, string>, cat: CategoriasDeTipo, setores: SetoresPorQuadro): LinhaApontamento {
  return {
    pessoaRef: l.pessoaRef === null ? null : refDe(l.pessoaRef),
    data: l.data,
    segundos: l.segundos,
    // uma entrada por categoria do card (`dim_card.tipo`); `id` = menor `type_id` da categoria, em dígitos (valor aceito pelo filtro `tipo`)
    tipo: l.typeId === null || l.tipo === null ? { id: TIPO_SEM_ID, rotulo: 'Sem tipo no BusinessMap' } : { id: cat.idDaCategoria.get(l.typeId) as string, rotulo: cortar(l.tipo) },
    equipe: equipeDe(l.equipe),
    setor: setorDe(l.quadroId, setores),
    projeto: { id: l.projetoId ?? ID_SEM_PROJETO, rotulo: cortar(l.projetoTitulo ?? (l.projetoId === null ? 'Fora de projeto' : `Card ${l.projetoId}`)), foraDoEscopo: l.foraDoEscopo },
    subgrupo: { id: l.subgrupo, rotulo: cortar(rotulosSubgrupo.get(l.subgrupo) ?? ROTULO_RESIDUAL[l.subgrupo] ?? l.subgrupo) },
    subtarefa: l.emSubtarefa ? { id: 'em-subtarefa', rotulo: 'Em subtarefa' } : { id: 'direto-no-card', rotulo: 'Direto no card' },
    semIniciativa: l.projetoId === null || (l.flags & BIT_SEM_INICIATIVA) !== 0,
    flags: flagsDaMascara(l.flags),
  };
}

export const eventoDe = (c: ColetaLida): EventoColeta => ({
  id: `bm-apontamento-${c.id}`, inicio: isoLocal(c.iniciadoEm.getTime()), fim: isoLocal(c.finalizadoEm.getTime()),
  duracaoMs: c.finalizadoEm.getTime() - c.iniciadoEm.getTime(), resultado: RESULTADO[c.status], tipoErro: null, efeito: EFEITO[c.status], contagens: null,
});

/**
 * Períodos pedidos ou o padrão (termina hoje, em America/Sao_Paulo); o diário padrão termina no fim do período. O contrato garante os dois limites
 * juntos ou nenhum (`conferirJanela`), então basta olhar o primeiro de cada par.
 */
export function janelas(c: ConsultaApontamento, hoje: string): { periodo: { de: string; ate: string }; diario: { de: string; ate: string } } {
  const periodo = c.de === undefined
    ? { de: isoDeDia(diaDeIso(hoje) - (DIAS_PERIODO_PADRAO - 1)), ate: hoje }
    : { de: c.de, ate: c.ate as string };
  const diario = c.diarioDe === undefined
    ? { de: isoDeDia(diaDeIso(periodo.ate) - (DIAS_DIARIO_PADRAO - 1)), ate: periodo.ate }
    : { de: c.diarioDe, ate: c.diarioAte as string };
  return { periodo, diario };
}

const menor = (a: string, b: string): string => (a < b ? a : b);
const maior = (a: string, b: string): string => (a > b ? a : b);

export async function montarApontamento(d: DepsMontagem, c: ConsultaApontamento): Promise<RespostaApontamento> {
  const { db, S } = d;
  const hoje = dataIso(d.agora().getTime(), CALENDARIO_PADRAO);
  const { periodo, diario } = janelas(c, hoje);

  const doTime = await lerPessoasDoTime(db, S, mesesAntes(d.agora(), MESES_DO_TIME));
  const brutas = agruparOutraArea(await lerLinhas(db, S, menor(periodo.de, diario.de), maior(periodo.ate, diario.ate)), doTime);
  const rotulosSubgrupo = await lerRotulosSubgrupo(db, S);
  const categorias = categoriasDeTipo(await lerTiposDoHistorico(db, S));
  const setores = setoresPorQuadro(await lerSetoresBM(db, S));
  const modoEquipe = c.modo === 'equipe';
  const vigencias = modoEquipe ? await lerPessoasDaEquipe(db, S) : undefined;
  const centros = modoEquipe ? await lerCentrosPorSetor(db, S) : new Map<string, string>();
  const linhas = brutas.map((l) => {
    const x = linhaDaBiblioteca(l, rotulosSubgrupo, categorias, setores);
    const setor = l.pessoaRef === null ? undefined : setorDaPessoa(vigencias?.get(l.pessoaRef), l.data, centros);
    return setor === undefined ? x : { ...x, setor };
  });
  const todasRefs = [...new Set(brutas.flatMap((l) => (l.pessoaRef === null ? [] : [l.pessoaRef])))];
  const refs = todasRefs.filter((r) => r !== PESSOA_OUTRA_AREA);
  const haOutraArea = todasRefs.length > refs.length;
  const nomes = d.nomesReais ? await lerNomes(db, S, refs) : new Map<string, string>();

  const calendarioRef = await lerCalendario(db, S);
  const calendario = calendarioRef === null
    ? criarCalendario({ feriados: new Set<string>() })
    : criarCalendario({ feriados: new Set(calendarioRef.feriados), offsetMinutos: calendarioRef.offsetMinutos });
  const { ultima, ultimaOk } = await lerUltimasColetas(db, S);
  const fimOk = ultimaOk?.finalizadoEm.getTime() ?? null;
  const historico = (await lerHistorico(db, S)) ?? { inicio: periodo.de, fim: periodo.ate };
  const criterios = juntarCriteriosDoCodigo(await lerCriterios(db, S));

  const pessoasDoTime: PessoaApontamento[] = refs.map((ref) => {
    const nome = nomes.get(ref);
    if (d.nomesReais) return { pessoaRef: refDe(ref), rotulo: nome ?? ROTULO_PESSOA_NAO_IDENTIFICADA, identificada: nome !== undefined };
    // nomes desligados: só o rótulo fixo "Pessoa n" (a chave `p<n>` e o rótulo seguem o mesmo formato do contrato)
    return { pessoaRef: refDe(ref), rotulo: `Pessoa ${ref}`, identificada: true };
  });
  const pessoasSemOrdem: PessoaApontamento[] = haOutraArea
    ? [...pessoasDoTime, { pessoaRef: PESSOA_OUTRA_AREA, rotulo: ROTULO_OUTRA_AREA, identificada: true }]
    : pessoasDoTime;
  const pessoas = ordenarPorPessoa(pessoasSemOrdem, new Map(pessoasSemOrdem.map((p) => [p.pessoaRef, p.rotulo])), d.nomesReais);

  const unicos = <T extends { id: string }>(itens: readonly T[]): T[] => [...new Map(itens.map((i) => [i.id, i])).values()];
  const emOrdem = <T extends { id: string; rotulo: string }>(itens: readonly T[]): T[] => ordenarNeutro(unicos(itens), (i) => [i.rotulo, i.id]);
  const noRecorte = linhas.filter((l) => l.data >= periodo.de && l.data <= periodo.ate);
  // Modo equipe com setor ou equipe: só quem tem lançamento no setor (da pessoa) e na equipe (do card) escolhidos; "Outra área" entra pelo setor do quadro do card, como o terceiro (P-K600-5); conjunto vazio = nada.
  // Omite o campo (e não passa `undefined`) quando não há recorte (exactOptionalPropertyTypes).
  const nosFiltros = (l: LinhaApontamento): boolean => (c.setor === undefined || c.setor.length === 0 || c.setor.includes(l.setor.id)) && (c.equipe === undefined || c.equipe.length === 0 || c.equipe.includes(l.equipe.id));
  const pessoasDoRecorte = modoEquipe && ((c.setor?.length ?? 0) > 0 || (c.equipe?.length ?? 0) > 0)
    ? new Set(linhas.filter((l) => l.pessoaRef !== null && nosFiltros(l)).map((l) => l.pessoaRef as PessoaRef))
    : undefined;
  // Opções do modo equipe: só o que o recorte devolve (linha sem pessoa nunca entra nele); equipes só do setor escolhido.
  const paraOpcoes = modoEquipe ? noRecorte.filter((l) => l.pessoaRef !== null) : noRecorte;
  const equipesDoModo = modoEquipe && (c.setor?.length ?? 0) > 0 ? paraOpcoes.filter((l) => c.setor?.includes(l.setor.id) === true) : paraOpcoes;

  const calculo = calcularApontamento({
    linhas, periodo, diario, nivelMatriz: c.nivelMatriz, calendario, limiteAtipicoSegundos: LIMITE_ATIPICO_SEGUNDOS,
    ultimaColetaOk: fimOk === null ? null : dataIso(fimOk, calendario), pessoas, nomesReais: d.nomesReais,
    filtros: { pessoa: c.pessoa, projeto: c.projeto, tipo: filtroPorCategoria(c.tipo, categorias), equipe: c.equipe, setor: c.setor, subtarefa: c.subtarefa, subgrupo: c.subgrupo, qualidade: c.qualidade, anomalos: c.anomalos, ...(pessoasDoRecorte === undefined ? {} : { pessoasDoRecorte }) },
  });

  const incompletos = await lerCardsIncompletos(db, S, periodo.de, periodo.ate, c.projeto, typeIdsDoFiltro(c.tipo, categorias),
    filtroDeEquipe(c.equipe, c.equipe === undefined ? [] : await lerNomesDeEquipe(db, S)), modoEquipe ? undefined : filtroDeSetor(c.setor, setores), pessoasDoRecorte === undefined ? undefined : [...pessoasDoRecorte].filter((r) => r !== PESSOA_OUTRA_AREA).map((r) => r.slice(1)));
  const registroIncompleto = {
    total: incompletos.length,
    cards: incompletos.map((i) => ({
      cardId: i.cardId, titulo: (i.titulo ?? `Card ${i.cardId}`).slice(0, MAX_ROTULO),
      projeto: {
        id: i.projetoId ?? ID_SEM_PROJETO, rotulo: (i.projetoTitulo ?? (i.projetoId === null ? 'Fora de projeto' : `Card ${i.projetoId}`)).slice(0, MAX_ROTULO), foraDoEscopo: i.foraDoEscopo,
      },
    })),
    projetoIds: [...new Set(incompletos.map((i) => i.projetoId ?? ID_SEM_PROJETO))],
  };

  return {
    versaoContrato: 1,
    dominio: 'businessmap',
    periodo,
    frescor: { selo: seloFrescor(ultimaOk === null ? null : eventoDe(ultimaOk), ultima === null ? null : eventoDe(ultima), d.agora().getTime()), ultimaColetaOk: fimOk === null ? null : isoLocal(fimOk),
      ultimaTentativa: ultima === null ? null : { resultado: RESULTADO[ultima.status], fim: isoLocal(ultima.finalizadoEm.getTime()) } },
    nomesReais: d.nomesReais,
    opcoes: {
      pessoas,
      projetos: emOrdem(noRecorte.map((l) => ({ id: l.projeto.id, rotulo: l.projeto.rotulo, foraDoEscopo: l.projeto.foraDoEscopo }))),
      tipos: emOrdem(noRecorte.map((l) => l.tipo).filter((t) => t.id !== TIPO_SEM_ID)),
      equipes: emOrdem(equipesDoModo.map((l) => l.equipe)),
      setores: emOrdem(paraOpcoes.map((l) => l.setor)),
      subtarefas: emOrdem(linhas.map((l) => l.subtarefa)),
      subgrupos: emOrdem(noRecorte.map((l) => l.subgrupo)),
      historico,
    },
    ...calculo,
    criterios,
    registroIncompleto,
  };
}
