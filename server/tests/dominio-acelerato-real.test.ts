import { describe, expect, it } from 'vitest';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { Contadores, registroChamado, registroEtapas } from '../src/modulos/acelerato/allow-list.js';
import { COLUNAS_DA_LINHA } from '../src/modulos/acelerato/listas-fechadas.js';
import { naturezaDaCategoria, prioridadeDaEscala } from '../src/modulos/acelerato/normalizador.js';
import { carregarNaturezaPorPrefixo } from '../src/modulos/acelerato/projetor.js';
import { carregarListas } from '../src/modulos/acelerato/referencia.js';
import { lerDominio } from '../src/modulos/referencia/dominio-acelerato.js';
import { LISTAS_BANCO, linha } from './acelerato-duble.js';
import { criarDublePg } from './duble-pg.js';

/**
 * E4.42 (K-190, causa da E4.39): os valores REAIS da carga de 2026-11-01 (consulta só leitura E4.40; só nomes de domínio, nenhuma linha de
 * chamado nem dado de pessoa) casam com as listas do arquivo versionado, passando pela mesma leitura e pela mesma allow-list da coleta.
 */
const S = montarEsquemas('');
const dominios = lerDominio().arquivo.dominios;
const doArquivo = (campo: 'etapa' | 'prioridade' | 'categoria' | 'descricao_workflow' | 'natureza_prefixo'): { campo: string; codigo: string; rotulo: string }[] =>
  (dominios[campo] ?? []).map((i) => ({ campo, ...i }));
const RECORTE = LISTAS_BANCO.filter((x) => ['tipo_recorte', 'organizacao_recorte', 'equipe'].includes(x.campo));

/** Nomes distintos de `status` da E4.40 (o nome se repete por workflow, com várias chaves). */
const STATUS_REAIS = [
  'Concluído', 'Causa Raiz', 'Novo',
  'Encerrado', 'Novo Atendimento', 'Pendente',
  'Aguardando Solicitante', 'Aguardando Suporte Terceiros', 'Data Acordada',
  'Backlog', 'Em Análise', 'Retorno',
  'Em Atendimento N3', 'Aguardando Validação', 'Em Diagnóstico',
  'Em triagem', 'Em Definição de Solução', 'Em Atendimento N2',
  'Nova Demanda', 'Em Classificação', 'Encerramento',
  'Aguardando Equipe Interna',
];
/** Nomes distintos de etapa (`estatisticas.workflow.etapas[].descricao`) da E4.40: 79 pares de chave e nome. */
const ETAPAS_REAIS = [
  'Novo Atendimento', 'Concluído', 'Encerramento',
  'Backlog', 'Em Análise', 'Aguardando Solicitante',
  'Retorno', 'Aguardando Suporte Terceiros', 'Aguardando Equipe Interna',
  'Data Acordada', 'Revisão', 'Causa Raiz',
  'Em Andamento', 'Novo', 'Em triagem',
  'Encerrado', 'Aguardando Validação', 'Pendente',
  'Em Diagnóstico', 'Em Atendimento N1', 'Em Atendimento N3',
  'Aguardando Aprovação', 'Em Classificação', 'Aguardando Atribuição',
  'Encaminhar para Desenvolvimento', 'Em Atendimento N2', 'Aguardando Validação de Prioridade',
  'Encaminhar para Projeto', 'Em Investigação', 'Em Definição de Solução',
  'Aguardando Mudança', 'Em Verificação de Efetividade', 'Em Planejamento',
  'Novo Mudança', 'Aguardando Fornecedor', 'Em Validação',
  'Em Avaliação de Escalação', 'Nova Demanda', 'Em Aprovação',
  'Aguardando Janela de Mudança (Deploy Produção)', 'Solicitar RDM', 'Testes Integrados (Usuários)',
  'Pronto para Desenvolver', 'Planejamento',
  'Aguardando aprovação', 'Em validação', 'BackLog',
  // E1.31 (pedido 098, Q1 e Q2 do dono), grafia por byte da fila692
  'Em Desenvolvimento',
  'Em Preparação',
  'Code Review',
  'Em Testes',
  'Projeto em Execução',
  'Validação DSPD SSVO',
  'Enviar Comunicação',
  'Anexar Evidências de Testes',
  'Preparar RDM',
  'Em Elaboração',
  'Em Preparação HML',
  'Em Preparação Produção',
  'Em Testes HML',
  'Nova GMUD',
  'To-Do',
  'Projeto Concluído',
  'Não Aprovado / Cancelado',
  'Aguardando Atualização',
  'Aguardando RDM',
  'Aguardando Teste',
  'Aguardando Execução',
  'Em Analise',
];
/** Prioridades da E4.40, sem as 29 nulas. */
const PRIORIDADES_REAIS = [
  'SSSC - REQUISIÇÃO - NORMAL', 'SSSC - INCIDENTE - NORMAL', 'DSPD - INCIDENTE - NORMAL',
  'DSPD - REQUISIÇÃO - NORMAL', 'SSSC - REQUISIÇÃO - BAIXA', 'SSSC - INCIDENTE - BAIXA',
  'P4 - BAIXO', 'P2 - ALTO', 'DSPD - REQUISIÇÃO - BAIXA',
  'SSSC - INCIDENTE - ALTA', 'P3 - MÉDIO', 'SSSC - INCIDENTE - MÉDIA',
  'SSSC - REQUISIÇÃO - MÉDIA', 'SSSC - INCIDENTE - URGENTE', 'DSPD - INCIDENTE - BAIXA',
  'SSSC - REQUISIÇÃO - ALTA', 'P1 - CRÍTICO', 'P5 - PLANEJADO/MUITO BAIXO',
  'DSPD - INCIDENTE - ALTA', 'DSPD - REQUISIÇÃO - ALTA', 'DSPD - INCIDENTE - MÉDIA',
  'SSSC - REQUISIÇÃO - URGENTE', 'DSPD - REQUISIÇÃO - MÉDIA',
  'SSSC - PADRAO', 'PROJETO NOVA ERA - PADR\u00c3O', 'CONTABILIDADE - PADR\u00c3O',
];

