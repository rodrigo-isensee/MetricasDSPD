import {
  PRIORIDADES, TIPOS_CARD, TIPOS_FILTRO, TIPO_ID, type Dominio,
} from '@metricas-dspd/contratos';
import { isoLocal, slug } from '@metricas-dspd/metricas/core';
import { ID_PRODUTO_AGREGADO, ROTULO_PRODUTO_AGREGADO } from '../../plataforma/produto-agregado.js';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { marcaDagua, ultimaColetaOk } from '../operacao/index.js';
import { lerEquipesAC, lerEquipesBM, lerPrioridadesAC, lerTiposBM, lerTimesOpcoes, lerInicioAC, lerInicioBM, lerSistemasBM, lerSetoresBM, lerSetoresAC, lerRecorteAC, lerVersaoCriterioVigente } from './repositorio.js';
import type { TimeOpcao } from './repositorio.js';
import type { OpcoesFiltroDto, ReferenciaDto } from './schemas.js';

/** Data civil de hoje em America/Sao_Paulo (o relógio é sempre parâmetro). */
export const dataCivil = (agora: Date): string => isoLocal(agora.getTime()).slice(0, 10);

/**
 * Opções dos filtros de UMA fonte. Nunca há opção de pessoa. `historico.fim` é a data de hoje;
 * base vazia: `inicio = fim`.
 */
