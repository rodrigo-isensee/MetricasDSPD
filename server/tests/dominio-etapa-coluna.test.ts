import { describe, expect, it } from 'vitest';
import { ETAPAS_DETECCAO, FASE_DA_ETAPA } from '@metricas-dspd/contratos';
import { analisarDominioBm, CAMPO_ETAPA_DETECCAO_COLUNA, lerDominioBm, listasDoArquivo } from '../src/modulos/businessmap/dominio-businessmap.js';
import { ErroDominio } from '../src/modulos/referencia/dominio-acelerato.js';

// K-623b L2a (pedido 113, docs/architecture/113-k623b-etapa-do-defeito.md 3 e 7.2): mapa coluna_id -> etapa do bug no domínio do BusinessMap.

const arquivoBase = (fases: unknown[], etapas: unknown[]): string => JSON.stringify({
  versao: 1,
  versao_criterio: { dominio: 'businessmap', descricao: 'Teste', motivo: 'Teste', referencia: 'teste' },
  schema: 'dspd_bm', tabela: 'ref_dominio', regra: 'teste', campos: [],
  fase_deteccao_coluna: fases, etapa_deteccao_coluna: etapas,
});
const recusa = (texto: string): void => {
  try {
    analisarDominioBm(texto);
  } catch (e) {
    expect(e).toBeInstanceOf(ErroDominio);
    return;
  }
  throw new Error('deveria recusar');
};

describe('K-623b L2a: o arquivo versionado traz o mapa coluna -> etapa', () => {
  const lido = lerDominioBm();
  const mapa = new Map(lido.arquivo.etapa_deteccao_coluna.map((l) => [String(Number(l.codigo)), l.rotulo]));

  it('oráculo (a): toda etapa de ETAPAS_DETECCAO tem pelo menos um coluna_id', () => {
    const comColuna = new Set(mapa.values());
    expect(ETAPAS_DETECCAO.filter((e) => !comColuna.has(e))).toEqual([]);
  });

  it('oráculo (b): exatamente 346 ids, sem repetição; são os 347 da tabela de fases menos a 2267', () => {
    expect(lido.arquivo.etapa_deteccao_coluna).toHaveLength(346);
    expect(mapa.size).toBe(346);
    const fases = new Set(lido.arquivo.fase_deteccao_coluna.map((l) => String(Number(l.codigo))));
    expect(fases.size).toBe(347);
    expect([...fases].filter((id) => !mapa.has(id))).toEqual(['2267']);
    expect([...mapa.keys()].filter((id) => !fases.has(id))).toEqual([]);
  });

  it('oráculo (c): a 2267 (Reavaliar, quadro 24) fica sem etapa', () => {
    expect(mapa.has('2267')).toBe(false);
  });

  it('toda coluna do mapa está na tabela de fases com a fase da etapa (nenhuma coluna muda de fase)', () => {
    const fase = new Map(lido.arquivo.fase_deteccao_coluna.map((l) => [String(Number(l.codigo)), l.rotulo]));
    for (const [id, etapa] of mapa) expect(fase.get(id), id).toBe(FASE_DA_ETAPA[etapa]);
  });

  it('as seis respostas do dono de 27/11: 2908, 2910, 2913, 2914 e as 38 Ready to Archive', () => {
    expect(mapa.get('2908')).toBe('Desenvolvimento pronto');
    expect(mapa.get('2910')).toBe('Revisão pronta');
    expect(mapa.get('2913')).toBe('Em produção');
    expect(mapa.get('2914')).toBe('Aguardando GMUD');
    const readyToArchive = ['1678', '1747', '1984', '1996', '2194', '2290', '2406', '2416', '2512', '397', '402', '1306', '1408', '1782', '2053', '2434', '412',
      '1070', '1499', '1527', '2046', '2115', '2238', '2491', '2528', '1474', '1799', '1847', '1645', '1705', '1756', '1773', '462', '467', '1928', '1933', '487', '2920'];
    expect(readyToArchive).toHaveLength(38);
    for (const id of readyToArchive) expect(mapa.get(id), id).toBe('Em produção');
  });

  it('virou lista do ref_dominio com o campo etapa_deteccao_coluna e a versão de critério do arquivo (119 C1) não marca métrica', () => {
    const listas = listasDoArquivo(lido.arquivo);
    expect(listas[CAMPO_ETAPA_DETECCAO_COLUNA]).toHaveLength(346);
    expect(listas[CAMPO_ETAPA_DETECCAO_COLUNA]![0]).toEqual({ codigo: lido.arquivo.etapa_deteccao_coluna[0]!.codigo, rotulo: lido.arquivo.etapa_deteccao_coluna[0]!.rotulo });
    expect(lido.arquivo.versao_criterio.afeta).toEqual([]);
  });
});

describe('K-623b L2a: o esquema recusa mapa inválido', () => {
  const fase = [{ codigo: '10', rotulo: 'Desenvolvimento' }, { codigo: '11', rotulo: 'Produção' }];

  it('aceita coluna com a fase da etapa; sem a seção o arquivo continua válido', () => {
    expect(() => analisarDominioBm(arquivoBase(fase, [{ codigo: '10', rotulo: 'Desenvolvimento pronto' }, { codigo: '11', rotulo: 'Em produção' }]))).not.toThrow();
    expect(() => analisarDominioBm(arquivoBase(fase, []))).not.toThrow();
  });
  it('recusa código que não é só dígitos', () => {
    recusa(arquivoBase(fase, [{ codigo: '10a', rotulo: 'Desenvolvimento' }]));
    recusa(arquivoBase(fase, [{ codigo: '-10', rotulo: 'Desenvolvimento' }]));
  });
  it('recusa rótulo fora do enum', () => {
    recusa(arquivoBase(fase, [{ codigo: '10', rotulo: 'Etapa inventada' }]));
  });
  it('recusa coluna repetida, mesmo com zero à esquerda', () => {
    recusa(arquivoBase(fase, [{ codigo: '10', rotulo: 'Desenvolvimento' }, { codigo: '010', rotulo: 'Desenvolvimento pronto' }]));
  });
  it('aceita o código 010 sozinho quando a fase da coluna está gravada como 10 (a chave é normalizada)', () => {
    expect(() => analisarDominioBm(arquivoBase(fase, [{ codigo: '010', rotulo: 'Desenvolvimento pronto' }]))).not.toThrow();
  });
  it('recusa coluna sem fase na tabela de fases', () => {
    recusa(arquivoBase(fase, [{ codigo: '99', rotulo: 'Desenvolvimento' }]));
  });
  it('recusa etapa de outra fase que a gravada para a coluna', () => {
    recusa(arquivoBase(fase, [{ codigo: '10', rotulo: 'Em produção' }]));
  });
  it('recusa campo extra na linha (esquema fechado)', () => {
    recusa(arquivoBase(fase, [{ codigo: '10', rotulo: 'Desenvolvimento', nome: 'x' }]));
  });
});