async function listasDoArquivo() {
  const { pool } = criarDublePg(() => [...RECORTE, ...doArquivo('etapa'), ...doArquivo('prioridade'), ...doArquivo('categoria'), ...doArquivo('descricao_workflow')]);
  return carregarListas(pool, S);
}
const projetada = (sobre: Record<string, unknown>): Record<string, unknown> => ({
  ...Object.fromEntries(COLUNAS_DA_LINHA.map((c) => [c, c === 'com_agente' ? 1 : (linha() as Record<string, unknown>)[c]])),
  status: 'Novo Atendimento', prioridade: 'P2 - ALTO', categoria: dominios.categoria![0]!.rotulo, ...sobre,
});

describe('E4.42: o arquivo de domínio traz etapa, prioridade e natureza_prefixo', () => {
  it('os três campos existem e não estão vazios (a ausência deles foi a causa da E4.39)', () => {
    for (const campo of ['etapa', 'prioridade', 'natureza_prefixo'] as const) expect(dominios[campo]?.length ?? 0, campo).toBeGreaterThan(0);
  });
  it('etapa: os 69 nomes distintos (44 da E4.40, 3 grafias dos times novos, E1.30, e 22 das famílias Q1 e Q2, E1.31), nome exato em código e rótulo (status e etapa partilham o vocabulário)', () => {
    expect(STATUS_REAIS.every((s) => ETAPAS_REAIS.includes(s))).toBe(true);
    expect(ETAPAS_REAIS).toHaveLength(69);
    expect(dominios.etapa!.map((i) => i.codigo)).toEqual(ETAPAS_REAIS);
    expect(dominios.etapa!.every((i) => i.codigo === i.rotulo)).toBe(true);
  });
  it('prioridade: os 26 nomes (23 da E4.40 e as 3 PADRÃO, E1.30), nome exato em código e rótulo', () => {
    expect(PRIORIDADES_REAIS).toHaveLength(26);
    expect([...dominios.prioridade!.map((i) => i.codigo)].sort()).toEqual([...PRIORIDADES_REAIS].sort());
    expect(dominios.prioridade!.every((i) => i.codigo === i.rotulo)).toBe(true);
  });
  it('natureza_prefixo (decisão c): SSSC-I e SSSC-R, com hífen ou com espaço; mais nada', () => {
    expect(dominios.natureza_prefixo).toEqual([
      { codigo: 'SSSC-I-', rotulo: 'incidente' }, { codigo: 'SSSC-I ', rotulo: 'incidente' },
      { codigo: 'SSSC-R-', rotulo: 'requisicao' }, { codigo: 'SSSC-R ', rotulo: 'requisicao' },
    ]);
  });
  it('rótulos do recorte iguais ao texto da origem (consulta de 2026-11-19), incluindo o espaço final da equipe 103', () => {
    expect(dominios.tipo_recorte).toEqual([{ codigo: '23', rotulo: 'DSPD - SSSC' }]);
    expect(dominios.organizacao_recorte).toEqual([
      { codigo: '3', rotulo: 'UNIFIQUE - DSPD SUSTENTAÇÃO E PEQUENAS MELHORIAS' }, { codigo: '13', rotulo: 'UNIFIQUE - DSPD - INTERNO' },
    ]);
    const equipe = (c: string) => dominios.equipe!.find((i) => i.codigo === c)?.rotulo;
    expect(equipe('103')).toBe('PROJETO NOVA ERA ');
    expect(equipe('129')).toBe('PROJETO NOVA ERA - FLUIG');
    expect(equipe('8')).toBe('UNIFIQUE MÓVEL - BTV');
    expect(equipe('318')).toBe('GOVERNANÇA DE TI');
  });
  it('recorte (pedido 098, decisão 6): organizações 3 e 13 (a 8 fica fora) e as 20 equipes do tipo 23, sem REMOVER EQUIPE e 00. Geral (P-110-40)', () => {
    expect(dominios.organizacao_recorte!.map((i) => i.codigo)).toEqual(['3', '13']);
    expect(dominios.tipo_recorte!.map((i) => i.codigo)).toEqual(['23']);
    expect(dominios.equipe).toHaveLength(20);
    expect(new Set(dominios.equipe!.map((i) => i.codigo)).size).toBe(20);
    const rotulos = dominios.equipe!.map((i) => i.rotulo);
    expect(rotulos).not.toContain('REMOVER EQUIPE');
    expect(rotulos).not.toContain('00. Geral');
    expect(dominios.equipe!.map((i) => i.codigo)).not.toContain('10');
    expect(dominios.equipe!.map((i) => i.codigo)).not.toContain('1');
  });
  it('a versão de critério (T2.6) cita a correção e a data', () => {
    const v = lerDominio().arquivo.versao_criterio;
    expect(v.motivo).toContain('2026-11-01');
    expect(v.motivo).toContain('E4.42');
  });
});