export async function opcoesFiltro(db: Consultavel, dominio: Dominio, agora: Date, S?: Esquemas, opcoes: { times?: boolean } = {}): Promise<OpcoesFiltroDto> {
  const fim = dataCivil(agora);
  if (dominio === 'businessmap') {
    const inicio = await lerInicioBM(db, S);
    const tiposPresentes = new Set(await lerTiposBM(db, S));
    const setores = await lerSetoresBM(db, S);
    return {
      dominio,
      // F6 do 052: na base real o filtro de equipe lista os times ativos da tabela de times (só filtro; nada compara times).
      // E2.269: o id segue o nome gravado no card (slug); o nome mostrado é o legível; `setorId` (= id da opção de setor) deixa o front filtrar equipes do setor.
      equipes: opcoes.times === true ? equipesDeTimes(await lerTimesOpcoes(db, S), setores) : (await lerEquipesBM(db, S)).map((nome) => ({ id: slug(nome), nome })),
      // L6 do 097 (E4): só os tipos que têm story na base, na ordem de TIPOS_FILTRO ("Incidente" some: nenhuma story cai nele), depois os nomes reais do
      // BusinessMap em ordem alfabética (pedido 113, E13.20: ex-"Trabalho de produto"), com o slug do nome como id.
      tipos: [
        ...TIPOS_FILTRO.filter((t) => t !== 'Incidente' && tiposPresentes.has(t)).map((t) => ({ id: TIPO_ID[t], nome: t })),
        ...[...tiposPresentes].filter((t) => !(TIPOS_CARD as readonly string[]).includes(t)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
          .map((t) => ({ id: t === ROTULO_PRODUTO_AGREGADO ? ID_PRODUTO_AGREGADO : slug(t), nome: t })).filter((o, i, l) => o.id !== '' && l.findIndex((x) => x.id === o.id) === i),
      ],
      sistemas: (await lerSistemasBM(db, S)).map((s) => ({ id: slug(s.id), nome: s.nome })),
      // L10a do 097 (E7): setores do dicionário versionado (nome sem sobrenome), id = slug do nome; 6 quadros no dicionário, o 35 fora até a P-097-10; a lista só existe após o bm:ref-sync.
      setores: setoresPorSlug(setores),
      historico: { inicio: inicio ?? fim, fim },
    };
  }
  const inicio = await lerInicioAC(db, S);
  const prioridadesPresentes = new Set(await lerPrioridadesAC(db, S));
  const recorte = await lerRecorteAC(db, S);
  const equipes = equipesPorSlug(await lerEquipesAC(db, S), await lerSetoresAC(db, S));
  const setores = setoresPorSlug(equipes.flatMap((e) => (e.setor === undefined ? [] : [{ nome: e.setor }])));
  return {
    dominio,
    // L7a do 097 (E4): equipes do dado real (corte de lerChamados); id = slug do nome, sem repetir id. 116 (B2): `setorId` na equipe mapeada e `setores` só com equipe presente.
    equipes: equipes.map((e) => ({ id: e.id, nome: e.nome, ...(e.setorId === undefined ? {} : { setorId: e.setorId }) })),
    ...(setores.length === 0 ? {} : { setores }),
    prioridades: PRIORIDADES.filter((p) => prioridadesPresentes.has(p)).map((p) => ({ id: p.toLowerCase(), nome: p })),
    // K-215: listas vigentes do recorte (ref_dominio); omitido se alguma estiver vazia.
    ...(recorte === null ? {} : { recorte }),
    historico: { inicio: inicio ?? fim, fim },
  };
}

/** Equipes do filtro (E2.269): id = slug do nome gravado, nome = rótulo legível, `setorId` = slug do setor do quadro (só com quadro mapeado em `setor_quadro`; sem inferência). */
export function equipesDeTimes(times: TimeOpcao[], setores: { id: string; nome: string }[]): { id: string; nome: string; setorId?: string }[] {
  const setorDoQuadro = new Map(setores.map((s) => [s.id, slug(s.nome)]));
  const porId = new Map<string, { id: string; nome: string; setorId?: string }>();
  for (const t of times) {
    const id = slug(t.nome);
    const setorId = t.quadroId === null ? undefined : setorDoQuadro.get(t.quadroId);
    if (id !== '' && !porId.has(id)) porId.set(id, { id, nome: t.rotulo, ...(setorId !== undefined && setorId !== '' ? { setorId } : {}) });
  }
  return [...porId.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Setores em ordem alfabética (CA-40); dois quadros com o mesmo nome viram uma opção só (id = slug do nome). */
function setoresPorSlug(linhas: { nome: string }[]): { id: string; nome: string }[] {
  const porId = new Map<string, { id: string; nome: string }>();
  for (const { nome } of linhas) if (slug(nome) !== '' && !porId.has(slug(nome))) porId.set(slug(nome), { id: slug(nome), nome });
  return [...porId.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** K-288: `nomes` vem em ordem de bytes; em slug repetido vale o primeiro, sem id repetido. */
function equipesPorSlug(nomes: string[], setores: { equipe: string; setor: string }[] = []): { id: string; nome: string; setorId?: string; setor?: string }[] {
  const setorDa = new Map(setores.map((x) => [slug(x.equipe), x.setor]));
  const porId = new Map<string, { id: string; nome: string; setorId?: string; setor?: string }>();
  for (const nome of nomes) {
    const setor = setorDa.get(slug(nome));
    if (!porId.has(slug(nome))) porId.set(slug(nome), { id: slug(nome), nome, ...(setor === undefined || slug(setor) === '' ? {} : { setorId: slug(setor), setor }) });
  }
  return [...porId.values()];
}

/**
 * Data de referência (S-a: data da última coleta bem-sucedida; a mais recente entre as fontes, ou hoje se nunca houve),
 * última coleta por fonte (sem agregação entre elas) e versão de critério vigente.
 */
export async function referencia(db: Consultavel, agora: Date, S?: Esquemas): Promise<ReferenciaDto> {
  const marcas = [await marcaDagua(db, 'businessmap', S), await marcaDagua(db, 'acelerato', S)];
  const ultima = Math.max(...marcas.map((m) => m?.finalizadoEm.getTime() ?? -Infinity));
  const dataReferencia = dataCivil(Number.isFinite(ultima) ? new Date(ultima) : agora);
  return {
    dataReferencia,
    ultimaColeta: {
      businessmap: await ultimaColetaOk(db, 'businessmap', S),
      acelerato: await ultimaColetaOk(db, 'acelerato', S),
    },
    versaoCriterio: (await lerVersaoCriterioVigente(db, dataReferencia, S)) ?? '0',
  };
}