describe('E4.42: os valores reais casam pela allow-list, sem cair fora do domínio', () => {
  it('todo status real passa (nada anulado, nenhuma contagem)', async () => {
    const listas = await listasDoArquivo();
    for (const status of STATUS_REAIS) {
      const c = new Contadores();
      expect(registroChamado(projetada({ status }), listas, c).payload.status, status).toBe(status);
      expect(c.entradas()).toEqual([]);
    }
  });
  it('toda prioridade real passa', async () => {
    const listas = await listasDoArquivo();
    for (const prioridade of PRIORIDADES_REAIS) {
      const c = new Contadores();
      expect(registroChamado(projetada({ prioridade }), listas, c).payload.prioridade, prioridade).toBe(prioridade);
      expect(c.entradas()).toEqual([]);
    }
  });
  it('toda etapa real passa e o fora do domínio continua contado, sem o valor', async () => {
    const listas = await listasDoArquivo();
    for (const descricao of ETAPAS_REAIS) {
      const c = new Contadores();
      const [e] = registroEtapas([{ ticket_key: 1, etapa_key: 5, descricao, descricao_workflow: null, tempo_sla: 0, quantidade_vezes: 1 }], listas, c);
      expect(e!.payload.descricao, descricao).toBe(descricao);
      expect(c.entradas()).toEqual([]);
    }
    const c = new Contadores();
    const [fora] = registroEtapas([{ ticket_key: 1, etapa_key: 6, descricao: 'Etapa Inexistente', descricao_workflow: null, tempo_sla: 0, quantidade_vezes: 1 }], listas, c);
    expect(fora!.payload.descricao).toBeNull();
    expect(c.entradas()).toEqual([['fora_dominio_etapa', 1]]);
  });
  it('a caixa e o acento não são normalizados: grafia diferente cai fora e é contada', async () => {
    const listas = await listasDoArquivo();
    const c = new Contadores();
    expect(registroChamado(projetada({ status: 'CONCLUIDO', prioridade: 'ssscs - incidente - alta' }), listas, c).payload.status).toBeNull();
    expect(c.obter('fora_dominio_status')).toBe(1);
    expect(c.obter('fora_dominio_prioridade')).toBe(1);
  });
});

describe('E4.42: natureza pelo prefixo da categoria real e prioridade pela escala P (D-12)', () => {
  it('toda categoria do arquivo que começa por SSSC-I é incidente, SSSC-R é requisição, e as demais (SSSC-P, SSSC-CFG, Outros) ficam sem natureza', async () => {
    const { pool } = criarDublePg(() => doArquivo('natureza_prefixo'));
    const mapa = await carregarNaturezaPorPrefixo(pool, S);
    const categorias = dominios.categoria!.map((i) => i.rotulo);
    let incidentes = 0;
    let requisicoes = 0;
    for (const categoria of categorias) {
      const esperado = categoria.startsWith('SSSC-I') ? 'incidente' : categoria.startsWith('SSSC-R') ? 'requisicao' : null;
      expect(naturezaDaCategoria(categoria, mapa), categoria).toBe(esperado);
      if (esperado === 'incidente') incidentes++;
      if (esperado === 'requisicao') requisicoes++;
    }
    expect(incidentes).toBeGreaterThan(0);
    expect(requisicoes).toBeGreaterThan(0);
  });
  it('prefixos reais com hífen e com espaço', async () => {
    const { pool } = criarDublePg(() => doArquivo('natureza_prefixo'));
    const mapa = await carregarNaturezaPorPrefixo(pool, S);
    expect(naturezaDaCategoria('SSSC-I- Fiscal', mapa)).toBe('incidente');
    expect(naturezaDaCategoria('SSSC-I Fiscal', mapa)).toBe('incidente');
    expect(naturezaDaCategoria('SSSC-R-PROTHEUS-DUVIDA', mapa)).toBe('requisicao');
    expect(naturezaDaCategoria('SSSC-R – GMUD', mapa)).toBe('requisicao');
    for (const sem of ['SSSC-P-Alguma', 'PEQUENAS MELHORIAS', 'TESTADE', 'Outros']) expect(naturezaDaCategoria(sem, mapa), sem).toBeNull();
  });
  it('toda prioridade real das quatro famílias e da escala P vira P1 a P5; vazio e outras áreas, nada', () => {
    const mapeadas = PRIORIDADES_REAIS.filter((p) => prioridadeDaEscala(p) !== null);
    expect(mapeadas).toHaveLength(PRIORIDADES_REAIS.length);
    expect(prioridadeDaEscala('SSSC - INCIDENTE - URGENTE')).toBe('P1');
    expect(prioridadeDaEscala('DSPD - REQUISIÇÃO - MÉDIA')).toBe('P3');
    expect(prioridadeDaEscala(null)).toBeNull();
    expect(prioridadeDaEscala('DHO - ALTA')).toBeNull();
  });
});

/** E1.30 (pedido 098): as 29 categorias novas da fila689 (regra do dono de 31/10), chave e nome exato; TESTADEV444 (1664) fica fora por ser de teste. */
const CATEGORIAS_NOVAS: readonly [string, string][] = [
  ['2118', "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-PROTHEUS"],
  ['2108', "SSSC-GMUD-PADRAO-PROTHEUS"],
  ['3394', "SSSC-DEV-INCIDENTE-PROTHEUS"],
  ['2119', "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-SENIOR"],
  ['2109', "SSSC-GMUD-PADRAO-SENIOR"],
  ['2217', "SSSC-ATU-ACUMULADOS-PROTHEUS"],
  ['3396', "SSSC-DEV-MELHORIA-SENIOR"],
  ['1161', "SSSC-R - Carga de Dados"],
  ['2231', "SSSC-ADM-TERCEIROS-PROTHEUS"],
  ['2120', "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-FLUIG"],
  ['343', "SSSC-R - Análise de Processos"],
  ['1584', "SEPR-R P 3) Projeto médio (até 300h)"],
  ['2221', "SSSC-ATU-RELEASE-PROTHEUS"],
  ['2122', "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-OUTROS"],
  ['2219', "SSSC-ATU-ACUMULADOS-FLUIG"],
  ['2218', "SSSC-ATU-ACUMULADOS-SENIOR"],
  ['2227', "SSSC-ADM-EQUIPE INTERNA-PROTHEUS"],
  ['3365', "SSSC-M-PROTHEUS - AGENDAMENTOS E INTEGRACOES"],
  ['2112', "SSSC-GMUD-PADRAO-OUTROS"],
  ['2373', "SSVO-R-APLICATIVO MINHA UNIFIQUE-Análise de Impacto"],
  ['1583', "SEPR-R P 2) Projeto pequeno (até 80h)"],
  ['1582', "SEPR-R P 1) Melhoria (16h)"],
  ['1687', "SSVO-R - Integrações - Outros"],
  ['2121', "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-BI"],
  ['2222', "SSSC-ATU-RELEASE-SENIOR"],
  ['2209', "SSSC-DEV-FEATURE-SENIOR"],
  ['2234', "SSSC-ADM-TERCEIROS-OUTROS"],
  ['3367', "SSSC-M-FLUIG - SERVICOS"],
  ['2114', "SSSC-GMUD-EMERGENCIAL-SENIOR"],
];
describe('E1.30: vocabulário dos times novos, parte 1', () => {
  it('categoria: as 29 novas estão no arquivo, com chave e nome exatos, e TESTADEV444 fica fora', () => {
    expect(CATEGORIAS_NOVAS).toHaveLength(29);
    for (const [codigo, rotulo] of CATEGORIAS_NOVAS) expect(dominios.categoria, rotulo).toContainEqual({ codigo, rotulo });
    expect(dominios.categoria!.map((i) => i.rotulo)).not.toContain('TESTADEV444');
    expect(dominios.categoria!.map((i) => i.codigo)).not.toContain('1664');
  });
  it('categoria nova é reconhecida pela allow-list; TESTADEV444 cai fora do domínio e é contada', async () => {
    const listas = await listasDoArquivo();
    for (const [, categoria] of CATEGORIAS_NOVAS) {
      const c = new Contadores();
      expect(registroChamado(projetada({ categoria }), listas, c).payload.categoria, categoria).toBe(categoria);
      expect(c.entradas()).toEqual([]);
    }
    const c = new Contadores();
    expect(registroChamado(projetada({ categoria: 'TESTADEV444' }), listas, c).payload.categoria).toBeNull();
    expect(c.obter('fora_dominio_categoria')).toBe(1);
  });
  it('as três PADRÃO passam pela allow-list e viram P4; texto parecido segue fora do domínio', async () => {
    const listas = await listasDoArquivo();
    for (const prioridade of ['SSSC - PADRAO', 'PROJETO NOVA ERA - PADR\u00c3O', 'CONTABILIDADE - PADR\u00c3O']) {
      const c = new Contadores();
      expect(registroChamado(projetada({ prioridade }), listas, c).payload.prioridade, prioridade).toBe(prioridade);
      expect(prioridadeDaEscala(prioridade)).toBe('P4');
    }
    const c = new Contadores();
    expect(registroChamado(projetada({ prioridade: 'SSSC - PADR\u00c3O' }), listas, c).payload.prioridade).toBeNull();
    expect(c.obter('fora_dominio_prioridade')).toBe(1);
  });
});

describe('E4.42: vocabulário vazio falha em vez de anular em silêncio', () => {
  it.each(['etapa', 'prioridade', 'categoria', 'descricao_workflow'])('%s vazio em ref_dominio: a coleta não começa (listas-vazias, só o nome do campo)', async (campo) => {
    const linhas = [...RECORTE, ...doArquivo('etapa'), ...doArquivo('prioridade'), ...doArquivo('categoria'), ...doArquivo('descricao_workflow')].filter((x) => x.campo !== campo);
    const { pool } = criarDublePg(() => linhas);
    await expect(carregarListas(pool, S)).rejects.toMatchObject({ codigo: 'listas-vazias', coluna: campo });
  });
  it('natureza_prefixo vazio (ou só com rótulo desconhecido): a projeção não começa', async () => {
    for (const linhas of [[], [{ campo: 'natureza_prefixo', codigo: 'SSSC-I-', rotulo: 'outro' }]]) {
      const { pool } = criarDublePg(() => linhas);
      await expect(carregarNaturezaPorPrefixo(pool, S)).rejects.toMatchObject({ codigo: 'listas-vazias', coluna: 'natureza_prefixo' });
    }
  });
});
